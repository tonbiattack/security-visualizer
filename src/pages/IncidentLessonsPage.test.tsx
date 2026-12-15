import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { IncidentLessonsPage } from './IncidentLessonsPage';

function renderPage(lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={['/cases/lessons']}>
        <Routes>
          <Route path="/cases/lessons" element={<IncidentLessonsPage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('IncidentLessonsPage（#98）', () => {
  it('タグカードに関連事故・教材・レビュー項目・クイズ・OWASP/CWE を表示する', () => {
    renderPage('ja');
    const card = document.getElementById('vendor-management');
    expect(card).not.toBeNull();
    expect(within(card!).getByRole('heading', { name: '委託先管理' })).toBeInTheDocument();
    expect(within(card!).getByRole('link', { name: '株式会社プレイド（KARTE）' })).toHaveAttribute(
      'href',
      '/cases?case=plaid-karte',
    );
    expect(within(card!).getByRole('link', { name: '依存ライブラリの脆弱性 — 到達可能性まで確かめる' })).toHaveAttribute(
      'href',
      '/lessons/dependency-risk',
    );
    expect(within(card!).getByRole('link', { name: '外部通信の宛先と入力の扱い' })).toHaveAttribute('href', '/review');
    expect(within(card!).getByRole('link', { name: 'q13' })).toHaveAttribute('href', '/quiz');
    expect(within(card!).getByRole('link', { name: /A03/ })).toHaveAttribute('href', '/owasp#A03');
    expect(within(card!).getByRole('link', { name: 'CWE-1104' })).toHaveAttribute(
      'href',
      '/findings?q=CWE-1104',
    );
  });

  it('事故別のタグ一覧に根拠バッジとタグへのリンクを表示する', () => {
    renderPage('ja');
    const incident = document.getElementById('tag-incident-plaid-karte');
    expect(incident).not.toBeNull();
    expect(within(incident!).getByRole('link', { name: '委託先管理' })).toHaveAttribute(
      'href',
      '/cases/lessons#vendor-management',
    );
    expect(within(incident!).getAllByText('公表された原因・対策').length).toBeGreaterThan(0);
    expect(within(incident!).getAllByText('学習上の教訓').length).toBeGreaterThan(0);
  });

  it('英語では英語のラベルと説明を表示する', () => {
    renderPage('en');
    expect(
      screen.getByRole('heading', { name: 'Cross-cutting learning from incident lesson tags' }),
    ).toBeInTheDocument();
    const card = document.getElementById('vendor-management');
    expect(within(card!).getByRole('heading', { name: 'Vendor management' })).toBeInTheDocument();
    expect(within(card!).getByRole('link', { name: 'PLAID, Inc. (KARTE)' })).toHaveAttribute(
      'href',
      '/cases?case=plaid-karte',
    );
    expect(within(card!).getAllByText('Published cause or response').length).toBeGreaterThan(0);
  });
});
