import { describe, expect, it } from 'vitest';
import { REAL_INCIDENTS, type RealIncident } from '../data/cases';
import {
  EMPTY_TIMELINE_FILTERS,
  buildTimelineEvents,
  eventGroupIncidents,
  filterTimelineIncidents,
  groupTimelineByMonth,
  groupTimelineEvents,
  parseTimelineFilters,
  timelineFiltersToParams,
  timelineLessonOptions,
  unknownDateIncidents,
} from './caseTimeline';

function incident(overrides: Partial<RealIncident>): RealIncident {
  const base = REAL_INCIDENTS[0];
  return { ...base, ...overrides };
}

describe('caseTimeline（#97）', () => {
  it('発生日・発覚日・公表日・続報を区別してイベントを作る', () => {
    const events = buildTimelineEvents(REAL_INCIDENTS);
    const kinds = new Set(events.map((event) => event.kind));
    expect(kinds.has('occurred')).toBe(true);
    expect(kinds.has('detected')).toBe(true);
    expect(kinds.has('disclosed')).toBe(true);
    expect(kinds.has('followup')).toBe(true);
    const suntory = events.filter((event) => event.incidentId === 'suntory-cloud-files');
    expect(suntory.some((event) => event.kind === 'occurred' && event.date === '2026-10-28')).toBe(true);
    expect(suntory.some((event) => event.kind === 'detected' && event.date === '2026-10-28')).toBe(true);
    expect(suntory.some((event) => event.kind === 'disclosed' && event.date === '2026-11-02')).toBe(true);
    expect(suntory.some((event) => event.kind === 'followup' && event.date === '2026-10-29')).toBe(true);
  });

  it('同じ事故・日付・種別・文言のイベントを重複排除する', () => {
    const base = incident({
      id: 'dup-test',
      occurredOn: '2026-01-01',
      detectedOn: undefined,
      disclosedOn: '2026-01-02',
      timeline: [
        { date: '2026-01-03', ja: '同じ続報', en: 'Same follow-up' },
        { date: '2026-01-03', ja: '同じ続報', en: 'Same follow-up' },
      ],
    });
    const events = buildTimelineEvents([base]);
    expect(events.filter((event) => event.kind === 'followup')).toHaveLength(1);
  });

  it('日付の新しい順、同じ日付では発生・発覚・公表・続報の順に並べる', () => {
    const events = buildTimelineEvents(REAL_INCIDENTS);
    for (let index = 1; index < events.length; index += 1) {
      expect(events[index - 1].date >= events[index].date).toBe(true);
    }
    const sameDay = events.filter((event) => event.date === '2026-10-28' && event.incidentId === 'suntory-cloud-files');
    expect(sameDay.map((event) => event.kind)).toEqual(['occurred', 'detected', 'followup']);
  });

  it('同じ日付・同じイベントグループの関連組織をまとめる', () => {
    const events = buildTimelineEvents(REAL_INCIDENTS);
    const groups = groupTimelineEvents(events);
    const karte = groups.find((group) => group.date === '2026-11-13' && group.groupId === 'karte-2026-11');
    expect(karte).toBeDefined();
    const organizations = karte!.events.map((event) => event.organization.ja);
    expect(organizations).toContain('株式会社プレイド（KARTE）');
    expect(organizations).toContain('日本経済新聞社');
    expect(karte!.groupLabel?.ja).toContain('KARTE');
  });

  it('月別に新しい順でまとめ、月の境界をまたぐイベントを分ける', () => {
    const events = buildTimelineEvents([
      incident({
        id: 'boundary',
        occurredOn: '2026-10-31',
        detectedOn: undefined,
        disclosedOn: '2026-11-01',
        timeline: [],
      }),
    ]);
    const months = groupTimelineByMonth(groupTimelineEvents(events));
    expect(months.map((month) => month.month)).toEqual(['2026-11', '2026-10']);
  });

  it('種別・企業・関連教材で絞り込める', () => {
    expect(filterTimelineIncidents(REAL_INCIDENTS, { ...EMPTY_TIMELINE_FILTERS, kind: 'ci-cd' }).map((item) => item.id)).toEqual([
      '1password-github',
    ]);
    expect(
      filterTimelineIncidents(REAL_INCIDENTS, { ...EMPTY_TIMELINE_FILTERS, org: '日本経済新聞社' }).map((item) => item.id),
    ).toEqual(['nikkei-karte']);
    expect(
      filterTimelineIncidents(REAL_INCIDENTS, { ...EMPTY_TIMELINE_FILTERS, lesson: 'session-idor' }).map((item) => item.id),
    ).toContain('plaid-karte');
    expect(timelineLessonOptions(REAL_INCIDENTS)).toContain('dependency-risk');
  });

  it('URL クエリと往復でき、不正な種別は all に戻す', () => {
    const filters = { kind: 'supply-chain' as const, org: '日本経済新聞社', lesson: 'dependency-risk' };
    const params = timelineFiltersToParams(filters);
    expect(parseTimelineFilters(params)).toEqual(filters);
    expect(parseTimelineFilters(new URLSearchParams('kind=unknown'))).toEqual(EMPTY_TIMELINE_FILTERS);
  });

  it('発生日・発覚日が不明な事故を別枠用に返す', () => {
    const unknown = unknownDateIncidents(REAL_INCIDENTS);
    expect(unknown.occurredUnknown.map((item) => item.id)).toEqual([
      'doordash-2026-11',
      'marriott-2018',
      'capital-one-2019',
      'solarwinds-2020',
      'colonial-pipeline-2021',
      'moveit-2023',
      'lastpass-2022',
      'nenkin-2015',
      'benesse-2014',
    ]);
    expect(unknown.detectedUnknown.map((item) => item.id)).toEqual([
      'nikkei-karte',
      'smarthr-notion-ai',
      'doordash-2026-11',
      'target-2013',
      'moveit-2023',
      'wannacry-2017',
      'kaseya-2021',
      'lastpass-2022',
    ]);
  });

  it('同一イベントの関連組織をまとめる', () => {
    const groups = eventGroupIncidents(REAL_INCIDENTS);
    expect(groups.map((group) => group.groupId).sort()).toEqual([
      'arara-2026-11',
      'karte-2026-11',
      'smbc-cf-2026-11',
      'ymirlink-2026-10',
    ]);
    const karte = groups.find((group) => group.groupId === 'karte-2026-11');
    expect(karte?.incidents.map((item) => item.id)).toEqual(['plaid-karte', 'nikkei-karte']);
  });
});
