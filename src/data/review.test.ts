import { describe, expect, it } from 'vitest';
import { LESSONS } from './lessons';
import {
  LAST_REVIEWED,
  REVIEW_CYCLE_MONTHS,
  VOLATILE_LESSONS,
  addMonths,
  formatDate,
  isReviewDue,
  nextReviewDate,
} from './review';

describe('review metadata', () => {
  it('確認日は YYYY-MM-DD で、次回見直しは 6 か月後', () => {
    expect(LAST_REVIEWED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(nextReviewDate('2026-12-09')).toBe('2027-06-09');
    expect(REVIEW_CYCLE_MONTHS).toBe(6);
  });

  it('月末はその月の末日に丸める', () => {
    expect(addMonths('2026-08-31', 1)).toBe('2026-09-30');
    expect(addMonths('2026-12-15', 6)).toBe('2027-06-15');
  });

  it('見直し期限を過ぎたかどうかを判定する', () => {
    expect(isReviewDue('2026-12-09', new Date('2027-06-09T00:00:00Z'))).toBe(false);
    expect(isReviewDue('2026-12-09', new Date('2027-06-10T00:00:00Z'))).toBe(true);
  });

  it('日付を和文で表示する', () => {
    expect(formatDate('2026-12-09')).toBe('2026年12月9日');
  });

  it('全教材に出典が 2 件以上あり、URL は https', () => {
    for (const lesson of LESSONS) {
      expect(lesson.references.length, lesson.slug).toBeGreaterThanOrEqual(2);
      for (const reference of lesson.references) {
        expect(reference.url, `${lesson.slug}: ${reference.title}`).toMatch(/^https:\/\//);
      }
    }
  });

  it('陳腐化しやすい教材として登録した slug は実在する', () => {
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    for (const slug of Object.keys(VOLATILE_LESSONS)) {
      expect(slugs.has(slug), slug).toBe(true);
    }
  });

  it('陳腐化しやすい教材には理由が書かれている', () => {
    for (const reason of Object.values(VOLATILE_LESSONS)) {
      expect(reason.length).toBeGreaterThan(10);
    }
  });
});
