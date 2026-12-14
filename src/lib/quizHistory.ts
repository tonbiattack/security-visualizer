import type { QuizCategory, QuizFilters, QuizSession } from './quizGen';

const STORAGE_KEY = 'sv-quiz-history';
const MAX_ENTRIES = 20;

export interface QuizHistoryEntry {
  /** セッションを一意に識別する ID（seed + 開始時刻）。 */
  id: string;
  seed: string;
  version: string;
  filters: QuizFilters;
  /** 苦手分野の優先出題で使ったカテゴリ。 */
  focus?: QuizCategory[];
  /** 問題 ID → 選んだ選択肢 ID。 */
  answers: Record<string, string>;
  total: number;
  /** 採点前は null。 */
  correct: number | null;
  startedAt: number;
  completedAt: number | null;
}

export function createEntry(session: QuizSession, startedAt = Date.now()): QuizHistoryEntry {
  return {
    id: `${session.seed}-${startedAt}`,
    seed: session.seed,
    version: session.version,
    filters: session.filters,
    focus: session.focus,
    answers: {},
    total: session.questions.length,
    correct: null,
    startedAt,
    completedAt: null,
  };
}

function read(): QuizHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is QuizHistoryEntry => {
      if (!item || typeof item !== 'object') return false;
      const entry = item as Partial<QuizHistoryEntry>;
      return (
        typeof entry.id === 'string' &&
        typeof entry.seed === 'string' &&
        typeof entry.version === 'string' &&
        typeof entry.total === 'number' &&
        typeof entry.startedAt === 'number' &&
        entry.answers !== null &&
        typeof entry.answers === 'object'
      );
    });
  } catch {
    return [];
  }
}

function write(entries: QuizHistoryEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    // 保存できない環境でも学習は続けられるようにする。
  }
}

export function loadHistory(): QuizHistoryEntry[] {
  return read().sort((a, b) => b.startedAt - a.startedAt);
}

export function upsertEntry(entry: QuizHistoryEntry): QuizHistoryEntry[] {
  const others = read().filter((item) => item.id !== entry.id);
  const next = [entry, ...others].slice(0, MAX_ENTRIES);
  write(next);
  return next;
}

export function updateAnswers(
  id: string,
  answers: Record<string, string>,
): QuizHistoryEntry | undefined {
  const entries = read();
  const entry = entries.find((item) => item.id === id);
  if (!entry) return undefined;
  entry.answers = answers;
  write(entries);
  return entry;
}

export function completeEntry(id: string, correct: number): QuizHistoryEntry | undefined {
  const entries = read();
  const entry = entries.find((item) => item.id === id);
  if (!entry) return undefined;
  entry.correct = correct;
  entry.completedAt = Date.now();
  write(entries);
  return entry;
}

export function removeEntry(id: string): QuizHistoryEntry[] {
  const next = read().filter((item) => item.id !== id);
  write(next);
  return next;
}

export function clearHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 何もしない
  }
}

/** 直近の未完了セッション。 */
export function latestIncomplete(entries = loadHistory()): QuizHistoryEntry | undefined {
  return entries.find((entry) => entry.completedAt === null);
}
