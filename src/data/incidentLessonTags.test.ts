import { describe, expect, it } from 'vitest';
import { LESSONS } from './lessons';
import { FINDINGS } from './findings';
import { reviewDesign, type DesignProfile } from '../lib/review';
import { OWASP_MAP } from './practice/owasp';
import type { OwaspId } from '../lib/practice';
import { QUIZ_QUESTIONS } from './quiz';
import { CASE_QUIZ } from './caseQuiz';
import { REAL_INCIDENTS } from './cases';
import {
  INCIDENT_LESSON_TAGS,
  INCIDENT_LESSON_TAG_LINKS,
  LESSON_TAG_BASIS_LABELS,
  tagById,
  tagsForIncident,
} from './incidentLessonTags';

const ALL_ITEMS_PROFILE: DesignProfile = {
  exposure: 'intranet',
  auth: 'none',
  personalData: 'yes',
  externalCalls: 'yes',
  adminPath: 'yes',
  network: 'flat',
  waf: 'yes',
  dbPrivilege: 'shared',
  tls: 'no',
};

const lessonSlugs = new Set(LESSONS.map((lesson) => lesson.slug));
const reviewIds = new Set(reviewDesign(ALL_ITEMS_PROFILE, 'ja').items.map((item) => item.id));
const quizIds = new Set([...QUIZ_QUESTIONS.map((q) => q.id), ...CASE_QUIZ.map((q) => q.id)]);
const cweIds = new Set(FINDINGS.flatMap((finding) => finding.cwes.map((cwe) => cwe.id)));

describe('incidentLessonTags', () => {
  it('タグ ID が一意で、日英のラベルと説明を持つ', () => {
    const ids = INCIDENT_LESSON_TAGS.map((tag) => tag.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const tag of INCIDENT_LESSON_TAGS) {
      expect(tag.label.ja.trim().length).toBeGreaterThan(0);
      expect(tag.label.en.trim().length).toBeGreaterThan(0);
      expect(tag.summary.ja.trim().length).toBeGreaterThan(0);
      expect(tag.summary.en.trim().length).toBeGreaterThan(0);
      expect(tag.label.en).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
      expect(tag.summary.en).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
    }
  });

  it('タグの参照先（教材・レビュー項目・クイズ・OWASP・CWE）が実在する', () => {
    for (const tag of INCIDENT_LESSON_TAGS) {
      expect(tag.lessons.length).toBeGreaterThan(0);
      for (const slug of tag.lessons) expect(lessonSlugs.has(slug), `${tag.id}: ${slug}`).toBe(true);
      for (const id of tag.reviewItems) expect(reviewIds.has(id), `${tag.id}: ${id}`).toBe(true);
      for (const id of tag.quizIds) expect(quizIds.has(id), `${tag.id}: ${id}`).toBe(true);
      for (const id of tag.owasp) expect(OWASP_MAP.has(id as OwaspId), `${tag.id}: ${id}`).toBe(true);
      for (const cwe of tag.cwes) expect(cweIds.has(cwe), `${tag.id}: ${cwe}`).toBe(true);
    }
  });

  it('全事故にタグが付き、参照先タグと根拠が妥当', () => {
    for (const incident of REAL_INCIDENTS) {
      const links = tagsForIncident(incident.id);
      expect(links.length, incident.id).toBeGreaterThan(0);
      for (const link of links) {
        expect(tagById(link.tagId), `${incident.id}: ${link.tagId}`).toBeDefined();
        expect(['published', 'learning']).toContain(link.basis);
        expect(link.reason.ja.trim().length).toBeGreaterThan(0);
        expect(link.reason.en.trim().length).toBeGreaterThan(0);
        expect(link.reason.en).not.toMatch(/[ぁ-んァ-ヶ一-龠]/);
      }
    }
  });

  it('全タグに少なくとも1件の事故が関連付く', () => {
    for (const tag of INCIDENT_LESSON_TAGS) {
      const count = REAL_INCIDENTS.filter((incident) =>
        tagsForIncident(incident.id).some((link) => link.tagId === tag.id),
      ).length;
      expect(count, tag.id).toBeGreaterThan(0);
    }
  });

  it('根拠ラベルが日英で揃っている', () => {
    expect(LESSON_TAG_BASIS_LABELS.published.ja).toBeTruthy();
    expect(LESSON_TAG_BASIS_LABELS.published.en).toBeTruthy();
    expect(LESSON_TAG_BASIS_LABELS.learning.ja).toBeTruthy();
    expect(LESSON_TAG_BASIS_LABELS.learning.en).toBeTruthy();
    expect(Object.keys(INCIDENT_LESSON_TAG_LINKS).sort()).toEqual(
      REAL_INCIDENTS.map((incident) => incident.id).sort(),
    );
  });
});
