import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LESSONS } from './lessons';

describe('教材レジストリ', () => {
  it('13 本の教材が登録されている', () => {
    expect(LESSONS).toHaveLength(13);
  });

  it('slug が重複しない', () => {
    const slugs = LESSONS.map((lesson) => lesson.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(LESSONS.map((lesson) => [lesson.slug, lesson] as const))(
    '%s は必須セクションをすべて持つ',
    (_slug, lesson) => {
      expect(lesson.title.length).toBeGreaterThan(0);
      expect(lesson.summary.length).toBeGreaterThan(20);
      expect(lesson.tags.length).toBeGreaterThan(0);
      expect(lesson.overview.length).toBeGreaterThanOrEqual(2);
      expect(lesson.conditions.length).toBeGreaterThanOrEqual(1);
      expect(lesson.impact.length).toBeGreaterThanOrEqual(1);
      expect(lesson.mechanism.steps.length).toBeGreaterThanOrEqual(2);
      expect(lesson.badCode.code.length).toBeGreaterThan(20);
      expect(lesson.goodCode.code.length).toBeGreaterThan(20);
      expect(lesson.limits.length).toBeGreaterThanOrEqual(1);
      expect(lesson.references.length).toBeGreaterThanOrEqual(1);
      expect(lesson.minutes).toBeGreaterThan(0);
      expect(lesson.issue).toBeGreaterThanOrEqual(1);
      expect(lesson.issue).toBeLessThanOrEqual(8);
      expect(typeof lesson.demo.Component).toBe('function');
    },
  );

  it.each(LESSONS.map((lesson) => [lesson.slug, lesson] as const))(
    '%s の参考資料は https の URL を持つ',
    (_slug, lesson) => {
      for (const reference of lesson.references) {
        expect(reference.url).toMatch(/^https:\/\//);
        expect(reference.title.length).toBeGreaterThan(0);
      }
    },
  );

  it('related は実在する slug だけを指す', () => {
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    for (const lesson of LESSONS) {
      for (const related of lesson.related ?? []) {
        expect(slugs.has(related)).toBe(true);
      }
    }
  });

  it('教材の issue 番号は #2〜#7 のいずれかで、すべての番号に教材がある', () => {
    for (const lesson of LESSONS) {
      expect(lesson.issue).toBeGreaterThanOrEqual(2);
      expect(lesson.issue).toBeLessThanOrEqual(7);
    }
    for (let issue = 2; issue <= 7; issue += 1) {
      expect(LESSONS.some((lesson) => lesson.issue === issue)).toBe(true);
    }
  });

  it('デモは静的レンダリングできる（マウント時に例外を投げない）', () => {
    for (const lesson of LESSONS) {
      const html = renderToStaticMarkup(<lesson.demo.Component />);
      expect(html.length).toBeGreaterThan(100);
    }
  });
});
