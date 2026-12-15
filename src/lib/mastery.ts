import { CATEGORIES } from '../data/categories';
import { LESSONS, getLesson } from '../data/lessons';
import type { Category } from '../types';
import type { ProgressMap } from './progress';
import type { QuizHistoryEntry } from './quizHistory';
import { analyzeHistory, restoreQuestions } from './quizStats';
import type { WrongItem } from './quizStats';

/** これ未満の回答数は正答率を参考値として扱う。 */
export const MASTERY_MIN_ANSWERS = 3;
/** 参考値として弱いとみなす正答率。 */
export const MASTERY_WEAK_ACCURACY = 0.7;

export type MasteryState = 'no-quiz' | 'insufficient' | 'weak' | 'steady';

export interface MasteryCategory {
  id: Category['id'];
  lessonsTotal: number;
  done: number;
  learning: number;
  unstarted: number;
  unstartedSlugs: string[];
  /** このカテゴリの教材を参照する問題への回答数。 */
  answered: number;
  correct: number;
  accuracy: number | null;
  state: MasteryState;
}

export interface MasteryAnalysis {
  categories: MasteryCategory[];
  totalLessons: number;
  doneLessons: number;
  learningLessons: number;
  unstartedLessons: number;
  totalAnswered: number;
  totalCorrect: number;
  accuracy: number | null;
  weakCategories: Category['id'][];
  /** 直近の誤答（同じ問題は最新のみ）。 */
  wrong: WrongItem[];
  /** カテゴリへ割り当てられた回答数。教材を特定できない問題は含まない。 */
  mappedAnswers: number;
}

/**
 * 教材の進捗とクイズ履歴から、カテゴリごとの学習状況をまとめる。
 * 回答数が少ないカテゴリの正答率は参考値として扱い、習熟度は断定しない。
 */
export function analyzeMastery(progress: ProgressMap, history: QuizHistoryEntry[]): MasteryAnalysis {
  const categories: MasteryCategory[] = CATEGORIES.map((category) => {
    const lessons = LESSONS.filter((lesson) => lesson.category === category.id);
    const done = lessons.filter((lesson) => progress[lesson.slug] === 'done').length;
    const learning = lessons.filter((lesson) => progress[lesson.slug] === 'learning').length;
    const unstartedSlugs = lessons
      .filter((lesson) => (progress[lesson.slug] ?? 'unstarted') === 'unstarted')
      .map((lesson) => lesson.slug);
    return {
      id: category.id,
      lessonsTotal: lessons.length,
      done,
      learning,
      unstarted: lessons.length - done - learning,
      unstartedSlugs,
      answered: 0,
      correct: 0,
      accuracy: null,
      state: 'no-quiz',
    };
  });
  const byId = new Map(categories.map((category) => [category.id, category]));

  const ordered = [...history].sort((a, b) => a.startedAt - b.startedAt);
  let mappedAnswers = 0;
  for (const entry of ordered) {
    const questions = restoreQuestions(entry);
    if (!questions) continue;
    for (const question of questions) {
      const chosen = entry.answers[question.id];
      if (!chosen) continue;
      const lesson = getLesson(question.lessonSlug);
      if (!lesson) continue;
      const category = byId.get(lesson.category);
      if (!category) continue;
      mappedAnswers += 1;
      category.answered += 1;
      if (chosen === question.correctId) category.correct += 1;
    }
  }

  for (const category of categories) {
    category.accuracy = category.answered > 0 ? category.correct / category.answered : null;
    if (category.answered === 0) category.state = 'no-quiz';
    else if (category.answered < MASTERY_MIN_ANSWERS) category.state = 'insufficient';
    else if ((category.accuracy ?? 0) < MASTERY_WEAK_ACCURACY) category.state = 'weak';
    else category.state = 'steady';
  }

  const analysis = analyzeHistory(history);
  const weakCategories = categories
    .filter((category) => category.state === 'weak')
    .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0))
    .map((category) => category.id);

  const doneLessons = LESSONS.filter((lesson) => progress[lesson.slug] === 'done').length;
  const learningLessons = LESSONS.filter((lesson) => progress[lesson.slug] === 'learning').length;

  return {
    categories,
    totalLessons: LESSONS.length,
    doneLessons,
    learningLessons,
    unstartedLessons: LESSONS.length - doneLessons - learningLessons,
    totalAnswered: analysis.totalAnswered,
    totalCorrect: analysis.totalCorrect,
    accuracy: analysis.totalAnswered > 0 ? analysis.totalCorrect / analysis.totalAnswered : null,
    weakCategories,
    wrong: analysis.wrong,
    mappedAnswers,
  };
}

/** カテゴリ内の未着手教材（先頭から最大 limit 件）。 */
export function unstartedLessonsOf(category: MasteryCategory, limit = 4) {
  return category.unstartedSlugs
    .map((slug) => getLesson(slug))
    .filter((lesson) => lesson !== undefined)
    .slice(0, limit);
}
