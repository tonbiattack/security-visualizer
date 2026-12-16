import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { CaseTimelinePage } from './CaseTimelinePage';

function renderPage(lang: 'ja' | 'en' = 'ja', initialEntry = '/cases/timeline') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/cases/timeline" element={<CaseTimelinePage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('CaseTimelinePage（#97）', () => {
  it('月別の年表に発生日・発覚日・公表日・続報と個別ケースへのリンクを表示する', () => {
    renderPage('ja');
    expect(screen.getByRole('heading', { name: '実在事故の年代別年表' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '2026年11月' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '2026年10月' })).toBeInTheDocument();
    expect(screen.getAllByText('発生日').length).toBeGreaterThan(0);
    expect(screen.getAllByText('発覚日').length).toBeGreaterThan(0);
    expect(screen.getAllByText('公表日').length).toBeGreaterThan(0);
    expect(screen.getAllByText('続報').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: '株式会社プレイド（KARTE）' })[0]).toHaveAttribute(
      'href',
      '/cases?case=plaid-karte',
    );
  });

  it('種別で絞り込むと該当する事故だけになる', () => {
    renderPage('ja');
    fireEvent.change(screen.getByLabelText('種別'), { target: { value: 'ci-cd' } });
    expect(screen.getByText('1 件を表示（収録 25 件）')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: '1Password' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: '株式会社プレイド（KARTE）' })).toBeNull();
  });

  it('日付が不明な事故と同一イベントの関連組織を別枠に表示する', () => {
    renderPage('ja');
    const unknown = screen.getByRole('heading', { name: /日付が不明な事故/ }).closest('section');
    expect(unknown).not.toBeNull();
    expect(within(unknown!).getByText('発覚日が不明')).toBeInTheDocument();
    expect(within(unknown!).getAllByRole('link', { name: 'DoorDash, Inc.' })[0]).toHaveAttribute('href', '/cases?case=doordash-2026-11');
    expect(within(unknown!).getByRole('link', { name: '日本経済新聞社' })).toHaveAttribute(
      'href',
      '/cases?case=nikkei-karte',
    );
    expect(within(unknown!).getByRole('link', { name: '株式会社 SmartHR' })).toHaveAttribute(
      'href',
      '/cases?case=smarthr-notion-ai',
    );
    const groups = screen.getByRole('heading', { name: /同一イベントの関連組織/ }).closest('section');
    expect(groups).not.toBeNull();
    expect(within(groups!).getByRole('heading', { name: /KARTE への不正アクセス/ })).toBeInTheDocument();
    expect(within(groups!).getByRole('link', { name: '株式会社プレイド（KARTE）' })).toBeInTheDocument();
    expect(within(groups!).getByRole('link', { name: '日本経済新聞社' })).toBeInTheDocument();
  });

  it('英語では英語のラベルと説明を表示する', () => {
    renderPage('en');
    expect(screen.getByRole('heading', { name: 'Chronology of real incidents' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'November 2026' })).toBeInTheDocument();
    expect(screen.getAllByText('Occurred').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Follow-up').length).toBeGreaterThan(0);
    const groups = screen.getByRole('heading', { name: /Related organizations for the same event/ }).closest('section');
    expect(within(groups!).getByRole('heading', { name: /Unauthorised access to KARTE/ })).toBeInTheDocument();
  });
});
