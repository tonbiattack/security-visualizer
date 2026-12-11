import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANG_STORAGE_KEY, langFromPath, pathForLang, readLang } from './i18n';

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

describe('langFromPath', () => {
  it('言語セグメントを読み取る', () => {
    expect(langFromPath('/security-visualizer/', '/security-visualizer/')).toBeNull();
    expect(langFromPath('/security-visualizer/en/', '/security-visualizer/')).toBe('en');
    expect(langFromPath('/security-visualizer/en/lessons/xss/', '/security-visualizer/')).toBe('en');
    expect(langFromPath('/security-visualizer/ja/lessons/xss/', '/security-visualizer/')).toBe('ja');
    expect(langFromPath('/en/', '/')).toBe('en');
    expect(langFromPath('/energy/', '/')).toBeNull();
  });
});

describe('pathForLang', () => {
  it('同じ画面のまま言語セグメントを差し替える', () => {
    expect(pathForLang('en', '/security-visualizer/lessons/xss/', '/security-visualizer/')).toBe(
      '/security-visualizer/en/lessons/xss/',
    );
    expect(pathForLang('ja', '/security-visualizer/en/lessons/xss/', '/security-visualizer/')).toBe(
      '/security-visualizer/lessons/xss/',
    );
    expect(pathForLang('en', '/security-visualizer/', '/security-visualizer/')).toBe('/security-visualizer/en/');
    expect(pathForLang('ja', '/security-visualizer/en/', '/security-visualizer/')).toBe('/security-visualizer/');
    expect(pathForLang('en', '/en/risk/', '/')).toBe('/en/risk/');
    expect(pathForLang('ja', '/en/risk/', '/')).toBe('/risk/');
  });
});