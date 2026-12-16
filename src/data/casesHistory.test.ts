import { describe, expect, it } from 'vitest';
import { REAL_INCIDENTS } from './cases';
import { HISTORY_INCIDENTS } from './casesHistory';

describe('casesHistory（#101）', () => {
  it('歴史的事故は 13 件で、既存の事故と ID が重複しない', () => {
    expect(HISTORY_INCIDENTS).toHaveLength(13);
    const ids = HISTORY_INCIDENTS.map((incident) => incident.id);
    expect(new Set(ids).size).toBe(ids.length);
    const existing = new Set(
      REAL_INCIDENTS.filter((incident) => !ids.includes(incident.id)).map((incident) => incident.id),
    );
    for (const id of ids) expect(existing.has(id)).toBe(false);
  });

  it('各事故に一次資料・確認日・日英の説明がある', () => {
    for (const incident of HISTORY_INCIDENTS) {
      expect(incident.sources.some((source) => source.kind === 'primary'), incident.id).toBe(true);
      expect(incident.lastChecked, incident.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(incident.affected.ja.length, incident.id).toBeGreaterThan(0);
      expect(incident.affected.en.length, incident.id).toBeGreaterThan(0);
      expect(incident.confirmed.ja.length, incident.id).toBeGreaterThan(0);
      expect(incident.confirmed.en.length, incident.id).toBeGreaterThan(0);
      expect(incident.unknown.ja.length, incident.id).toBeGreaterThan(0);
      expect(incident.unknown.en.length, incident.id).toBeGreaterThan(0);
    }
  });

  it('2013〜2024 年の複数年代にまたがる', () => {
    const years = HISTORY_INCIDENTS.map((incident) =>
      (incident.disclosedOn ?? incident.occurredOn ?? incident.detectedOn ?? '').slice(0, 4),
    );
    expect(new Set(years).size).toBeGreaterThanOrEqual(10);
    expect(Math.min(...years.map(Number))).toBe(2013);
    expect(Math.max(...years.map(Number))).toBe(2024);
  });
});
