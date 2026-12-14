import { describe, expect, it } from 'vitest';
import type { RealIncident } from '../data/cases';
import {
  EMPTY_CASE_FILTERS,
  caseHref,
  filterCases,
  filtersToParams,
  organizationOptions,
  parseCaseFilters,
  sortCases,
} from './caseSearch';

function incident(overrides: Partial<RealIncident> & Pick<RealIncident, 'id' | 'disclosedOn'>): RealIncident {
  return {
    organization: '組織A',
    organizationEn: 'Org A',
    role: 'victim',
    kind: 'cloud',
    affected: { ja: '影響', en: 'impact' },
    confirmed: { ja: '確認', en: 'confirmed' },
    unknown: { ja: '不明', en: 'unknown' },
    cause: { ja: '原因', en: 'cause' },
    response: { ja: '対応', en: 'response' },
    takeaway: { ja: '判断', en: 'takeaway' },
    primaryLesson: 'same-origin-cors',
    relatedLessons: ['same-origin-cors'],
    timeline: [],
    sources: [],
    ...overrides,
  } as RealIncident;
}

const A = incident({ id: 'a', disclosedOn: '2026-10-02', occurredOn: '2026-09-20', organization: '組織A', organizationEn: 'Org A' });
const B = incident({
  id: 'b',
  disclosedOn: '2026-11-10',
  occurredOn: '2026-11-04',
  organization: '組織B',
  organizationEn: 'Org B',
  kind: 'supply-chain',
});
const C = incident({ id: 'c', disclosedOn: '2026-12-01', organization: '組織C', organizationEn: 'Org C', kind: 'ci-cd' });

describe('parseCaseFilters / filtersToParams', () => {
  it('読み取れない値は安全な既定値にする', () => {
    const filters = parseCaseFilters(new URLSearchParams('kind=unknown&sort=bad&recent=7&from=2026-13-01'));
    expect(filters.kind).toBe('all');
    expect(filters.sort).toBe('disclosed-desc');
    expect(filters.recentDays).toBe(0);
    expect(filters.from).toBe('');
  });

  it('条件を URL に保存して同じ条件に戻せる', () => {
    const filters = {
      ...EMPTY_CASE_FILTERS,
      query: ' cloud ',
      kind: 'cloud' as const,
      org: '組織B',
      from: '2026-09-01',
      to: '2026-10-01',
      sort: 'occurred-asc' as const,
      caseId: 'a',
    };
    const params = filtersToParams(filters);
    expect(parseCaseFilters(params)).toEqual({ ...filters, query: 'cloud' });
  });

  it('空の条件は URL を空にする', () => {
    expect(filtersToParams(EMPTY_CASE_FILTERS).toString()).toBe('');
  });

  it('個別事例のリンクを作る', () => {
    expect(caseHref('a')).toBe('/cases?case=a');
    expect(caseHref('a b')).toBe('/cases?case=a%20b');
  });
});

describe('organizationOptions', () => {
  it('出現順を保ち、同じ組織をまとめる', () => {
    const options = organizationOptions([A, B, A]);
    expect(options.map((option) => option.value)).toEqual(['組織A', '組織B']);
    expect(options[0].label.en).toBe('Org A');
  });
});

describe('filterCases', () => {
  it('種別・組織・検索語で絞り込む', () => {
    expect(filterCases([A, B, C], { ...EMPTY_CASE_FILTERS, kind: 'cloud' }, '2026-12-14').items.map((i) => i.id)).toEqual([
      'a',
    ]);
    expect(filterCases([A, B, C], { ...EMPTY_CASE_FILTERS, org: '組織B' }, '2026-12-14').items.map((i) => i.id)).toEqual([
      'b',
    ]);
    expect(filterCases([A, B, C], { ...EMPTY_CASE_FILTERS, query: 'org c' }, '2026-12-14').items.map((i) => i.id)).toEqual([
      'c',
    ]);
  });

  it('直近 30 日は発生日で判定し、不明は除外件数に数える', () => {
    const result = filterCases([A, B, C], { ...EMPTY_CASE_FILTERS, recentDays: 30 }, '2026-11-20');
    expect(result.items.map((i) => i.id)).toEqual(['b']);
    expect(result.excludedUnknownDate).toBe(1);
  });

  it('開始・終了は両端を含む', () => {
    const result = filterCases(
      [A, B, C],
      { ...EMPTY_CASE_FILTERS, from: '2026-09-20', to: '2026-11-04' },
      '2026-12-14',
    );
    expect(result.items.map((i) => i.id)).toEqual(['a', 'b']);
    expect(result.excludedUnknownDate).toBe(1);
  });

  it('期間指定がなければ発生日不明も表示する', () => {
    const result = filterCases([A, B, C], EMPTY_CASE_FILTERS, '2026-12-14');
    expect(result.items).toHaveLength(3);
    expect(result.excludedUnknownDate).toBe(0);
  });
});

describe('sortCases', () => {
  it('公表日の新旧で並ぶ', () => {
    expect(sortCases([A, B, C], 'disclosed-desc').map((i) => i.id)).toEqual(['c', 'b', 'a']);
    expect(sortCases([A, B, C], 'disclosed-asc').map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('発生日が不明な事例は降順でも末尾に置く', () => {
    expect(sortCases([A, B, C], 'occurred-desc').map((i) => i.id)).toEqual(['b', 'a', 'c']);
    expect(sortCases([A, B, C], 'occurred-asc').map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('元の配列を変更しない', () => {
    const input = [A, B, C];
    sortCases(input, 'disclosed-asc');
    expect(input.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });
});
