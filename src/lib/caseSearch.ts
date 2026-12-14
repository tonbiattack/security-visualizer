import {
  INCIDENT_KIND_LABELS,
  type IncidentKind,
  type Localized,
  type RealIncident,
} from '../data/cases';

/**
 * 事故ケースの検索条件。URL のクエリと 1:1 で対応させ、共有できるようにする。
 * 発生日（occurredOn）は不明な事例があるため、日付の絞り込みは
 * 「発生したと確認できた日」だけを対象にし、不明は除外件数として返す。
 */
export const CASE_SORTS = ['disclosed-desc', 'disclosed-asc', 'occurred-desc', 'occurred-asc'] as const;
export type CaseSort = (typeof CASE_SORTS)[number];

export interface CaseFilters {
  query: string;
  kind: IncidentKind | 'all';
  /** 組織名（日本語表記）で完全一致。空文字はすべて。 */
  org: string;
  from: string;
  to: string;
  /** 直近 N 日。0 は期間指定なし。from / to があるときは無視。 */
  recentDays: number;
  sort: CaseSort;
  /** 個別事例へのアンカー。表示の強調に使う。 */
  caseId: string;
}

const KINDS = new Set(Object.keys(INCIDENT_KIND_LABELS));

export const EMPTY_CASE_FILTERS: CaseFilters = {
  query: '',
  kind: 'all',
  org: '',
  from: '',
  to: '',
  recentDays: 0,
  sort: 'disclosed-desc',
  caseId: '',
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function safeDate(value: string | null): string {
  if (!value || !ISO_DATE.test(value)) return '';
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? '' : value;
}

function safeDays(value: string | null): number {
  const days = Number(value);
  return [30, 90].includes(days) ? days : 0;
}

export function parseCaseFilters(params: URLSearchParams): CaseFilters {
  const kind = params.get('kind');
  const sort = params.get('sort');
  return {
    query: params.get('q') ?? '',
    kind: kind && KINDS.has(kind) ? (kind as IncidentKind) : 'all',
    org: params.get('org') ?? '',
    from: safeDate(params.get('from')),
    to: safeDate(params.get('to')),
    recentDays: safeDays(params.get('recent')),
    sort: sort && (CASE_SORTS as readonly string[]).includes(sort) ? (sort as CaseSort) : 'disclosed-desc',
    caseId: params.get('case') ?? '',
  };
}

export function filtersToParams(filters: CaseFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.kind !== 'all') params.set('kind', filters.kind);
  if (filters.org) params.set('org', filters.org);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.recentDays) params.set('recent', String(filters.recentDays));
  if (filters.sort !== 'disclosed-desc') params.set('sort', filters.sort);
  if (filters.caseId) params.set('case', filters.caseId);
  return params;
}

export function caseHref(id: string): string {
  return `/cases?case=${encodeURIComponent(id)}`;
}

function shiftDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

/** 組織の選択肢。データの出現順を保ち、同じ組織は 1 つにまとめる。 */
export function organizationOptions(incidents: RealIncident[]): Array<{ value: string; label: Localized }> {
  const seen = new Map<string, Localized>();
  for (const incident of incidents) {
    if (!seen.has(incident.organization)) {
      seen.set(incident.organization, { ja: incident.organization, en: incident.organizationEn });
    }
  }
  return [...seen.entries()].map(([value, label]) => ({ value, label }));
}

/**
 * 日付・種別・組織・検索語で絞り込む。
 * 日付は発生日で判定する。発生日が不明な事例は範囲指定時に除外し、件数を返す。
 */
export function filterCases(
  incidents: RealIncident[],
  filters: CaseFilters,
  today: string,
): { items: RealIncident[]; excludedUnknownDate: number } {
  const needle = filters.query.trim().toLowerCase();
  const usesDate = Boolean(filters.from || filters.to || filters.recentDays);
  const from = filters.from || (filters.recentDays ? shiftDays(today, filters.recentDays) : '');
  const to = filters.to || (filters.recentDays ? today : '');

  let excludedUnknownDate = 0;
  const items = incidents.filter((incident) => {
    if (filters.kind !== 'all' && incident.kind !== filters.kind) return false;
    if (filters.org && incident.organization !== filters.org) return false;
    if (needle) {
      const haystack = [
        incident.organization,
        incident.organizationEn,
        INCIDENT_KIND_LABELS[incident.kind].ja,
        INCIDENT_KIND_LABELS[incident.kind].en,
        incident.affected.ja,
        incident.affected.en,
        ...incident.relatedLessons,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    if (usesDate) {
      if (!incident.occurredOn) {
        excludedUnknownDate += 1;
        return false;
      }
      if (from && incident.occurredOn < from) return false;
      if (to && incident.occurredOn > to) return false;
    }
    return true;
  });

  return { items, excludedUnknownDate };
}

/** 並び替え。発生日が不明な事例は、昇順・降順どちらでも末尾に置く。 */
export function sortCases(incidents: RealIncident[], sort: CaseSort): RealIncident[] {
  const byDisclosed = (a: RealIncident, b: RealIncident) => a.disclosedOn.localeCompare(b.disclosedOn);
  const byOccurred = (a: RealIncident, b: RealIncident) => {
    if (!a.occurredOn && !b.occurredOn) return byDisclosed(a, b);
    if (!a.occurredOn) return 1;
    if (!b.occurredOn) return -1;
    return a.occurredOn.localeCompare(b.occurredOn);
  };
  const sorted = [...incidents];
  switch (sort) {
    case 'disclosed-asc':
      sorted.sort(byDisclosed);
      break;
    case 'occurred-desc':
      sorted.sort((a, b) => {
        if (!a.occurredOn && !b.occurredOn) return byDisclosed(b, a);
        if (!a.occurredOn) return 1;
        if (!b.occurredOn) return -1;
        return b.occurredOn.localeCompare(a.occurredOn);
      });
      break;
    case 'occurred-asc':
      sorted.sort(byOccurred);
      break;
    default:
      sorted.sort((a, b) => -byDisclosed(a, b));
  }
  return sorted;
}

export function todayIso(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}
