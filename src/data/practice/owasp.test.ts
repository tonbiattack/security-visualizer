import { describe, expect, it } from 'vitest';
import { OWASP_CATEGORIES, OWASP_CHECKED, OWASP_VERSION, owaspOf } from './owasp';
import { TAXONOMY } from './taxonomy';
import { LESSONS } from '../lessons';

describe('OWASP 対応表', () => {
  it('2025 年版の 10 カテゴリを持つ', () => {
    expect(OWASP_VERSION).toBe('OWASP Top 10:2025');
    expect(OWASP_CATEGORIES).toHaveLength(10);
    expect(OWASP_CATEGORIES[0].id).toBe('A01');
    expect(OWASP_CATEGORIES[9].id).toBe('A10');
  });

  it('確認日と公式 URL を持つ', () => {
    expect(OWASP_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const category of OWASP_CATEGORIES) {
      expect(category.officialUrl.startsWith('https://top10.owasp.org/')).toBe(true);
      expect(category.gaps.length).toBeGreaterThan(0);
    }
  });

  it('各カテゴリの対応教材が実在し、根拠の種別を持つ', () => {
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    for (const category of OWASP_CATEGORIES) {
      for (const mapping of category.mappings) {
        expect(slugs.has(mapping.lessonSlug)).toBe(true);
        expect(['direct', 'partial']).toContain(mapping.level);
      }
    }
  });

  it('全教材がいずれかのカテゴリに対応する', () => {
    for (const lesson of LESSONS) {
      expect(owaspOf(lesson.slug).length).toBeGreaterThan(0);
    }
  });

  it('教材分類のカテゴリはすべて 2025 の ID', () => {
    const ids = new Set(OWASP_CATEGORIES.map((category) => category.id));
    for (const item of TAXONOMY) {
      expect(item.cwes.every((cwe) => /^CWE-\d+$/.test(cwe))).toBe(true);
      for (const mapping of item.owasp) expect(ids.has(mapping.category)).toBe(true);
    }
  });
});
