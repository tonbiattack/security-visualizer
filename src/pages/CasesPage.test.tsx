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

describe('CasesPage の事故構成図（#94）', () => {
  it('根拠が十分な事故には、構成要素・不明・出典つきの図を表示する', () => {
    const { container } = renderCases('ja', '/cases?case=plaid-karte');
    const card = document.getElementById('incident-plaid-karte');
    expect(card).not.toBeNull();
    const diagram = card!.querySelector('figure.incident-diagram');
    expect(diagram).not.toBeNull();
    expect(within(diagram as HTMLElement).getByText('プレイド KARTE の不正アクセス（2026-11）')).toBeInTheDocument();
    expect(within(diagram as HTMLElement).getAllByText('不明').length).toBeGreaterThan(0);
    expect(within(diagram as HTMLElement).getByText('凡例')).toBeInTheDocument();
    const sourceLinks = within(diagram as HTMLElement).getAllByRole('link', { name: /出典/ });
    expect(sourceLinks.length).toBeGreaterThan(0);
    expect(sourceLinks[0]).toHaveAttribute('href', expect.stringMatching(/^https:\/\//));
    // 図は読み上げ用に figure のラベルを持つ。
    expect(diagram).toHaveAttribute('aria-labelledby');
    // テキスト版で構成要素を読める。
    expect(within(diagram as HTMLElement).getByText('テキスト版で読む')).toBeInTheDocument();
    expect(container.querySelector('#incident-plaid-karte figure.incident-diagram')).not.toBeNull();
  });

  it('図解のない事故カードには構成図を出さない', () => {
    renderCases('ja', '/cases?case=suntory-cloud-files');
    const card = document.getElementById('incident-suntory-cloud-files');
    expect(card).not.toBeNull();
    expect(card!.querySelector('figure.incident-diagram')).toBeNull();
  });

  it('英語表示では図の見出し・凡例・不明表示を英語にする', () => {
    renderCases('en', '/cases?case=1password-github');
    const card = document.getElementById('incident-1password-github');
    expect(card).not.toBeNull();
    const diagram = card!.querySelector('figure.incident-diagram');
    expect(diagram).not.toBeNull();
    expect(
      within(diagram as HTMLElement).getByText('1Password backend incident (November 2026)'),
    ).toBeInTheDocument();
    expect(within(diagram as HTMLElement).getByText('Legend')).toBeInTheDocument();
    expect(within(diagram as HTMLElement).getAllByText('Unknown').length).toBeGreaterThan(0);
    expect(within(diagram as HTMLElement).getByText('Read as text')).toBeInTheDocument();
  });
});
