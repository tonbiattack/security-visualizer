import { useSyncExternalStore } from 'react';

/** 教材ごとの学習状態。未着手は保存しない。 */
export type LessonStatus = 'unstarted' | 'learning' | 'done';

export type ProgressMap = Record<string, LessonStatus>;

const STORAGE_KEY = 'sv-progress';
export const PROGRESS_STATUSES: LessonStatus[] = ['unstarted', 'learning', 'done'];

const EMPTY: ProgressMap = {};

function read(): ProgressMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return EMPTY;
    const result: ProgressMap = {};
    for (const [slug, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value === 'learning' || value === 'done') result[slug] = value;
    }
    return result;
  } catch {
    return EMPTY;
  }
}

let current: ProgressMap = read();
let persistent = true;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function write(next: ProgressMap): void {
  current = next;
  try {
    if (Object.keys(next).length === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    persistent = true;
  } catch {
    // 保存できない環境では、その画面を開いている間だけ状態を保持する。
    persistent = false;
  }
  emit();
}

export function getProgress(): ProgressMap {
  return current;
}

export function statusOf(slug: string): LessonStatus {
  return current[slug] ?? 'unstarted';
}

export function setStatus(slug: string, status: LessonStatus): void {
  if (!PROGRESS_STATUSES.includes(status)) return;
  const next = { ...current };
  if (status === 'unstarted') delete next[slug];
  else next[slug] = status;
  if (JSON.stringify(next) === JSON.stringify(current)) return;
  write(next);
}

/** すべての教材の進捗を消す（確認は呼び出し側で行う）。 */
export function clearProgress(): void {
  if (Object.keys(current).length === 0) return;
  write({});
}

/** 保存が実際にできているか。プライベートモード等では false。 */
export function isProgressPersistent(): boolean {
  return persistent;
}

/** localStorage が使えるかを一度だけ試す。 */
export function probeStorage(): boolean {
  try {
    const key = `${STORAGE_KEY}-probe`;
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function onStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY) return;
  current = read();
  emit();
}

export function subscribeProgress(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribeProgress, getProgress, () => EMPTY);
}

/** テスト用: 保存済みの状態を捨てる。 */
export function resetProgressForTest(): void {
  current = EMPTY;
  persistent = true;
  emit();
}
