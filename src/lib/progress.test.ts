import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearProgress,
  getProgress,
  isProgressPersistent,
  probeStorage,
  resetProgressForTest,
  setStatus,
  statusOf,
  subscribeProgress,
} from './progress';

const KEY = 'sv-progress';

describe('学習の進捗', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetProgressForTest();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    resetProgressForTest();
  });

  it('初期状態は未着手', () => {
    expect(statusOf('xss')).toBe('unstarted');
    expect(getProgress()).toEqual({});
  });

  it('状態を保存し、読み直しても残る', () => {
    setStatus('xss', 'learning');
    setStatus('csrf', 'done');
    expect(JSON.parse(window.localStorage.getItem(KEY)!)).toEqual({ xss: 'learning', csrf: 'done' });
    expect(statusOf('xss')).toBe('learning');
  });

  it('未着手に戻すと保存から消える', () => {
    setStatus('xss', 'done');
    setStatus('xss', 'unstarted');
    expect(window.localStorage.getItem(KEY)).toBeNull();
    expect(statusOf('xss')).toBe('unstarted');
  });

  it('不明な状態は無視する', () => {
    setStatus('xss', 'done');
    // @ts-expect-error 想定外の値
    setStatus('xss', 'finished');
    expect(statusOf('xss')).toBe('done');
    // @ts-expect-error 想定外の値
    setStatus('csrf', 'unknown');
    expect(statusOf('csrf')).toBe('unstarted');
  });

  it('壊れた保存値があっても書き込みは壊れない', () => {
    window.localStorage.setItem(KEY, '{broken');
    expect(() => setStatus('xss', 'done')).not.toThrow();
    expect(statusOf('xss')).toBe('done');
  });

  it('まとめて消せる', () => {
    setStatus('xss', 'done');
    setStatus('csrf', 'learning');
    clearProgress();
    expect(getProgress()).toEqual({});
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it('保存できない環境でも画面内では状態を保持する', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    setStatus('xss', 'done');
    expect(statusOf('xss')).toBe('done');
    expect(isProgressPersistent()).toBe(false);
    spy.mockRestore();
  });

  it('probeStorage は保存可否を返す', () => {
    expect(probeStorage()).toBe(true);
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(probeStorage()).toBe(false);
    spy.mockRestore();
  });

  it('別タブの変更を受け取る', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeProgress(listener);
    window.localStorage.setItem(KEY, JSON.stringify({ jwt: 'done' }));
    window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: JSON.stringify({ jwt: 'done' }) }));
    expect(listener).toHaveBeenCalled();
    expect(statusOf('jwt')).toBe('done');
    unsubscribe();
  });
});
