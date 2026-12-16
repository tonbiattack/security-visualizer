import { describe, expect, it } from 'vitest';
import { REAL_INCIDENTS } from '../data/cases';
import { IMPACT_STATUS_LABELS, INCIDENT_COMPARISONS } from '../data/incidentComparisons';
import {
  EMPTY_INCIDENT_COMPARE_FILTERS,
  compareEventOptions,
  compareIncidentRows,
  compareLessonOptions,
  eventCount,
  eventIdOf,
  eventLabelOf,
  filterCompareIncidents,
  groupIncidentsByEvent,
  incidentCompareFiltersToParams,
  parseIncidentCompareFilters,
  sortCompareIncidents,
} from './incidentCompare';

describe('incidentCompare（#96）', () => {
  it('収録した全事故に比較用の構造化データがある', () => {
    for (const incident of REAL_INCIDENTS) {
      const comparison = INCIDENT_COMPARISONS[incident.id];
      expect(comparison, incident.id).toBeDefined();
      expect(comparison.trustBoundary.ja.length).toBeGreaterThan(0);
      expect(comparison.trustBoundary.en.length).toBeGreaterThan(0);
      expect(comparison.impact.count.ja.length).toBeGreaterThan(0);
      expect(comparison.impact.count.en.length).toBeGreaterThan(0);
      expect(comparison.impact.unit.ja.length).toBeGreaterThan(0);
      expect(comparison.impact.unit.en.length).toBeGreaterThan(0);
      expect(comparison.impact.period.ja.length).toBeGreaterThan(0);
      expect(comparison.impact.period.en.length).toBeGreaterThan(0);
      expect(comparison.impact.note.ja.length).toBeGreaterThan(0);
      expect(comparison.impact.note.en.length).toBeGreaterThan(0);
      expect(Object.keys(IMPACT_STATUS_LABELS)).toContain(comparison.impact.status);
    }
  });

  it('同一イベントの委託先と顧客を 1 イベントとして数え、重複集計しない', () => {
    const plaid = REAL_INCIDENTS.find((incident) => incident.id === 'plaid-karte')!;
    const nikkei = REAL_INCIDENTS.find((incident) => incident.id === 'nikkei-karte')!;
    expect(eventIdOf(plaid)).toBe('karte-2026-11');
    expect(eventIdOf(nikkei)).toBe('karte-2026-11');
    expect(eventCount(REAL_INCIDENTS)).toBe(33);
    const groups = groupIncidentsByEvent(REAL_INCIDENTS);
    const karte = groups.find((group) => group.eventId === 'karte-2026-11');
    expect(karte).toBeDefined();
    expect(karte!.incidents.map((incident) => incident.id).sort()).toEqual(['nikkei-karte', 'plaid-karte']);
    expect(karte!.label.ja).toContain('KARTE');
    expect(karte!.label.en).toContain('KARTE');
  });

  it('種別・役割・教材・イベントで絞り込める', () => {
    const supplyChain = filterCompareIncidents(REAL_INCIDENTS, {
      ...EMPTY_INCIDENT_COMPARE_FILTERS,
      kind: 'supply-chain',
    });
    expect(supplyChain).toHaveLength(16);
    expect(eventCount(supplyChain)).toBe(11);

    const customers = filterCompareIncidents(REAL_INCIDENTS, {
      ...EMPTY_INCIDENT_COMPARE_FILTERS,
      role: 'customer',
    });
    expect(customers.map((incident) => incident.id).sort()).toEqual([
      'fukuoka-bank-smbc-cf',
      'matsui-sec-arara',
      'nikkei-karte',
      'peach-ymirlink',
      'sega-arara',
      'smarthr-notion-ai',
      'tokai-univ-2025-11',
    ]);

    const dependency = filterCompareIncidents(REAL_INCIDENTS, {
      ...EMPTY_INCIDENT_COMPARE_FILTERS,
      lesson: 'dependency-risk',
    });
    expect(dependency).toHaveLength(21);

    const karte = filterCompareIncidents(REAL_INCIDENTS, {
      ...EMPTY_INCIDENT_COMPARE_FILTERS,
      event: 'karte-2026-11',
    });
    expect(karte).toHaveLength(2);
  });

  it('URL クエリを往復でき、不正な値は all に戻す', () => {
    const filters = {
      kind: 'ai-vendor' as const,
      role: 'customer' as const,
      lesson: 'dependency-risk',
      event: 'karte-2026-11',
    };
    const params = incidentCompareFiltersToParams(filters);
    expect(parseIncidentCompareFilters(params)).toEqual(filters);
    const invalid = parseIncidentCompareFilters(new URLSearchParams('kind=bad&role=bad'));
    expect(invalid.kind).toBe('all');
    expect(invalid.role).toBe('all');
  });

  it('比較行と選択肢を生成し、公表日の新しい順に並べる', () => {
    const rows = compareIncidentRows(REAL_INCIDENTS);
    expect(rows).toHaveLength(REAL_INCIDENTS.length);
    expect(rows.every((row) => row.comparison.impact.status)).toBe(true);
    expect(compareLessonOptions(REAL_INCIDENTS)).toContain('dependency-risk');
    expect(compareEventOptions(REAL_INCIDENTS).map((option) => option.id)).toContain('karte-2026-11');
    const sorted = sortCompareIncidents(REAL_INCIDENTS);
    for (let index = 1; index < sorted.length; index += 1) {
      expect(sorted[index - 1].disclosedOn >= sorted[index].disclosedOn).toBe(true);
    }
    const plaid = REAL_INCIDENTS.find((incident) => incident.id === 'plaid-karte')!;
    expect(eventLabelOf(plaid, 'ja')).toContain('KARTE');
    expect(eventLabelOf(plaid, 'en')).toContain('KARTE');
  });
});
