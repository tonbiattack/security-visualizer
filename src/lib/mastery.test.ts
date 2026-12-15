import { describe, expect, it } from 'vitest';
import { LESSONS, getLesson } from '../data/lessons';
import { analyzeMastery, MASTERY_MIN_ANSWERS, unstartedLessonsOf } from './mastery';
import { generateSession } from './quizGen';
import type { QuizCategory } from './quizGen';
import { createEntry } from './quizHistory';
import type { QuizHistoryEntry } from './quizHistory';
import type { ProgressMap } from './progress';

function sessionEntry(
  categories: QuizCategory[],
  correct: boolean,
  startedAt: number,
  size = 6,
): { entry: QuizHistoryEntry; count: number } {
  const session = generateSession(`mastery-${startedAt}`, { categories, difficulty: 'all' }, size);
  const entry = createEntry(session, startedAt);
  for (const question of session.questions) {
    entry.answers[question.id] = correct
      ? question.correctId
      : question.choices.find((choice) => choice.id !== question.correctId)?.id ?? '';
  }
  entry.correct = correct ? session.questions.length : 0;
  entry.completedAt = startedAt + 1000;
  return { entry, count: session.questions.length };
}

describe('mastery', () => {
  it('教材の進捗をカテゴリごとに数え、未着手の slug を返す', () => {
    const progress: ProgressMap = { xss: 'done', 'sql-injection': 'learning' };
    const analysis = analyzeMastery(progress, []);
    const appsec = analysis.categories.find((category) => category.id === 'appsec');
    expect(appsec).toBeDefined();
    expect(appsec!.done).toBe(1);
    expect(appsec!.learning).toBe(1);
    expect(appsec!.unstarted).toBe(appsec!.lessonsTotal - 2);
    expect(appsec!.unstartedSlugs).not.toContain('xss');
    expect(appsec!.unstartedSlugs).not.toContain('sql-injection');
    expect(analysis.totalLessons).toBe(LESSONS.length);
    expect(analysis.doneLessons).toBe(1);
    expect(analysis.learningLessons).toBe(1);
    expect(analysis.totalAnswered).toBe(0);
    for (const category of analysis.categories) expect(category.state).toBe('no-quiz');
  });

  it('回答を問題の教材カテゴリへ割り当て、少ない回答数は参考値として扱う', () => {
    const first = sessionEntry(['xss'], true, 1000, 2);
    const progress: ProgressMap = {};
    const analysis = analyzeMastery(progress, [first.entry]);
    const appsec = analysis.categories.find((category) => category.id === 'appsec')!;
    expect(appsec.answered).toBe(first.count);
    expect(appsec.correct).toBe(first.count);
    expect(appsec.accuracy).toBe(1);
    expect(appsec.state).toBe(first.count < MASTERY_MIN_ANSWERS ? 'insufficient' : 'steady');
    expect(analysis.weakCategories).not.toContain('appsec');
    expect(analysis.totalAnswered).toBe(first.count);
    expect(analysis.mappedAnswers).toBe(first.count);
  });

  it('3 問以上誤答するとカテゴリを復習対象にし、正答できた問題は誤答から消す', () => {
    const wrong = sessionEntry(['xss'], false, 1000, 4);
    let analysis = analyzeMastery({}, [wrong.entry]);
    expect(analysis.categories.find((category) => category.id === 'appsec')!.state).toBe('weak');
    expect(analysis.weakCategories).toContain('appsec');
    expect(analysis.wrong.length).toBeGreaterThan(0);
    expect(analysis.wrong[0].question.category).toBe('xss');
    expect(getLesson(analysis.wrong[0].question.lessonSlug)?.category).toBe('appsec');

    // 同じ問題（同じ seed）を後から正解すると誤答は残らない
    const seed = 'mastery-shared';
    const session = generateSession(seed, { categories: ['xss'], difficulty: 'all' }, 4);
    const wrongEntry = createEntry(session, 1000);
    const fixedEntry = createEntry(session, 2000);
    for (const question of session.questions) {
      const wrongChoice = question.choices.find((choice) => choice.id !== question.correctId)?.id ?? '';
      wrongEntry.answers[question.id] = wrongChoice;
      fixedEntry.answers[question.id] = question.correctId;
    }
    analysis = analyzeMastery({}, [wrongEntry, fixedEntry]);
    expect(analysis.wrong).toHaveLength(0);
  });

  it('生成器バージョンが古い履歴は集計せず、回答なしとして扱う', () => {
    const stale = sessionEntry(['xss'], true, 1000, 4);
    const broken = { ...stale.entry, version: 'old-version' };
    const analysis = analyzeMastery({}, [broken]);
    expect(analysis.totalAnswered).toBe(0);
    expect(analysis.mappedAnswers).toBe(0);
    for (const category of analysis.categories) expect(category.state).toBe('no-quiz');
  });

  it('未着手教材は上限件数で切り出し、完了カテゴリでは空になる', () => {
    const analysis = analyzeMastery({}, []);
    const appsec = analysis.categories.find((category) => category.id === 'appsec')!;
    const lessons = unstartedLessonsOf(appsec, 2);
    expect(lessons).toHaveLength(2);
    expect(lessons.every((lesson) => lesson?.category === 'appsec')).toBe(true);

    const progress: ProgressMap = Object.fromEntries(LESSONS.map((lesson) => [lesson.slug, 'done']));
    const done = analyzeMastery(progress, []);
    for (const category of done.categories) {
      expect(category.unstarted).toBe(0);
      expect(unstartedLessonsOf(category)).toHaveLength(0);
    }
  });
});
