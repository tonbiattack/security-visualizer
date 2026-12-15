import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LangContext } from '../lib/lang';
import { SHELL_TEXT } from '../lib/i18n';
import { SyllabusPage } from './SyllabusPage';
import { SYLLABUS_ITEMS, SYLLABUS_MAJORS, syllabusCoverage } from '../data/syllabus';
import { getLesson } from '../data/lessons';

function renderPage(lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={['/syllabus']}>
        <SyllabusPage />
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

describe('SyllabusPage', () => {
  it('renders the Japanese mapping with version, counts and all items', () => {
    renderPage('ja');
    expect(screen.getByRole('heading', { level: 1, name: '情報処理安全確保支援士試験と教材の対応' })).toBeInTheDocument();
    expect(screen.getByText('Ver.2.1')).toBeInTheDocument();
    expect(screen.getByText('2026-12-16')).toBeInTheDocument();
    const coverage = syllabusCoverage();
    const counts = document.querySelector('.syllabus-counts');
    expect(counts).not.toBeNull();
    expect(counts).toHaveTextContent(`直接 ${coverage.direct}`);
    expect(counts).toHaveTextContent(`一部 ${coverage.partial}`);
    expect(counts).toHaveTextContent(`未収録 ${coverage.none}`);
    for (const major of SYLLABUS_MAJORS) {
      expect(screen.getByRole('heading', { level: 3, name: new RegExp(major.title.ja) })).toBeInTheDocument();
    }
    for (const item of SYLLABUS_ITEMS) {
      expect(screen.getByRole('heading', { level: 4, name: item.title.ja })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: '学習ロードマップを見る' })).toHaveAttribute('href', '/roadmap');
    expect(screen.getByRole('link', { name: 'OWASP Top 10 との対応を見る' })).toHaveAttribute('href', '/owasp');
  });

  it('links mapped lessons and shows the not-covered note', () => {
    renderPage('ja');
    const xss = getLesson('xss');
    expect(xss).toBeDefined();
    const links = screen.getAllByRole('link', { name: xss!.title });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute('href', '/lessons/xss');
    expect(screen.getByText(/経営・ガバナンス・ISMS\/BCMS の組織運営は教材の範囲外です。/)).toBeInTheDocument();
  });

  it('renders English labels and titles', () => {
    renderPage('en');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Information security specialist exam and lesson mapping' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Coverage summary')).toBeInTheDocument();
    expect(document.querySelector('.syllabus-counts')).toHaveTextContent('Not covered');
    expect(screen.getByRole('link', { name: 'Open the learning roadmap' })).toHaveAttribute('href', '/roadmap');
    expect(screen.getByRole('heading', { level: 4, name: 'Secure programming' })).toBeInTheDocument();
  });
});
