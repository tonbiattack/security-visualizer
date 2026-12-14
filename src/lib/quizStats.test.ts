import { describe, expect, it } from 'vitest';
import { analyzeHistory, reviewFocus, restoreQuestions } from './quizStats';
import { CATEGORY_META, generateSession } from './quizGen';
import type { QuizCategory } from './quizGen';
import { createEntry } from './quizHistory';
import type { QuizHistoryEntry } from './quizHistory';

function entryWith(seed: string, correctRatio: number, startedAt: number): QuizHistoryEntry {
  const session = generateSession(seed, undefined, 10);
  const entry = createEntry(session, startedAt);
  let remaining = Math.round(correctRatio * session.questions.length);
  for (const question of session.questions) {
    const wrongChoice = question.choices.find((choice) => choice.id !== question.correctId);
    const right = remaining > 0;
    entry.answers[question.id] = right ? question.correctId : wrongChoice?.id ?? '';
    if (right) remaining -= 1;
  }
  entry.correct = Math.round(correctRatio * session.questions.length);
  entry.completedAt = startedAt + 1000;
  return entry;
}

function entryForCategories(categories: QuizCategory[], correct: boolean, startedAt: number): QuizHistoryEntry {
  const session = generateSession(`cat-${startedAt}`, { categories, difficulty: 'all' }, 6);
  const entry = createEntry(session, startedAt);
  for (const question of session.questions) {
    entry.answers[question.id] = correct
      ? question.correctId
      : question.choices.find((choice) => choice.id !== question.correctId)?.id ?? '';
  }
  entry.completedAt = startedAt + 1000;
  return entry;
}

describe('quizStats', () => {
  it('カテゴリ別の正答数を集計する', () => {
    const entries = [entryWith('s1', 0.5, 1000), entryWith('s2', 1, 2000)];
    const analysis = analyzeHistory(entries);
    expect(analysis.totalAnswered).toBe(20);
    expect(analysis.totalCorrect).toBe(15);
    const sum = Object.values(analysis.stats).reduce(
      (acc, stat) => ({ answered: acc.answered + stat.answered, correct: acc.correct + stat.correct }),
      { answered: 0, correct: 0 },
    );
    expect(sum).toEqual({ answered: 20, correct: 15 });
  });

  it('正答率の低いカテゴリを苦手として返す', () => {
    const entries = [
      entryForCategories(['xss'], false, 1000),
      entryForCategories(['xss'], false, 2000),
      entryForCategories(['tls'], true, 3000),
      entryForCategories(['tls'], true, 4000),
    ];
    const analysis = analyzeHistory(entries);
    expect(analysis.weak).toContain('xss');
    expect(analysis.weak).not.toContain('tls');
  });

  it('同じ問題は最新の結果だけを誤答として残す', () => {
    const session = generateSession('dup', undefined, 10);
    const first = createEntry(session, 1000);
    const second = createEntry(session, 2000);
    for (const question of session.questions) {
      first.answers[question.id] = question.choices.find((choice) => choice.id !== question.correctId)?.id ?? '';
      second.answers[question.id] = question.correctId;
    }
    const analysis = analyzeHistory([first, second]);
    expect(analysis.wrong).toHaveLength(0);
  });

  it('復習では苦手分野を優先し、無ければ誤答のカテゴリを使う', () => {
    const weakAnalysis = analyzeHistory([
      entryForCategories(['sql'], false, 1000),
      entryForCategories(['sql'], false, 2000),
    ]);
    expect(reviewFocus(weakAnalysis)).toContain('sql');

    const wrongOnly = analyzeHistory([entryWith('w1', 0.6, 1000)]);
    const focus = reviewFocus(wrongOnly);
    expect(focus.length).toBeGreaterThan(0);
    for (const category of focus) expect(CATEGORY_META[category]).toBeDefined();
  });

  it('直近 3 回とその前 3 回の正答率を比べる', () => {
    const entries = [
      entryWith('a', 0.3, 1000),
      entryWith('b', 0.4, 2000),
      entryWith('c', 0.5, 3000),
      entryWith('d', 0.8, 4000),
      entryWith('e', 0.9, 5000),
      entryWith('f', 0.7, 6000),
    ];
    const { trend } = analyzeHistory(entries);
    expect(trend.completed).toBe(6);
    expect(trend.previous).toBeCloseTo(0.4, 1);
    expect(trend.recent).toBeCloseTo(0.8, 1);
  });

  it('生成器のバージョンが違う履歴は集計しない', () => {
    const entry = entryWith('v', 1, 1000);
    entry.version = '0.0.0';
    expect(restoreQuestions(entry)).toBeNull();
    expect(analyzeHistory([entry]).totalAnswered).toBe(0);
  });

  it('古い履歴（focus なし）も読める', () => {
    const session = generateSession('legacy', undefined, 5);
    const entry = createEntry(session, 1000);
    delete entry.focus;
    expect(restoreQuestions(entry)).toHaveLength(5);
  });
});

