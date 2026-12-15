import { describe, expect, it } from 'vitest';
import {
  CASE_STUDIES,
  INCIDENT_KIND_LABELS,
  LESSON_RELATION_LABELS,
  REAL_INCIDENTS,
  filterIncidents,
  incidentById,
  incidentsForLesson,
  lessonsForIncident,
  type RealIncident,
} from './cases';
import { LESSONS } from './lessons';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

function localizedFields(incident: RealIncident): string[] {
  return [
    incident.affected.ja,
    incident.affected.en,
    incident.confirmed.ja,
    incident.confirmed.en,
    incident.unknown.ja,
    incident.unknown.en,
    incident.cause.ja,
    incident.cause.en,
    incident.response.ja,
    incident.response.en,
    incident.takeaway.ja,
    incident.takeaway.en,
  ];
}

describe('real incident data', () => {
  it('has at least five real incidents with unique ids', () => {
    expect(REAL_INCIDENTS.length).toBeGreaterThanOrEqual(5);
    const ids = REAL_INCIDENTS.map((incident) => incident.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const incident of REAL_INCIDENTS) {
      expect(incidentById(incident.id)).toBe(incident);
    }
  });

  it('keeps real incidents separate from generalised scenarios', () => {
    const scenarioIds = new Set(CASE_STUDIES.map((entry) => entry.id));
    for (const incident of REAL_INCIDENTS) {
      expect(scenarioIds.has(incident.id)).toBe(false);
    }
  });

  it('records required dates in order', () => {
    for (const incident of REAL_INCIDENTS) {
      expect(incident.disclosedOn).toMatch(ISO_DATE);
      expect(incident.lastChecked).toMatch(ISO_DATE);
      expect(incident.lastChecked >= incident.disclosedOn).toBe(true);
      if (incident.occurredOn) expect(incident.occurredOn).toMatch(ISO_DATE);
      if (incident.detectedOn) expect(incident.detectedOn).toMatch(ISO_DATE);
      if (incident.occurredOn && incident.detectedOn) {
        expect(incident.occurredOn <= incident.detectedOn).toBe(true);
      }
      if (incident.detectedOn) {
        expect(incident.detectedOn <= incident.disclosedOn).toBe(true);
      }
    }
  });

  it('cites at least one primary https source per incident', () => {
    for (const incident of REAL_INCIDENTS) {
      expect(incident.sources.length).toBeGreaterThan(0);
      for (const source of incident.sources) {
        expect(source.url.startsWith('https://')).toBe(true);
        expect(source.publisher.length).toBeGreaterThan(0);
        expect(source.title.length).toBeGreaterThan(0);
        expect(source.date).toMatch(ISO_DATE);
      }
      expect(incident.sources.some((source) => source.kind === 'primary')).toBe(true);
    }
  });

  it('fills Japanese and English text, without Japanese in the English fields', () => {
    for (const incident of REAL_INCIDENTS) {
      for (const value of localizedFields(incident)) {
        expect(value.trim().length).toBeGreaterThan(10);
      }
      const english = [
        incident.affected.en,
        incident.confirmed.en,
        incident.unknown.en,
        incident.cause.en,
        incident.response.en,
        incident.takeaway.en,
      ];
      for (const value of english) {
        expect(JAPANESE.test(value)).toBe(false);
      }
    }
  });

  it('links only to lessons that exist', () => {
    const slugs = new Set(LESSONS.map((lesson) => lesson.slug));
    for (const incident of REAL_INCIDENTS) {
      expect(slugs.has(incident.primaryLesson)).toBe(true);
      for (const slug of incident.relatedLessons) {
        expect(slugs.has(slug)).toBe(true);
      }
    }
  });

  it('provides a bilingual reason for every linked lesson and no extra relation keys', () => {
    for (const incident of REAL_INCIDENTS) {
      const linked = Array.from(new Set([incident.primaryLesson, ...incident.relatedLessons]));
      expect(Object.keys(incident.lessonRelations).sort()).toEqual([...linked].sort());
      for (const slug of linked) {
        const relation = incident.lessonRelations[slug];
        expect(relation).toBeDefined();
        expect(['direct', 'learning']).toContain(relation!.type);
        expect(relation!.reason.ja.trim().length).toBeGreaterThan(10);
        expect(relation!.reason.en.trim().length).toBeGreaterThan(10);
        expect(JAPANESE.test(relation!.reason.en)).toBe(false);
        expect(LESSON_RELATION_LABELS[relation!.type].ja.length).toBeGreaterThan(0);
        expect(LESSON_RELATION_LABELS[relation!.type].en.length).toBeGreaterThan(0);
      }
    }
  });

  it('orders incident-to-lesson links with the primary lesson first', () => {
    for (const incident of REAL_INCIDENTS) {
      const links = lessonsForIncident(incident);
      expect(links[0]?.slug).toBe(incident.primaryLesson);
      expect(links[0]?.role).toBe('primary');
      expect(new Set(links.map((link) => link.slug))).toEqual(
        new Set([incident.primaryLesson, ...incident.relatedLessons]),
      );
      for (const link of links) {
        expect(link.relation).toBe(incident.lessonRelations[link.slug]);
      }
    }
  });

  it('reverse-looks up real incidents from every linked lesson', () => {
    for (const incident of REAL_INCIDENTS) {
      for (const slug of [incident.primaryLesson, ...incident.relatedLessons]) {
        const links = incidentsForLesson(slug);
        const found = links.find((link) => link.incident.id === incident.id);
        expect(found).toBeDefined();
        expect(found?.role).toBe(incident.primaryLesson === slug ? 'primary' : 'related');
        expect(found?.relation).toBe(incident.lessonRelations[slug]);
      }
    }
    expect(incidentsForLesson('xss')).toEqual([]);
  });

  it('has a bilingual label for every incident kind', () => {
    for (const incident of REAL_INCIDENTS) {
      const label = INCIDENT_KIND_LABELS[incident.kind];
      expect(label.ja.length).toBeGreaterThan(0);
      expect(label.en.length).toBeGreaterThan(0);
    }
  });

  it('orders the timeline by date', () => {
    for (const incident of REAL_INCIDENTS) {
      expect(incident.timeline.length).toBeGreaterThan(0);
      const dates = incident.timeline.map((entry) => entry.date);
      for (const date of dates) expect(date).toMatch(ISO_DATE);
      expect([...dates].sort()).toEqual(dates);
    }
  });
});

describe('filterIncidents', () => {
  it('filters by category', () => {
    const result = filterIncidents(REAL_INCIDENTS, '', 'supply-chain');
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((incident) => incident.kind === 'supply-chain')).toBe(true);
  });

  it('searches organization names in both languages', () => {
    expect(filterIncidents(REAL_INCIDENTS, '1Password', 'all').map((incident) => incident.id)).toContain(
      '1password-github',
    );
    expect(filterIncidents(REAL_INCIDENTS, '楽天証券', 'all').map((incident) => incident.id)).toContain(
      'rakuten-sec-test-env',
    );
  });

  it('returns nothing for an unmatched query', () => {
    expect(filterIncidents(REAL_INCIDENTS, 'no-such-incident-xyz', 'all')).toEqual([]);
  });
});
