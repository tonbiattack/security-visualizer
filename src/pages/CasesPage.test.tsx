import { render, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { CasesPage } from './CasesPage';

function renderCases(lang: 'ja' | 'en' = 'ja', entry = '/cases?case=suntory-cloud-files') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/cases" element={<CasesPage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('CasesPage の教材リンク（#93）', () => {
  it('事故カードに主教材と関連教材を関連の種類つきで表示する', () => {
    renderCases('ja');
    const card = document.getElementById('incident-suntory-cloud-files');
    expect(card).not.toBeNull();
    expect(
      within(card!).getByRole('link', {
        name: 'WAF と多層防御 — 止める層を分けて考える',
      }),
    ).toHaveAttribute('href', '/lessons/defense-in-depth');
    expect(
      within(card!).getByRole('link', {
        name: 'セッション認証と IDOR — ログインしているだけで許可しない',
      }),
    ).toHaveAttribute('href', '/lessons/session-idor');
    expect(within(card!).getByText('主教材')).toBeInTheDocument();
    expect(within(card!).getAllByText('関連教材').length).toBe(2);
    expect(within(card!).getAllByText('一般的な学習上の関連').length).toBe(3);
    expect(card).toHaveFocus();
  });

  it('英語表示では教材名と関連の種類も英語になる', () => {
    renderCases('en');
    const card = document.getElementById('incident-suntory-cloud-files');
    expect(card).not.toBeNull();
    expect(within(card!).getByText('Primary lesson')).toBeInTheDocument();
    expect(within(card!).getAllByText('Related lesson').length).toBe(2);
    expect(within(card!).getAllByText('General learning link').length).toBe(3);
    expect(card!.querySelector('a[href="/lessons/defense-in-depth"]')).not.toBeNull();
    expect(card!.querySelector('a[href="/lessons/session-idor"]')).not.toBeNull();
    expect(card!.querySelector('a[href="/lessons/error-information-leak"]')).not.toBeNull();
  });
});
