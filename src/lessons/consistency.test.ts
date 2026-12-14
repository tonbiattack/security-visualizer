import { describe, expect, it } from 'vitest';
import { LESSONS, getLessonEn } from '../data/lessons';

const UK_SPELLING =
  /\b(?:organis(?:e|ed|es|ing|ation|ations)|behaviour(?:s)?|defence(?:s)?|sanitis(?:e|ed|es|ing)|authoris(?:e|ed|es|ing|ation)|labell(?:ed|ing)|cancell(?:ed|ing)|analys(?:e|ed|es|ing)|normalis(?:e|ed)|summaris(?:e|ed)|minimis(?:e|ed)|optimis(?:e|ed)|prioritis(?:e|ed)|serialis(?:e|ed)|customis(?:e|ed))\b/i;

describe('lesson content consistency', () => {
  it('has an English version for every lesson, with the same slug', () => {
    for (const lesson of LESSONS) {
      const en = getLessonEn(lesson.slug);
      expect(en, lesson.slug).toBeDefined();
      expect(en?.slug).toBe(lesson.slug);
      expect(en?.title.trim().length).toBeGreaterThan(0);
      expect(en?.summary.trim().length).toBeGreaterThan(0);
      expect(en?.title).not.toBe(lesson.title);
    }
  });

  it('keeps the structure equal between languages', () => {
    for (const lesson of LESSONS) {
      const en = getLessonEn(lesson.slug);
      if (!en) continue;
      expect(en.category).toBe(lesson.category);
      expect(en.minutes).toBe(lesson.minutes);
      expect(en.overview.length).toBe(lesson.overview.length);
      expect(en.conditions.length).toBe(lesson.conditions.length);
      expect(en.impact.length).toBe(lesson.impact.length);
      expect(en.limits.length).toBe(lesson.limits.length);
      expect(en.mechanism.steps.length).toBe(lesson.mechanism.steps.length);
      expect(en.references.length).toBe(lesson.references.length);
    }
  });

  it('fills every English text block', () => {
    for (const lesson of LESSONS) {
      const en = getLessonEn(lesson.slug);
      if (!en) continue;
      const texts = [
        en.title,
        en.summary,
        en.mechanism.caption,
        en.demo.title,
        en.demo.intro,
        en.badCode.title,
        en.badCode.note ?? '',
        en.goodCode.title,
        en.goodCode.note ?? '',
        ...en.overview,
        ...en.conditions,
        ...en.impact,
        ...en.limits,
        ...en.mechanism.steps.flatMap((step) => [step.label, step.detail]),
      ];
      for (const text of texts) {
        expect(text.trim().length, lesson.slug).toBeGreaterThan(0);
      }
    }
  });

  it('does not use British spellings in English content', () => {
    for (const lesson of LESSONS) {
      const en = getLessonEn(lesson.slug);
      if (!en) continue;
      const english = JSON.stringify(en);
      expect(UK_SPELLING.test(english), lesson.slug).toBe(false);
    }
  });
});
