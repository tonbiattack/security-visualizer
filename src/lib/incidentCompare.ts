import {
  INCIDENT_KIND_LABELS,
  INCIDENT_ROLE_LABELS,
  type IncidentKind,
  type IncidentRole,
  type Localized,
  type RealIncident,
} from '../data/cases';
import {
  INCIDENT_COMPARISONS,
  type IncidentComparison,
} from '../data/incidentComparisons';
import { EVENT_GROUP_LABELS } from './caseTimeline';
import type { Lang } from './i18n';

export interface IncidentCompareFilters {
  kind: IncidentKind | 'all';
  role: IncidentRole | 'all';
  lesson: string;
  event: string;
}

export const EMPTY_INCIDENT_COMPARE_FILTERS: IncidentCompareFilters = {
  kind: 'all',
  role: 'all',
  lesson: '',
  event: '',
};

const KINDS = new Set(Object.keys(INCIDENT_KIND_LABELS));
const ROLES = new Set(Object.keys(INCIDENT_ROLE_LABELS));

export function parseIncidentCompareFilters(params: URLSearchParams): IncidentCompareFilters {
  const kind = params.get('kind');
  const role = params.get('role');
  return {
    kind: kind && KINDS.has(kind) ? (kind as IncidentKind) : 'all',
    role: role && ROLES.has(role) ? (role as IncidentRole) : 'all',
    lesson: params.get('lesson') ?? '',
    event: params.get('event') ?? '',
  };
}

export function incidentCompareFiltersToParams(filters: IncidentCompareFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.kind !== 'all') params.set('kind', filters.kind);
  if (filters.role !== 'all') params.set('role', filters.role);
  if (filters.lesson) params.set('lesson', filters.lesson);
  if (filters.event) params.set('event', filters.event);
  return params;
}

/** 同一イベントとして関連付ける ID。eventGroup が無い事故は事故 ID をそのまま使う。 */
export function eventIdOf(incident: RealIncident): string {
  return incident.eventGroup ?? incident.id;
}

export function eventLabelOf(incident: RealIncident, lang: Lang): string {
  if (incident.eventGroup) {
    const label = EVENT_GROUP_LABELS[incident.eventGroup];
    if (label) return label[lang];
  }
  return lang === 'en' ? incident.organizationEn : incident.organization;
}

export function filterCompareIncidents(
  incidents: RealIncident[],
  filters: IncidentCompareFilters,
): RealIncident[] {
  return incidents.filter((incident) => {
    if (filters.kind !== 'all' && incident.kind !== filters.kind) return false;
    if (filters.role !== 'all' && incident.role !== filters.role) return false;
    if (filters.lesson) {
      const lessons = [incident.primaryLesson, ...incident.relatedLessons];
      if (!lessons.includes(filters.lesson)) return false;
    }
    if (filters.event && eventIdOf(incident) !== filters.event) return false;
    return true;
  });
}

export interface IncidentEventGroup {
  eventId: string;
  label: Localized;
  incidents: RealIncident[];
}

export function groupIncidentsByEvent(incidents: RealIncident[]): IncidentEventGroup[] {
  const map = new Map<string, RealIncident[]>();
  for (const incident of incidents) {
    const id = eventIdOf(incident);
    const list = map.get(id) ?? [];
    list.push(incident);
    map.set(id, list);
  }
  return [...map.entries()].map(([eventId, list]) => {
    const first = list[0];
    const label: Localized =
      first.eventGroup && EVENT_GROUP_LABELS[first.eventGroup]
        ? EVENT_GROUP_LABELS[first.eventGroup]
        : { ja: first.organization, en: first.organizationEn };
    return { eventId, label, incidents: list };
  });
}

/** 事故件数ではなく、同一イベントを 1 件として数える。 */
export function eventCount(incidents: RealIncident[]): number {
  return new Set(incidents.map(eventIdOf)).size;
}

export function compareLessonOptions(incidents: RealIncident[]): string[] {
  const seen = new Set<string>();
  for (const incident of incidents) {
    seen.add(incident.primaryLesson);
    for (const slug of incident.relatedLessons) seen.add(slug);
  }
  return [...seen];
}

export interface IncidentEventOption {
  id: string;
  label: Localized;
}

export function compareEventOptions(incidents: RealIncident[]): IncidentEventOption[] {
  return groupIncidentsByEvent(incidents).map((group) => ({ id: group.eventId, label: group.label }));
}

export interface IncidentCompareRow {
  incident: RealIncident;
  eventId: string;
  eventLabel: Localized;
  comparison: IncidentComparison;
}

export function compareIncidentRows(incidents: RealIncident[]): IncidentCompareRow[] {
  return incidents.map((incident) => ({
    incident,
    eventId: eventIdOf(incident),
    eventLabel: {
      ja: eventLabelOf(incident, 'ja'),
      en: eventLabelOf(incident, 'en'),
    },
    comparison: INCIDENT_COMPARISONS[incident.id],
  }));
}

/** 公表日の新しい順。安全性や責任の順位付けではない。 */
export function sortCompareIncidents(incidents: RealIncident[]): RealIncident[] {
  return [...incidents].sort((a, b) => {
    if (a.disclosedOn !== b.disclosedOn) return b.disclosedOn.localeCompare(a.disclosedOn);
    return a.organization.localeCompare(b.organization, 'ja');
  });
}
