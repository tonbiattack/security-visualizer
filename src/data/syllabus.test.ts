import { describe, expect, it } from 'vitest';
import {
  SYLLABUS_AM2_SOURCE,
  SYLLABUS_AM2_VERSION,
  SYLLABUS_CHECKED,
  SYLLABUS_EXAM_GUIDE_SOURCE,
  SYLLABUS_EXAM_GUIDE_VERSION,
  SYLLABUS_INDEX_SOURCE,
  SYLLABUS_ITEMS,
  SYLLABUS_MAJORS,
  SYLLABUS_SOURCE,
  SYLLABUS_STATUS_LABEL,
  SYLLABUS_VERSION,
  syllabusCoverage,
  syllabusItemById,
  syllabusItemsForLesson,
  syllabusLessonSlugs,
} from './syllabus';
import { LESSONS } from './lessons';

const LESSON_SLUGS = new Set(LESSONS.map((lesson) => lesson.slug));

describe('syllabus data', () => {
  it('has four majors and thirty sub-items with unique ids', () => {
    expect(SYLLABUS_MAJORS).toHaveLength(4);
    expect(SYLLABUS_ITEMS).toHaveLength(30);
    expect(new Set(SYLLABUS_ITEMS.map((item) => item.id)).size).toBe(30);
    expect(SYLLABUS_MAJORS.map((major) => major.id)).toEqual([1, 2, 3, 4]);
    for (const major of SYLLABUS_MAJORS) {
      expect(major.items.length).toBeGreaterThan(0);
      for (const item of major.items) expect(item.major).toBe(major.id);
    }
  });

  it('records the official version, check date and primary sources', () => {
    expect(SYLLABUS_VERSION).toBe('Ver.2.1');
    expect(SYLLABUS_CHECKED).toBe('2026-12-16');
    expect(SYLLABUS_EXAM_GUIDE_VERSION).toBe('Ver.5.6');
    expect(SYLLABUS_AM2_VERSION).toBe('Ver.4.0');
    for (const url of [
      SYLLABUS_SOURCE,
      SYLLABUS_INDEX_SOURCE,
      SYLLABUS_EXAM_GUIDE_SOURCE,
      SYLLABUS_AM2_SOURCE,
    ]) {
      expect(url).toMatch(/^https:\/\/www\.ipa\.go\.jp\//);
    }
  });

  it('links only to existing lessons and keeps status consistent', () => {
    for (const item of SYLLABUS_ITEMS) {
      for (const slug of item.lessons) expect(LESSON_SLUGS.has(slug), `${item.id}: ${slug}`).toBe(true);
      if (item.status === 'none') expect(item.lessons).toHaveLength(0);
      else expect(item.lessons.length).toBeGreaterThan(0);
      expect(item.title.ja.length).toBeGreaterThan(0);
      expect(item.title.en.length).toBeGreaterThan(0);
      expect(item.summary.ja.length).toBeGreaterThan(0);
      expect(item.summary.en.length).toBeGreaterThan(0);
      expect(item.note.ja.length).toBeGreaterThan(0);
      expect(item.note.en.length).toBeGreaterThan(0);
    }
  });

  it('keeps English text free of Japanese characters', () => {
    const kana = /[\u3040-\u30ff\u4e00-\u9fff]/;
    for (const item of SYLLABUS_ITEMS) {
      expect(item.title.en, item.id).not.toMatch(kana);
      expect(item.summary.en, item.id).not.toMatch(kana);
      expect(item.note.en, item.id).not.toMatch(kana);
    }
    for (const major of SYLLABUS_MAJORS) expect(major.title.en).not.toMatch(kana);
    for (const label of Object.values(SYLLABUS_STATUS_LABEL)) expect(label.en).not.toMatch(kana);
  });

  it('computes coverage and reverse lookups', () => {
    const coverage = syllabusCoverage();
    expect(coverage.total).toBe(30);
    expect(coverage.direct + coverage.partial + coverage.none).toBe(30);
    expect(coverage.direct).toBeGreaterThan(0);
    expect(coverage.none).toBeGreaterThan(0);
    expect(syllabusItemById('2-5')?.title.ja).toContain('セキュアプログラミング');
    expect(syllabusItemById('missing')).toBeUndefined();
    expect(syllabusItemsForLesson('xss').map((item) => item.id)).toContain('2-5');
    expect(syllabusLessonSlugs().every((slug) => LESSON_SLUGS.has(slug))).toBe(true);
  });
});
