import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LangContext } from '../lib/lang';
import { SHELL_TEXT } from '../lib/i18n';
import { LanguageExamplesPage } from './LanguageExamplesPage';
import { LANGUAGE_THEMES, getLanguageExample } from '../data/languageExamples';

function renderPage(lang: 'ja' | 'en' = 'ja', entry = '/practice/languages') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[entry]}>
        <LanguageExamplesPage />
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('LanguageExamplesPage', () => {
  it('renders the Japanese page with the selected theme and language', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: '言語別セキュア実装例' })).toBeInTheDocument();
    expect(screen.getByText('2026-12-17')).toBeInTheDocument();
    const theme = LANGUAGE_THEMES[0];
    expect(screen.getByRole('heading', { level: 2, name: new RegExp(theme.title.ja) })).toBeInTheDocument();
    expect(screen.getAllByText(/テーマを選ぶ/).length).toBeGreaterThan(0);
    expect(screen.getByText(theme.risk.ja)).toBeInTheDocument();
    expect(screen.getByText('実行環境')).toBeInTheDocument();
    expect(screen.getByText('公式資料')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '教材一覧' })).toHaveAttribute('href', '/');
  });

  it('switches themes and shows the matching example', async () => {
    const user = userEvent.setup();
    renderPage();
    const target = LANGUAGE_THEMES.find((theme) => theme.id === 'ssrf')!;
    await user.click(screen.getByRole('radio', { name: themeLabel(target.title.ja) }));
    expect(screen.getByRole('heading', { level: 2, name: new RegExp(target.title.ja) })).toBeInTheDocument();
    expect(screen.getByText(target.risk.ja)).toBeInTheDocument();
  });

  it('renders English labels and titles', () => {
    renderPage('en');
    expect(screen.getByRole('heading', { level: 1, name: 'Secure examples by language' })).toBeInTheDocument();
    expect(screen.getByText('Checked')).toBeInTheDocument();
    expect(screen.getAllByText('Go').length).toBeGreaterThan(0);
  });

  it('reads the theme and language from the query string', () => {
    renderPage('ja', '/practice/languages?theme=ssrf&lang=python');
    const theme = LANGUAGE_THEMES.find((item) => item.id === 'ssrf')!;
    const example = getLanguageExample(theme, 'python');
    expect(screen.getByRole('heading', { level: 2, name: new RegExp(theme.title.ja) })).toBeInTheDocument();
    expect(screen.getByText(example.runtime)).toBeInTheDocument();
  });
});

function themeLabel(title: string): RegExp {
  return new RegExp(title);
}
