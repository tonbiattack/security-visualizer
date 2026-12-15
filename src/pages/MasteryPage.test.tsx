import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LangContext } from '../lib/lang';
import { SHELL_TEXT, type Lang } from '../lib/i18n';
import { MasteryPage } from './MasteryPage';
import { resetProgressForTest, setStatus } from '../lib/progress';
import { generateSession, type QuizCategory } from '../lib/quizGen';
import { createEntry, type QuizHistoryEntry } from '../lib/quizHistory';

function renderMastery(lang: Lang = 'ja') {
  return render(
    <LangContext.Provider value={{ lang, text: SHELL_TEXT[lang], setLang: () => {} }}>
      <MemoryRouter initialEntries={['/mastery']}>
        <Routes>
          <Route path="/mastery" element={<MasteryPage />} />
          <Route path="/lessons/:slug" element={<p>lesson page</p>} />
          <Route path="/quiz" element={<p>quiz page</p>} />
        </Routes>
      </MemoryRouter>
    </LangContext.Provider>,
  );
}

function makeEntry(categories: QuizCategory[], correct: boolean, startedAt: number): QuizHistoryEntry {
  const session = generateSession(`page-${startedAt}`, { categories, difficulty: 'all' }, 4);
  const entry = createEntry(session, startedAt);
  for (const question of session.questions) {
    entry.answers[question.id] = correct
      ? question.correctId
      : question.choices.find((choice) => choice.id !== question.correctId)?.id ?? '';
  }
  entry.correct = correct ? session.questions.length : 0;
  entry.completedAt = startedAt + 1000;
  return entry;
}

describe('MasteryPage', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressForTest();
  });
  afterEach(() => localStorage.clear());

  it('見出しとヒントを表示し、履歴が無いときは案内する', () => {
    renderMastery();
    expect(screen.getByRole('heading', { level: 1, name: /習熟度マップ/ })).toBeInTheDocument();
    expect(screen.getByText(/クイズの履歴がまだありません/)).toBeInTheDocument();
    expect(screen.getByText(/実務での理解度や習熟度を断定するものではありません/)).toBeInTheDocument();
    // 教材の完了 0 件・全カテゴリの見出し
    expect(screen.getByText('通信の保護')).toBeInTheDocument();
    expect(screen.getByText('認証と認可')).toBeInTheDocument();
  });

  it('保存された進捗とクイズ履歴をカテゴリに反映する', async () => {
    setStatus('xss', 'done');
    const entry = makeEntry(['xss'], false, 1000);
    localStorage.setItem('sv-quiz-history', JSON.stringify([entry]));
    renderMastery();
    await waitFor(() =>
      expect(document.querySelector('.roadmap-summary__count strong')).toHaveTextContent('1'),
    );
    const weak = screen.getAllByText(/回答:/).length;
    expect(weak).toBeGreaterThan(0);
    // 4 問誤答なので appsec は復習対象（3 問以上）
    expect(screen.getByText('復習がおすすめ')).toBeInTheDocument();
    expect(screen.getByText(/最近の誤答/)).toBeInTheDocument();
    expect(screen.getAllByText(/関連教材:/).length).toBeGreaterThan(0);
  });

  it('進捗と履歴をそれぞれ 2 段階の確認で削除できる', async () => {
    setStatus('xss', 'done');
    localStorage.setItem('sv-quiz-history', JSON.stringify([makeEntry(['xss'], true, 1000)]));
    renderMastery();
    const resetProgress = screen.getByRole('button', { name: '教材の進捗をリセット' });
    fireEvent.click(resetProgress);
    await waitFor(() => expect(screen.getByRole('button', { name: 'もう一度押すとリセット' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'もう一度押すとリセット' }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem('sv-progress') ?? '{}')).toEqual({}));

    const clearHistory = screen.getByRole('button', { name: 'クイズ履歴を削除' });
    fireEvent.click(clearHistory);
    await waitFor(() => expect(screen.getByRole('button', { name: 'もう一度押すと削除' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'もう一度押すと削除' }));
    await waitFor(() => expect(localStorage.getItem('sv-quiz-history')).toBeNull());
    expect(screen.getByText(/クイズの履歴はまだありません/)).toBeInTheDocument();
  });

  it('英語表示では英語の見出しと状態を出す', () => {
    renderMastery('en');
    expect(screen.getByRole('heading', { level: 1, name: /Mastery map/ })).toBeInTheDocument();
    expect(screen.getByText('Transport protection')).toBeInTheDocument();
    expect(screen.getAllByText('No quiz answers').length).toBeGreaterThan(0);
  });
});
