import { describe, expect, it } from 'vitest';
import { practiceSearch, SEARCH_INDEX } from './practiceSearch';

describe('横断検索', () => {
  it('教材名の一部と別名で教材が見つかる', () => {
    const byTitle = practiceSearch('SQL');
    expect(byTitle.some((entry) => entry.kind === 'lesson' && entry.title.includes('SQL'))).toBe(true);

    const byAlias = practiceSearch('クロスサイトスクリプティング');
    expect(byAlias.some((entry) => entry.kind === 'lesson' && entry.href === '/lessons/xss')).toBe(true);
  });

  it('CWE 番号で関連する逆引きに辿れる', () => {
    const results = practiceSearch('CWE-79');
    expect(results.some((entry) => entry.kind === 'cwe')).toBe(true);
    expect(results.some((entry) => entry.kind === 'finding')).toBe(true);
  });

  it('種類を指定するとその種類だけに絞る', () => {
    const terms = practiceSearch('セッション', 'term');
    expect(terms.length).toBeGreaterThan(0);
    expect(terms.every((entry) => entry.kind === 'term')).toBe(true);
  });

  it('複数語はすべてを含む項目に絞る', () => {
    const narrow = practiceSearch('JWT 署名');
    const wide = practiceSearch('JWT');
    expect(narrow.length).toBeLessThanOrEqual(wide.length);
    expect(narrow.every((entry) => entry.kind !== 'owasp')).toBe(true);
  });

  it('空の検索では何も返さない', () => {
    expect(practiceSearch('   ')).toEqual([]);
    expect(practiceSearch('')).toEqual([]);
  });

  it('索引の参照先が内部パスになっている', () => {
    for (const entry of SEARCH_INDEX) {
      expect(entry.href.startsWith('/')).toBe(true);
      expect(entry.text.length).toBeGreaterThan(0);
    }
  });
});
describe('横断検索（英語）', () => {
  it('英語の語で教材と逆引きが見つかる', () => {
    const results = practiceSearch('cross-site scripting');
    expect(results.some((entry) => entry.kind === 'lesson' && entry.href === '/lessons/xss')).toBe(true);
    expect(results.some((entry) => entry.kind === 'finding')).toBe(true);
  });

  it('英語のスキャナ名でも逆引きが引ける', () => {
    const results = practiceSearch('Secure flag missing');
    expect(results.some((entry) => entry.kind === 'finding' && entry.titleEn?.includes('Secure'))).toBe(true);
  });

  it('OWASP カテゴリに英語の見出しと説明がある', () => {
    const results = practiceSearch('Injection', 'owasp');
    expect(results.length).toBeGreaterThan(0);
    for (const entry of SEARCH_INDEX.filter((item) => item.kind === 'owasp')) {
      expect(entry.titleEn).toBeTruthy();
      expect(entry.detailEn).toBeTruthy();
      expect(entry.titleEn).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
      expect(entry.detailEn).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
    }
  });

  it('事故の教訓タグを検索できる', () => {
    const results = practiceSearch('委託先管理', 'tag');
    expect(results.some((entry) => entry.kind === 'tag' && entry.href === '/cases/lessons#vendor-management')).toBe(
      true,
    );
    const english = practiceSearch('vendor management', 'tag');
    expect(english.some((entry) => entry.kind === 'tag' && entry.href === '/cases/lessons#vendor-management')).toBe(
      true,
    );
  });
});
