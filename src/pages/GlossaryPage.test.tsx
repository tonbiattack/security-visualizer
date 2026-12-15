import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '../data/practice/glossary';
import { SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { GlossaryPage } from './GlossaryPage';

function renderPage(lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={['/glossary']}>
        <GlossaryPage />
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('GlossaryPage', () => {
  it('用語をすべて並べ、件数を表示する', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: /教材の言葉を/ })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(`${GLOSSARY.length} 語`);
    expect(screen.getByRole('heading', { level: 2, name: 'XSS' })).toBeInTheDocument();
  });

  it('検索で絞り込み、教材へリンクする', () => {
    renderPage();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'JWT' } });
    expect(screen.getByRole('status')).toHaveTextContent('1 語');
    expect(screen.getByRole('heading', { level: 2, name: 'JWT' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'XSS' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^説明している教材/ })).toHaveAttribute('href', '/lessons/jwt');
  });

  it('該当が無いときは案内を出す', () => {
    renderPage();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz' } });
    expect(screen.getByText('該当する用語が見つかりません。')).toBeInTheDocument();
  });

  it('英語表示では英語の用語と定義を出す', () => {
    renderPage('en');
    expect(screen.getByRole('heading', { level: 1, name: /Look up the words/ })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'clickjacking' } });
    expect(screen.getByRole('heading', { level: 2, name: 'Clickjacking' })).toBeInTheDocument();
    expect(screen.getByText(/Overlaying a transparent iframe/)).toBeInTheDocument();
  });
});
