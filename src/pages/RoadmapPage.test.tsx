import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LangContext } from '../lib/lang';
import { SHELL_TEXT } from '../lib/i18n';
import { RoadmapPage } from './RoadmapPage';
import { getLesson } from '../data/lessons';
import { ROADMAP_ROUTES, routeById } from '../data/roadmap';
import { resetProgressForTest, setStatus } from '../lib/progress';

function renderRoadmap(path = '/roadmap') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/lessons/:slug" element={<p>lesson page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

const basics = routeById(null);

describe('RoadmapPage', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressForTest();
  });
  afterEach(() => localStorage.clear());

  it('renders every lesson in roadmap order', () => {
    renderRoadmap();
    expect(screen.getByRole('heading', { level: 1, name: /学習ロードマップ/ })).toBeInTheDocument();
    for (const slug of ROADMAP_ROUTES.flatMap((route) => route.steps)) {
      const lesson = getLesson(slug);
      if (!lesson) continue;
      expect(screen.getAllByRole('link', { name: lesson.title }).length).toBeGreaterThan(0);
    }
    expect(screen.getByText(/順番は強制ではありません/)).toBeInTheDocument();
  });

  it('shows progress from localStorage', async () => {
    setStatus('xss', 'done');
    setStatus('csrf', 'learning');
    renderRoadmap();
    await waitFor(() =>
      expect(document.querySelector('.roadmap-summary__count strong')).toHaveTextContent('1'),
    );
    expect(screen.getByText(/学習中 1/)).toBeInTheDocument();
    const group = screen.getByRole('group', { name: `${getLesson('xss')?.title} の進捗` });
    expect(group.querySelector('[aria-pressed="true"]')).toHaveTextContent('完了');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  });

  it('saves a status change', async () => {
    renderRoadmap();
    const group = screen.getByRole('group', { name: `${getLesson('xss')?.title} の進捗` });
    fireEvent.click(group.querySelectorAll('button')[2]);
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('sv-progress') ?? '{}') as Record<string, string>;
      expect(saved.xss).toBe('done');
    });
  });

  it('switches route with the chips', () => {
    renderRoadmap();
    const other = ROADMAP_ROUTES[1];
    fireEvent.click(screen.getByRole('button', { name: other.title.ja }));
    expect(screen.getByRole('heading', { level: 2, name: other.title.ja })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: other.title.ja })).toHaveAttribute('aria-pressed', 'true');
  });

  it('requires a second click to reset progress', () => {
    setStatus('xss', 'done');
    renderRoadmap();
    fireEvent.click(screen.getByRole('button', { name: '進捗をリセット' }));
    const confirm = screen.getByRole('button', { name: 'もう一度押すとリセット' });
    fireEvent.click(confirm);
    expect(localStorage.getItem('sv-progress')).toBeNull();
  });

  it('shows the minutes of the current route', () => {
    renderRoadmap();
    const minutes = basics.steps
      .map((slug) => getLesson(slug)?.minutes ?? 0)
      .reduce((sum, value) => sum + value, 0);
    expect(screen.getByText(new RegExp(`約 ${minutes} 分`))).toBeInTheDocument();
  });

  it('renders English labels', () => {
    render(
      <MemoryRouter initialEntries={['/roadmap']}>
        <LangContext.Provider value={{ lang: 'en', text: SHELL_TEXT.en, setLang: () => undefined }}>
          <Routes>
            <Route path="/roadmap" element={<RoadmapPage />} />
          </Routes>
        </LangContext.Provider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: /Learning roadmap/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset progress' })).toBeInTheDocument();
  });

  it('shows required and advanced groups with tools for a role route', () => {
    renderRoadmap('/roadmap?route=role-backend');
    const role = routeById('role-backend');
    expect(screen.getByRole('heading', { level: 2, name: role.title.ja })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: '必須' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: '発展' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`必須 ${role.steps.length} · 発展 ${role.advanced?.length}`))).toBeInTheDocument();
    expect(screen.getByText(/資格・職務能力を保証するものではありません/)).toBeInTheDocument();
    const tools = screen.getByRole('navigation', { name: '関連する実務ツール' });
    expect(tools.querySelectorAll('a').length).toBe(role.links?.length ?? 0);
    for (const slug of role.steps) {
      expect(screen.getAllByRole('link', { name: getLesson(slug)?.title ?? '' }).length).toBeGreaterThan(0);
    }
    for (const slug of role.advanced ?? []) {
      expect(screen.getAllByRole('link', { name: getLesson(slug)?.title ?? '' }).length).toBeGreaterThan(0);
    }
  });

  it('shares progress between role routes and the basic route', async () => {
    setStatus('xss', 'done');
    renderRoadmap('/roadmap?route=role-frontend');
    await waitFor(() =>
      expect(document.querySelector('.roadmap-summary__count strong')).toHaveTextContent('1'),
    );
    const xssGroup = screen.getByRole('group', {
      name: `${getLesson('xss')?.title} の進捗`,
    });
    expect(xssGroup.querySelector('[aria-pressed="true"]')).toHaveTextContent('完了');
    fireEvent.click(screen.getByRole('button', { name: basics.title.ja }));
    expect(
      screen.getByRole('group', { name: `${getLesson('xss')?.title} の進捗` }).querySelector('[aria-pressed="true"]'),
    ).toHaveTextContent('完了');
  });

  it('renders English labels for a role route', () => {
    render(
      <MemoryRouter initialEntries={['/roadmap?route=role-ai']}>
        <LangContext.Provider value={{ lang: 'en', text: SHELL_TEXT.en, setLang: () => undefined }}>
          <Routes>
            <Route path="/roadmap" element={<RoadmapPage />} />
          </Routes>
        </LangContext.Provider>
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 2, name: routeById('role-ai').title.en })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Required' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Advanced' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Related practice tools' })).toBeInTheDocument();
    expect(screen.getByText(/do not guarantee qualifications or job competence/)).toBeInTheDocument();
  });
});
