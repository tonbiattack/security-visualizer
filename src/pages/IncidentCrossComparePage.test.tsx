import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { IncidentCrossComparePage } from './IncidentCrossComparePage';

function renderPage(lang: 'ja' | 'en' = 'ja', initialEntry = '/cases/compare-incidents') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/cases/compare-incidents" element={<IncidentCrossComparePage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('IncidentCrossComparePage（#96）', () => {
  it('同一イベントをまとめ、比較表と影響範囲・出典・関連教材を表示する', () => {
    renderPage('ja');
    expect(screen.getByRole('heading', { name: '同種の実在事故を企業横断で比較する' })).toBeInTheDocument();
    expect(screen.getByText('38 件の事故 / 33 件のイベントを表示（収録 38 件 / 33 件）')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /KARTE への不正アクセス/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /横断比較表/ })).toBeInTheDocument();
    expect(screen.getAllByText('確定').length).toBeGreaterThan(0);
        expect(screen.getAllByText('不明').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: '株式会社プレイド（KARTE）' })[0]).toHaveAttribute(
      'href',
      '/cases?case=plaid-karte',
    );
    expect(screen.getAllByRole('link', { name: '日本経済新聞社' })[0]).toHaveAttribute(
      'href',
      '/cases?case=nikkei-karte',
    );
    expect(screen.getAllByRole('link', { name: /依存ライブラリの脆弱性/ }).length).toBeGreaterThan(0);
  });

  it('種別で絞り込むと該当事故だけになり、イベント数を重複集計しない', () => {
    renderPage('ja');
    fireEvent.change(screen.getByLabelText('種別'), { target: { value: 'supply-chain' } });
    expect(screen.getByText('16 件の事故 / 11 件のイベントを表示（収録 38 件 / 33 件）')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: '株式会社プレイド（KARTE）' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: '日本経済新聞社' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: '1Password' })).toBeNull();
  });

  it('役割で絞り込むと顧客側の事故だけになる', () => {
    renderPage('ja');
    fireEvent.change(screen.getByLabelText('役割'), { target: { value: 'customer' } });
    expect(screen.getByText('7 件の事故 / 6 件のイベントを表示（収録 38 件 / 33 件）')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: '日本経済新聞社' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: '株式会社 SmartHR' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: '1Password' })).toBeNull();
  });

  it('URL クエリのイベント指定で同一イベントの2社だけを表示する', () => {
    renderPage('ja', '/cases/compare-incidents?event=karte-2026-11');
    expect(screen.getByText('2 件の事故 / 1 件のイベントを表示（収録 38 件 / 33 件）')).toBeInTheDocument();
    const group = screen.getByRole('heading', { name: /KARTE への不正アクセス/ }).closest('section.case-card');
    expect(group).not.toBeNull();
    expect(within(group as HTMLElement).getByRole('link', { name: '株式会社プレイド（KARTE）' })).toBeInTheDocument();
    expect(within(group as HTMLElement).getByRole('link', { name: '日本経済新聞社' })).toBeInTheDocument();
  });

  it('英語表示では英語の見出し・状態・注記を表示する', () => {
    renderPage('en');
    expect(
      screen.getByRole('heading', { name: 'Compare similar real incidents across companies' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Cross-company comparison table/ })).toBeInTheDocument();
    expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0);
    
    expect(screen.getAllByText('Unknown').length).toBeGreaterThan(0);
    expect(screen.getByText(/not a ranking/i)).toBeInTheDocument();
  });
});
