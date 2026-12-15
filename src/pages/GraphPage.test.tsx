import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../data/categories';
import { LESSONS, getLesson } from '../data/lessons';
import { HOME_TEXT, SHELL_TEXT } from '../lib/i18n';
import { LangContext } from '../lib/lang';
import { GraphPage } from './GraphPage';

function renderGraph(path = '/graph', lang: 'ja' | 'en' = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => undefined }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/graph" element={<GraphPage />} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

function graphLinks() {
  return screen
    .getAllByRole('link')
    .filter((link) => (link.getAttribute('href') ?? '').startsWith('/graph?lesson=') || link.getAttribute('href') === '/graph');
}

describe('GraphPage', () => {
  it('shows every lesson in the overview and the select', () => {
    renderGraph();
    expect(screen.getByRole('heading', { level: 1, name: '教材の関連図' })).toBeInTheDocument();
    expect(graphLinks()).toHaveLength(LESSONS.length);
    const select = screen.getByRole('combobox', { name: '表示する教材' });
    expect(Array.from(select.querySelectorAll('option')).filter((option) => option.value !== '')).toHaveLength(
      LESSONS.length,
    );
    expect(screen.getByRole('combobox', { name: '表示する教材' })).toHaveValue(LESSONS[0]!.slug);
  });

  it('shows prerequisites, related concepts, follow-on lessons and practice chains around the selected lesson', () => {
    renderGraph();
    const select = screen.getByRole('combobox', { name: '表示する教材' });
    fireEvent.change(select, { target: { value: 'csrf' } });

    const csrf = getLesson('csrf')!;
    expect(screen.getByRole('heading', { level: 2, name: `${csrf.title} のつながり` })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /教材を読む/ })).toHaveAttribute('href', '/lessons/csrf');

    const prerequisiteGroup = screen.getByRole('heading', { level: 3, name: /^前提知識/ }).closest('.graph-neighbors__group')!;
    expect(prerequisiteGroup.textContent).toContain(getLesson('cookie-attributes')!.title);

    const relatedHeading = screen.getByRole('heading', { level: 3, name: /^関連概念/ });
    const relatedGroup = relatedHeading.closest('.graph-neighbors__group')!;
    expect(relatedGroup.textContent).toContain(getLesson('xss')!.title);
    expect(relatedGroup.textContent).toContain(getLesson('cookie-attributes')!.title);

    const advancedGroup = screen.getByRole('heading', { level: 3, name: /^発展教材/ }).closest('.graph-neighbors__group')!;
    expect(advancedGroup.querySelectorAll('a').length).toBeGreaterThan(0);
  });

  it('filters the overview and the select by category', () => {
    renderGraph();
    const auth = HOME_TEXT.ja.categories.auth!;
    fireEvent.click(screen.getByRole('button', { name: auth.label }));

    const authLessons = LESSONS.filter((lesson) => lesson.category === 'auth');
    const select = screen.getByRole('combobox', { name: '表示する教材' });
    const values = Array.from(select.querySelectorAll('option')).map((option) => option.value);
    expect(values).toEqual(authLessons.map((lesson) => lesson.slug));
    expect(select).toHaveValue(authLessons[0]!.slug);

    const xss = getLesson('xss')!;
    expect(screen.queryByRole('link', { name: xss.title })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: auth.label })).toHaveAttribute('aria-pressed', 'true');
  });

  it('restores the selected lesson and category from the URL query', () => {
    renderGraph('/graph?category=auth&lesson=jwt');
    const jwt = getLesson('jwt')!;
    expect(screen.getByRole('combobox', { name: '表示する教材' })).toHaveValue('jwt');
    expect(screen.getByRole('heading', { level: 2, name: `${jwt.title} のつながり` })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: HOME_TEXT.ja.categories.auth!.label }),
    ).toHaveAttribute('aria-pressed', 'true');

    const order = screen.getByRole('heading', { level: 3, name: '推奨順序' }).closest('.graph-neighbors__group')!;
    const orderSlugs = Array.from(order.querySelectorAll('a')).map((link) => link.getAttribute('href'));
    expect(orderSlugs).toEqual(['/lessons/http-tls', '/lessons/crypto-signature-hash', '/lessons/jwt']);
    expect(order.querySelectorAll('li')[2]).toHaveClass('is-current');
  });

  it('ignores an unknown category query and falls back to all lessons', () => {
    renderGraph('/graph?category=unknown');
    expect(Array.from(screen.getByRole('combobox', { name: '表示する教材' }).querySelectorAll('option'))).toHaveLength(
      LESSONS.length,
    );
    expect(screen.getByRole('button', { name: 'すべて' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders English labels and English lesson titles', () => {
    renderGraph('/graph?lesson=xss', 'en');
    expect(screen.getByRole('heading', { level: 1, name: 'Lesson graph' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Lesson to show' })).toHaveValue('xss');
    expect(screen.getByRole('link', { name: /Open the lesson/ })).toHaveAttribute('href', '/lessons/xss');
    expect(screen.getByRole('heading', { level: 2, name: /^Connections of/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Suggested order' })).toBeInTheDocument();
    for (const category of CATEGORIES) {
      expect(HOME_TEXT.en.categories[category.id]).toBeDefined();
    }
  });
});
