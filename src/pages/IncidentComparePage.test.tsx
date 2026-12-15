import { render, screen, within } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { IncidentComparePage } from './IncidentComparePage';

function renderPage(lang: 'ja' | 'en' = 'ja', entry = '/cases/compare?case=plaid-karte') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/cases/compare" element={<IncidentComparePage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('IncidentComparePage（#95）', () => {
  it('実事故の事実と出典を表示し、仮想モデルである旨を明示する', () => {
    renderPage('ja');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('仮想対策の Before / After 比較');
    expect(screen.getByRole('heading', { name: /実事故で公表された事実/ })).toBeTruthy();
    expect(screen.getByText(/仮想モデルの Before \/ After は実際の構成・対策ではなく/)).toBeTruthy();
    const source = screen.getAllByRole('link', { name: /プレイド/ }).find((link) => link.getAttribute('href')?.includes('plaid.co.jp/news/'));
    expect(source).toBeTruthy();
    expect(source?.getAttribute('href')).toMatch(/^https:\/\//);
  });

  it('比較結果と不明の入力を表示する', () => {
    renderPage('ja', '/cases/compare?case=suntory-cloud-files');
    expect(screen.getAllByText(/不明の入力: \d+ 件/).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'テーマ別の判定' })).toBeTruthy();
    expect(screen.getAllByText(/検知のみ（原因は残る）/).length).toBeGreaterThan(0);
    expect(screen.getByText(/比較エンジンは採点しない/)).toBeTruthy();
  });

  it('事故を切り替えると URL の case が変わり内容も変わる', () => {
    renderPage('ja');
    const picker = screen.getByRole('group', { name: '取り上げる事故' });
    fireEvent.click(within(picker).getByRole('button', { name: /1Password/ }));
    expect(screen.getByText(/開発者アカウントの侵害から配布経路/)).toBeTruthy();
  });

  it('英語表示では英語の事実・出典・比較が表示される', () => {
    renderPage('en', '/cases/compare?case=1password-github');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Virtual before / after comparison from real incidents');
    expect(screen.getByRole('heading', { name: /Facts published about the real incident/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: '1Password' })).toBeTruthy();
    expect(screen.getAllByText('Reachability reduced').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'Incident case study quiz' }).getAttribute('href')).toBe('/cases/quiz');
  });

  it('関連教材と事故ケース全文へのリンクを持つ', () => {
    renderPage('ja');
    expect(screen.getAllByRole('link', { name: '事故ケースの全文を読む' })[0].getAttribute('href')).toBe('/cases?case=plaid-karte');
    const related = screen.getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('/lessons/'));
    expect(related.length).toBeGreaterThan(0);
  });
});
