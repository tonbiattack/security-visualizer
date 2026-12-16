import { describe, expect, it } from 'vitest';
import { CVES } from '../data/cves';
import { REAL_INCIDENTS } from '../data/cases';
import {
  CORRECTION_LOG,
  FOLLOWUP_DAYS,
  STALE_DAYS,
  daysSince,
  editorialQueue,
  followupCases,
  isStale,
  sourceOpsSummary,
  staleCases,
  staleCves,
} from './sourceOps';

const NOW = new Date('2026-12-16T00:00:00Z');

describe('sourceOps', () => {
  it('computes days since a date in UTC day units', () => {
    expect(daysSince('2026-12-14', NOW)).toBe(2);
    expect(daysSince('2026-12-16', NOW)).toBe(0);
    expect(daysSince('not-a-date', NOW)).toBe(0);
  });

  it('marks items stale after the threshold', () => {
    expect(isStale('2026-12-14', NOW)).toBe(false);
    expect(isStale('2026-09-01', NOW)).toBe(true);
    expect(isStale('2026-12-14', new Date('2027-03-14T00:00:00Z'))).toBe(true);
    expect(STALE_DAYS).toBe(90);
    expect(FOLLOWUP_DAYS).toBe(30);
  });

  it('lists stale and follow-up items from the published data', () => {
    expect(staleCases(NOW)).toHaveLength(0);
    expect(staleCves(NOW)).toHaveLength(0);
    expect(followupCases(NOW)).toHaveLength(0);
    expect(editorialQueue(NOW)).toHaveLength(0);

    const later = new Date('2027-06-01T00:00:00Z');
    expect(staleCases(later)).toHaveLength(REAL_INCIDENTS.length);
    expect(staleCves(later)).toHaveLength(CVES.length);
    expect(followupCases(later)).toHaveLength(REAL_INCIDENTS.length);
    expect(editorialQueue(later)).toHaveLength(REAL_INCIDENTS.length + CVES.length);
    expect(editorialQueue(later).every((item) => item.href.startsWith('/#/'))).toBe(true);
  });

  it('summarises the current state', () => {
    const summary = sourceOpsSummary(NOW);
    expect(summary.cases).toBe(REAL_INCIDENTS.length);
    expect(summary.cves).toBe(CVES.length);
    expect(summary.staleCases).toBe(0);
    expect(summary.staleCves).toBe(0);
    expect(summary.followupCases).toBe(0);
    expect(summary.editorialQueue).toBe(0);
    expect(summary.latestChecked).toBe('2026-12-16');
  });

  it('keeps the correction log bilingual', () => {
    expect(CORRECTION_LOG.length).toBeGreaterThanOrEqual(3);
    for (const entry of CORRECTION_LOG) {
      expect(entry.title.ja.length).toBeGreaterThan(0);
      expect(entry.title.en.length).toBeGreaterThan(0);
      expect(entry.summary.ja.length).toBeGreaterThan(0);
      expect(entry.summary.en.length).toBeGreaterThan(0);
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
