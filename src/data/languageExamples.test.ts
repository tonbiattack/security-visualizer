import { describe, expect, it } from 'vitest';
import { getLesson } from './lessons';
import {
  EXAMPLE_STATUS_LABELS,
  LANGUAGE_EXAMPLES_CHECKED,
  LANGUAGE_LABELS,
  LANGUAGE_ORDER,
  LANGUAGE_THEMES,
  getLanguageExample,
  getLanguageTheme,
  type LanguageId,
} from './languageExamples';

const localizedNonEmpty = (value: { ja: string; en: string }) => value.ja.trim() !== '' && value.en.trim() !== '';

describe('languageExamples', () => {
  it('has unique theme ids and five examples per theme', () => {
    expect(LANGUAGE_THEMES.length).toBe(5);
    expect(new Set(LANGUAGE_THEMES.map((theme) => theme.id)).size).toBe(LANGUAGE_THEMES.length);
    for (const theme of LANGUAGE_THEMES) {
      expect(new Set(theme.examples.map((example) => example.language))).toEqual(new Set(LANGUAGE_ORDER));
      expect(theme.examples.length).toBe(LANGUAGE_ORDER.length);
    }
  });

  it('provides localized metadata, valid statuses and official https references', () => {
    for (const theme of LANGUAGE_THEMES) {
      expect(localizedNonEmpty(theme.title)).toBe(true);
      expect(localizedNonEmpty(theme.summary)).toBe(true);
      expect(localizedNonEmpty(theme.risk)).toBe(true);
      expect(localizedNonEmpty(theme.principle)).toBe(true);
      expect(theme.checkedOn).toBe(LANGUAGE_EXAMPLES_CHECKED);
      expect(theme.relatedLessons.length).toBeGreaterThan(0);
      for (const slug of theme.relatedLessons) expect(getLesson(slug), slug).toBeDefined();
      expect(theme.relatedLessons).toEqual([...new Set(theme.relatedLessons)]);

      for (const example of theme.examples) {
        expect(example.code.trim()).not.toBe('');
        expect(LANGUAGE_LABELS[example.language]).toBeTruthy();
        expect(EXAMPLE_STATUS_LABELS[example.status]).toBeDefined();
        expect(localizedNonEmpty(example.stack)).toBe(true);
        expect(localizedNonEmpty(example.statusNote)).toBe(true);
        expect(example.points.length).toBeGreaterThan(0);
        expect(example.pitfalls.length).toBeGreaterThan(0);
        for (const point of example.points) expect(localizedNonEmpty(point)).toBe(true);
        for (const pitfall of example.pitfalls) expect(localizedNonEmpty(pitfall)).toBe(true);
        expect(example.references.length).toBeGreaterThan(0);
        for (const reference of example.references) {
          expect(reference.url).toMatch(/^https:\/\//);
          expect(reference.title.trim()).not.toBe('');
        }
      }
    }
  });

  it('distinguishes verified examples from excerpts and resolves themes', () => {
    const verified = LANGUAGE_THEMES.flatMap((theme) => theme.examples).filter((example) => example.status === 'tested');
    expect(verified.map((example) => example.language).sort()).toEqual(['python', 'python', 'python']);
    expect(getLanguageTheme('missing')).toBeUndefined();
    const theme = getLanguageTheme('sql-injection');
    expect(theme).toBeDefined();
    expect(getLanguageExample(theme!, 'go').language).toBe('go');
    expect(getLanguageExample(theme!, 'python').language).toBe('python');
    const languages: LanguageId[] = ['go', 'java', 'typescript', 'python'];
    expect(languages).toEqual(LANGUAGE_ORDER);
  });
});
