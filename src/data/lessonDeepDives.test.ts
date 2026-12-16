import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { LESSON_DEEP_DIVES } from '../data/lessonDeepDives';
import { GLOSSARY } from '../data/practice/glossary';

const lessonSlugs = new Set(LESSONS.map((lesson) => lesson.slug));
const glossaryTerms = new Set(GLOSSARY.map((entry) => entry.term));

describe('lessonDeepDives (#104)', () => {
  it('代表的な 10 教材に段階別の深掘りを持つ', () => {
    expect(Object.keys(LESSON_DEEP_DIVES)).toHaveLength(10);
    for (const slug of [
      'sql-injection',
      'session-idor',
      'http-tls',
      'same-origin-cors',
      'csp-clickjacking',
      'xss',
      'csrf',
      'oauth-pkce',
      'prompt-injection',
      'ai-agency',
    ]) {
      expect(LESSON_DEEP_DIVES[slug], slug).toBeDefined();
    }
  });

  it('すべての教材 slug が実在する', () => {
    for (const slug of Object.keys(LESSON_DEEP_DIVES)) {
      expect(lessonSlugs.has(slug), slug).toBe(true);
      expect(LESSON_DEEP_DIVES[slug].slug).toBe(slug);
    }
  });

  it('日英の各項目が空でなく、具体的な内容を持つ', () => {
    for (const [slug, dive] of Object.entries(LESSON_DEEP_DIVES)) {
      expect(dive.prerequisites.ja.trim().length, slug).toBeGreaterThan(10);
      expect(dive.prerequisites.en.trim().length, slug).toBeGreaterThan(10);
      expect(dive.intro.length, slug).toBeGreaterThan(0);
      expect(dive.technical.length, slug).toBeGreaterThan(0);
      expect(dive.practice.length, slug).toBeGreaterThan(0);
      expect(dive.whyControlsWork.length, slug).toBeGreaterThan(0);
      expect(dive.whenControlsFail.length, slug).toBeGreaterThan(0);
      expect(dive.exceptions.length, slug).toBeGreaterThan(0);
      expect(dive.misconceptions.length, slug).toBeGreaterThan(0);
      expect(dive.examples.length, slug).toBeGreaterThan(0);
      expect(dive.residualRisks.length, slug).toBeGreaterThan(0);
      for (const group of [
        dive.intro,
        dive.technical,
        dive.practice,
        dive.whyControlsWork,
        dive.whenControlsFail,
        dive.exceptions,
        dive.examples,
        dive.residualRisks,
      ]) {
        for (const item of group) {
          expect(item.ja.trim().length, slug).toBeGreaterThan(10);
          expect(item.en.trim().length, slug).toBeGreaterThan(10);
        }
      }
      for (const item of dive.misconceptions) {
        expect(item.myth.ja.trim().length, slug).toBeGreaterThan(5);
        expect(item.myth.en.trim().length, slug).toBeGreaterThan(5);
        expect(item.reality.ja.trim().length, slug).toBeGreaterThan(5);
        expect(item.reality.en.trim().length, slug).toBeGreaterThan(5);
      }
    }
  });

  it('参照する用語が用語集に存在し、次に読む教材が実在する', () => {
    for (const [slug, dive] of Object.entries(LESSON_DEEP_DIVES)) {
      for (const term of dive.terms) {
        expect(glossaryTerms.has(term), `${slug}: ${term}`).toBe(true);
      }
      for (const next of dive.nextLessons) {
        expect(lessonSlugs.has(next), `${slug} -> ${next}`).toBe(true);
      }
    }
  });

  it('一次資料は https・版・確認日を持ち、確認日が空でない', () => {
    for (const [slug, dive] of Object.entries(LESSON_DEEP_DIVES)) {
      expect(dive.sources.length, slug).toBeGreaterThan(0);
      expect(dive.checkedOn, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const source of dive.sources) {
        expect(source.url.startsWith('https://'), `${slug}: ${source.url}`).toBe(true);
        expect(source.publisher.trim().length, slug).toBeGreaterThan(0);
        expect(source.version.ja.trim().length, slug).toBeGreaterThan(0);
        expect(source.version.en.trim().length, slug).toBeGreaterThan(0);
        expect(source.checkedOn, slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });
});

describe('glossary lesson slugs', () => {
  it('用語集が指す教材 slug がすべて実在する', () => {
    for (const term of GLOSSARY) {
      expect(lessonSlugs.has(term.lessonSlug), `${term.term} -> ${term.lessonSlug}`).toBe(true);
    }
  });
});
