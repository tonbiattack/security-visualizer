import { describe, expect, it, beforeEach } from 'vitest';
import {
  clearHistory,
  completeEntry,
  createEntry,
  latestIncomplete,
  loadHistory,
  removeEntry,
  updateAnswers,
  upsertEntry,
} from './quizHistory';
import { generateSession } from './quizGen';

const session = generateSession('history-seed', undefined, 10);

describe('quizHistory', () => {
  beforeEach(() => {
    clearHistory();
  });

  it('セッションを保存して読み戻せる', () => {
    const entry = createEntry(session, 1000);
    upsertEntry(entry);
    const loaded = loadHistory();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].seed).toBe(session.seed);
    expect(loaded[0].total).toBe(10);
    expect(loaded[0].answers).toEqual({});
  });

  it('回答と採点結果を更新できる', () => {
    const entry = createEntry(session, 1000);
    upsertEntry(entry);
    updateAnswers(entry.id, { [session.questions[0].id]: session.questions[0].correctId });
    completeEntry(entry.id, 7);
    const loaded = loadHistory()[0];
    expect(loaded.answers[session.questions[0].id]).toBe(session.questions[0].correctId);
    expect(loaded.correct).toBe(7);
    expect(loaded.completedAt).not.toBeNull();
  });

  it('未完了の最新セッションを返す', () => {
    const older = createEntry(session, 1000);
    const newer = createEntry(session, 2000);
    upsertEntry(older);
    upsertEntry(newer);
    expect(latestIncomplete()?.id).toBe(newer.id);
    completeEntry(newer.id, 10);
    expect(latestIncomplete()?.id).toBe(older.id);
    completeEntry(older.id, 5);
    expect(latestIncomplete()).toBeUndefined();
  });

  it('同じ ID は上書きし、削除できる', () => {
    const entry = createEntry(session, 1000);
    upsertEntry(entry);
    upsertEntry({ ...entry, total: 10, correct: 3 });
    expect(loadHistory()).toHaveLength(1);
    removeEntry(entry.id);
    expect(loadHistory()).toHaveLength(0);
  });

  it('最大 20 件に保つ', () => {
    for (let i = 0; i < 25; i += 1) upsertEntry(createEntry(session, i));
    expect(loadHistory()).toHaveLength(20);
  });

  it('壊れた保存値は空として扱う', () => {
    window.localStorage.setItem('sv-quiz-history', '{not json');
    expect(loadHistory()).toEqual([]);
    window.localStorage.setItem('sv-quiz-history', JSON.stringify([{ foo: 'bar' }]));
    expect(loadHistory()).toEqual([]);
  });
});
