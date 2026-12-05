import { describe, expect, it } from 'vitest';
import { FINDINGS } from './findings';
import { LESSONS } from './lessons';
import { RISK_TOPICS } from './riskTopics';

const RISK_TOPIC_IDS = new Set(RISK_TOPICS.map((topic) => topic.id));

const LESSON_SLUGS = new Set(LESSONS.map((lesson) => lesson.slug));

describe('FINDINGS', () => {
  it('ID が重複しない', () => {
    const ids = FINDINGS.map((finding) => finding.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('すべての指摘が実在する教材を指す', () => {
    for (const finding of FINDINGS) {
      expect(LESSON_SLUGS.has(finding.lessonSlug), finding.id).toBe(true);
    }
  });

  it('リスク判定の導線は実在するテーマを指す', () => {
    const linked = FINDINGS.filter((finding) => finding.riskTopic);
    expect(linked.length).toBeGreaterThan(10);
    for (const finding of linked) {
      expect(RISK_TOPIC_IDS.has(finding.riskTopic!), finding.id).toBe(true);
    }
  });

  it('CWE は CWE-数字 の形式で、名称を持つ', () => {
    for (const finding of FINDINGS) {
      for (const item of finding.cwes) {
        expect(item.id, finding.id).toMatch(/^CWE-\d+$/);
        expect(item.name.length, finding.id).toBeGreaterThan(3);
      }
    }
  });

  it('日本語名・英語名・別名・関連語を持つ', () => {
    for (const finding of FINDINGS) {
      expect(finding.title.length, finding.id).toBeGreaterThan(3);
      expect(finding.english.length, finding.id).toBeGreaterThan(3);
      expect(finding.aliases.length, finding.id).toBeGreaterThan(0);
      expect(finding.keywords.length, finding.id).toBeGreaterThan(0);
      expect(finding.summary.length, finding.id).toBeGreaterThan(20);
    }
  });

  it('参考資料は https の URL を持つ', () => {
    for (const finding of FINDINGS) {
      expect(finding.references.length, finding.id).toBeGreaterThan(0);
      for (const reference of finding.references) {
        expect(reference.url, finding.id).toMatch(/^https:\/\//);
        expect(reference.title.length, finding.id).toBeGreaterThan(3);
      }
    }
  });
});

