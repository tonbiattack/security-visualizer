import { describe, expect, it } from 'vitest';
import { BEGINNER_GUIDE } from './beginner';
import { DIFFICULTY_ORDER, LESSON_LEVELS, lessonDifficulty } from './lessonLevels';
import { LESSONS } from './lessons';

describe('教材の難易度', () => {
  it('全教材に難易度がある', () => {
    for (const lesson of LESSONS) {
      expect(DIFFICULTY_ORDER).toContain(lessonDifficulty(lesson));
      expect(LESSON_LEVELS[lesson.slug] ?? lesson.difficulty).toBeTruthy();
    }
    expect(Object.keys(LESSON_LEVELS).sort()).toEqual(LESSONS.map((lesson) => lesson.slug).sort());
  });

  it('教材側の指定は対応表より優先される', () => {
    const lesson = { ...LESSONS[0], difficulty: 'advanced' as const };
    expect(lessonDifficulty(lesson)).toBe('advanced');
  });
});

describe('入門ガイド', () => {
  const intros = LESSONS.filter((lesson) => lessonDifficulty(lesson) === 'intro');

  it('対象は入門教材だけ', () => {
    for (const slug of Object.keys(BEGINNER_GUIDE)) {
      const lesson = LESSONS.find((item) => item.slug === slug);
      expect(lesson).toBeDefined();
      expect(lessonDifficulty(lesson!)).toBe('intro');
    }
    expect(intros.length).toBeGreaterThanOrEqual(6);
  });

  it('ひとこと・用語・デモ前後の案内が日英そろっている', () => {
    for (const [slug, entry] of Object.entries(BEGINNER_GUIDE)) {
      for (const lang of ['ja', 'en'] as const) {
        expect(entry.oneLiner[lang].length, `${slug} oneLiner ${lang}`).toBeGreaterThan(10);
        expect(entry.demo.before[lang].length, `${slug} before ${lang}`).toBeGreaterThan(5);
        expect(entry.demo.after[lang].length, `${slug} after ${lang}`).toBeGreaterThan(5);
      }
      expect(entry.terms.length, `${slug} terms`).toBeGreaterThanOrEqual(2);
      for (const term of entry.terms) {
        for (const lang of ['ja', 'en'] as const) {
          expect(term.term[lang].trim().length, `${slug} term ${lang}`).toBeGreaterThan(0);
          expect(term.note[lang].length, `${slug} note ${lang}`).toBeGreaterThan(8);
        }
      }
    }
  });

  it('英語側に日本語が残っていない', () => {
    const japanese = /[\u3040-\u30ff\u3400-\u9faf]/;
    for (const [slug, entry] of Object.entries(BEGINNER_GUIDE)) {
      expect(entry.oneLiner.en, `${slug} oneLiner`).not.toMatch(japanese);
      expect(entry.demo.before.en, `${slug} before`).not.toMatch(japanese);
      expect(entry.demo.after.en, `${slug} after`).not.toMatch(japanese);
      for (const term of entry.terms) {
        expect(term.term.en, `${slug} term`).not.toMatch(japanese);
        expect(term.note.en, `${slug} note`).not.toMatch(japanese);
      }
    }
  });
});
