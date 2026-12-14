import { QUIZ_CATEGORIES, QUIZ_GEN_VERSION, generateSession } from './quizGen';
import type { GeneratedQuestion, QuizCategory } from './quizGen';
import type { QuizHistoryEntry } from './quizHistory';

export interface CategoryStat {
  answered: number;
  correct: number;
}

export interface WrongItem {
  entryId: string;
  question: GeneratedQuestion;
  chosenId: string | null;
}

export interface HistoryAnalysis {
  totalAnswered: number;
  totalCorrect: number;
  stats: Record<QuizCategory, CategoryStat>;
  /** 正答率が低い順の苦手分野（3 問以上回答したもの）。 */
  weak: QuizCategory[];
  /** 直近の誤答（同じ問題は最新のみ）。 */
  wrong: WrongItem[];
  /** 完了セッションの正答率。直近 3 回と、その前の 3 回。 */
  trend: { previous: number | null; recent: number | null; completed: number };
}

const MIN_ANSWERED = 3;
const WEAK_THRESHOLD = 0.7;

function emptyStats(): Record<QuizCategory, CategoryStat> {
  return Object.fromEntries(QUIZ_CATEGORIES.map((category) => [category, { answered: 0, correct: 0 }])) as Record<
    QuizCategory,
    CategoryStat
  >;
}

/** 履歴から問題を復元する。生成器のバージョンが変わった履歴は集計しない。 */
export function restoreQuestions(entry: QuizHistoryEntry): GeneratedQuestion[] | null {
  if (entry.version !== QUIZ_GEN_VERSION) return null;
  const session = generateSession(entry.seed, entry.filters, entry.total, entry.focus ?? []);
  return session.questions;
}

export function analyzeHistory(entries: QuizHistoryEntry[]): HistoryAnalysis {
  const stats = emptyStats();
  const wrongById = new Map<string, WrongItem>();
  let totalAnswered = 0;
  let totalCorrect = 0;

  const ordered = [...entries].sort((a, b) => a.startedAt - b.startedAt);
  for (const entry of ordered) {
    const questions = restoreQuestions(entry);
    if (!questions) continue;
    for (const question of questions) {
      const chosen = entry.answers[question.id];
      if (!chosen) continue;
      const stat = stats[question.category];
      stat.answered += 1;
      totalAnswered += 1;
      if (chosen === question.correctId) {
        stat.correct += 1;
        totalCorrect += 1;
        wrongById.delete(question.id);
      } else {
        wrongById.set(question.id, { entryId: entry.id, question, chosenId: chosen });
      }
    }
  }

  const weak = QUIZ_CATEGORIES.filter((category) => {
    const stat = stats[category];
    return stat.answered >= MIN_ANSWERED && stat.correct / stat.answered < WEAK_THRESHOLD;
  }).sort((a, b) => {
    const left = stats[a].correct / stats[a].answered;
    const right = stats[b].correct / stats[b].answered;
    return left - right;
  });

  const wrong = [...wrongById.values()].sort((a, b) => {
    const left = entries.find((entry) => entry.id === a.entryId)?.startedAt ?? 0;
    const right = entries.find((entry) => entry.id === b.entryId)?.startedAt ?? 0;
    return right - left;
  });

  const completed = ordered.filter((entry) => entry.correct !== null && entry.total > 0);
  const ratio = (entry: QuizHistoryEntry) => (entry.correct ?? 0) / entry.total;
  const recentSlice = completed.slice(-3);
  const previousSlice = completed.slice(-6, -3);
  const mean = (items: QuizHistoryEntry[]) =>
    items.length ? items.reduce((sum, entry) => sum + ratio(entry), 0) / items.length : null;

  return {
    totalAnswered,
    totalCorrect,
    stats,
    weak,
    wrong: wrong.slice(0, 10),
    trend: { previous: mean(previousSlice), recent: mean(recentSlice), completed: completed.length },
  };
}

/** 弱点の復習セッションで優先するカテゴリ。誤答が多ければそれを優先する。 */
export function reviewFocus(analysis: HistoryAnalysis): QuizCategory[] {
  if (analysis.weak.length > 0) return analysis.weak.slice(0, 3);
  const counts = new Map<QuizCategory, number>();
  for (const item of analysis.wrong) counts.set(item.question.category, (counts.get(item.question.category) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([category]) => category);
}
