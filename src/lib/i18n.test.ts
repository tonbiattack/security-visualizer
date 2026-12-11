import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANG_STORAGE_KEY, readLang } from './i18n';

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('readLang', () => {
  it('保存済みの設定を最優先する', () => {
    localStorage.setItem(LANG_STORAGE_KEY, 'ja');
    vi.stubGlobal('navigator', { language: 'en-US', languages: ['en-US'] });
    expect(readLang()).toBe('ja');
  });

  it('未設定ならブラウザの言語が日本語かどうかで決める', () => {
    vi.stubGlobal('navigator', { language: 'ja-JP', languages: ['ja-JP', 'en-US'] });
    expect(readLang()).toBe('ja');
    vi.stubGlobal('navigator', { language: 'en-GB', languages: ['en-GB'] });
    expect(readLang()).toBe('en');
    vi.stubGlobal('navigator', { language: 'de-DE', languages: ['de-DE'] });
    expect(readLang()).toBe('en');
  });
});
