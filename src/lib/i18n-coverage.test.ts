import { describe, expect, it } from 'vitest';
import { LESSONS, getLessonEn } from '../data/lessons';
import { LESSON_EN, lessonEn } from '../data/lessonsI18n';
import { HOME_TEXT, LESSON_TEXT, SHELL_TEXT } from './i18n';

/** オブジェクトのキー構成が同じかを再帰的に比べる。 */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((key) => [key, shape((value as Record<string, unknown>)[key])]),
    );
  }
  return typeof value;
}

describe('翻訳キーの網羅性', () => {
  it('シェル・ホーム・教材ページの ja/en が同じキー構成を持つ', () => {
    expect(shape(SHELL_TEXT.en)).toEqual(shape(SHELL_TEXT.ja));
    expect(shape(HOME_TEXT.en)).toEqual(shape(HOME_TEXT.ja));
    expect(shape(LESSON_TEXT.en)).toEqual(shape(LESSON_TEXT.ja));
  });

  it('全ての教材に英語のタイトルと要約がある', () => {
    const missing = LESSONS.filter((lesson) => {
      const body = getLessonEn(lesson.slug);
      const meta = lessonEn(lesson.slug);
      return !(body?.title ?? meta?.title) || !(body?.summary ?? meta?.summary);
    }).map((lesson) => lesson.slug);
    expect(missing).toEqual([]);
  });

  it('LESSON_EN に存在しない教材の slug が混ざっていない', () => {
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    expect(Object.keys(LESSON_EN).filter((slug) => !slugs.has(slug))).toEqual([]);
  });
});
