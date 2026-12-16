import {
  INCIDENT_KIND_LABELS,
  type IncidentKind,
  type Localized,
  type RealIncident,
} from '../data/cases';

export const TIMELINE_EVENT_KINDS = ['occurred', 'detected', 'disclosed', 'followup'] as const;
export type TimelineEventKind = (typeof TIMELINE_EVENT_KINDS)[number];

export const TIMELINE_KIND_LABELS: Record<TimelineEventKind, Localized> = {
  occurred: { ja: '発生日', en: 'Occurred' },
  detected: { ja: '発覚日', en: 'Detected' },
  disclosed: { ja: '公表日', en: 'Disclosed' },
  followup: { ja: '続報', en: 'Follow-up' },
};

export const EVENT_GROUP_LABELS: Record<string, Localized> = {
  'karte-2026-11': {
    ja: 'KARTE への不正アクセス（2026年11月）',
    en: 'Unauthorised access to KARTE (November 2026)',
  },
  'arara-2026-11': {
    ja: 'アララのメール配信サービスへの不正アクセス（2026年10月〜11月）',
    en: 'Unauthorised access to ARARA email delivery services (October–November 2026)',
  },
  'smbc-cf-2026-11': {
    ja: 'SMBCコンシューマーファイナンスの保証システムへの不正アクセス（2026年11月）',
    en: 'Unauthorised access to SMBC Consumer Finance guarantee systems (November 2026)',
  },
  'ymirlink-2026-10': {
    ja: 'ユミルリンクのメール配信サービスへの不正アクセス（2026年10月）',
    en: 'Unauthorised access to YMIRLINK email delivery services (October 2026)',
  },
};

export interface TimelineEvent {
  id: string;
  incidentId: string;
  date: string;
  kind: TimelineEventKind;
  label: Localized;
  organization: Localized;
  groupId: string;
  groupLabel?: Localized;
  href: string;
}

export interface TimelineGroup {
  id: string;
  date: string;
  groupId: string;
  groupLabel?: Localized;
  events: TimelineEvent[];
}

export interface TimelineMonth {
  month: string;
  groups: TimelineGroup[];
}

export interface TimelineFilters {
  kind: IncidentKind | 'all';
  org: string;
  lesson: string;
}

export const EMPTY_TIMELINE_FILTERS: TimelineFilters = {
  kind: 'all',
  org: '',
  lesson: '',
};

const KINDS = new Set(Object.keys(INCIDENT_KIND_LABELS));

export function parseTimelineFilters(params: URLSearchParams): TimelineFilters {
  const kind = params.get('kind');
  return {
    kind: kind && KINDS.has(kind) ? (kind as IncidentKind) : 'all',
    org: params.get('org') ?? '',
    lesson: params.get('lesson') ?? '',
  };
}

export function timelineFiltersToParams(filters: TimelineFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.kind !== 'all') params.set('kind', filters.kind);
  if (filters.org) params.set('org', filters.org);
  if (filters.lesson) params.set('lesson', filters.lesson);
  return params;
}

export function filterTimelineIncidents(incidents: RealIncident[], filters: TimelineFilters): RealIncident[] {
  return incidents.filter((incident) => {
    if (filters.kind !== 'all' && incident.kind !== filters.kind) return false;
    if (filters.org && incident.organization !== filters.org) return false;
    if (filters.lesson) {
      const lessons = [incident.primaryLesson, ...incident.relatedLessons];
      if (!lessons.includes(filters.lesson)) return false;
    }
    return true;
  });
}

export function timelineLessonOptions(incidents: RealIncident[]): string[] {
  const seen = new Set<string>();
  for (const incident of incidents) {
    seen.add(incident.primaryLesson);
    for (const slug of incident.relatedLessons) seen.add(slug);
  }
  return [...seen];
}

function groupIdOf(incident: RealIncident): string {
  return incident.eventGroup ?? incident.id;
}

function groupLabelOf(incident: RealIncident): Localized | undefined {
  return incident.eventGroup ? EVENT_GROUP_LABELS[incident.eventGroup] : undefined;
}

export function buildTimelineEvents(incidents: RealIncident[]): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  const seen = new Set<string>();
  const add = (event: TimelineEvent) => {
    const key = `${event.incidentId}|${event.date}|${event.kind}|${event.label.ja}`;
    if (seen.has(key)) return;
    seen.add(key);
    events.push(event);
  };

  for (const incident of incidents) {
    const organization: Localized = { ja: incident.organization, en: incident.organizationEn };
    const groupId = groupIdOf(incident);
    const groupLabel = groupLabelOf(incident);
    const base = {
      incidentId: incident.id,
      organization,
      groupId,
      groupLabel,
      href: `/cases?case=${encodeURIComponent(incident.id)}`,
    };

    if (incident.occurredOn) {
      add({
        ...base,
        id: `${incident.id}:occurred:${incident.occurredOn}`,
        date: incident.occurredOn,
        kind: 'occurred',
        label: TIMELINE_KIND_LABELS.occurred,
      });
    }
    if (incident.detectedOn) {
      add({
        ...base,
        id: `${incident.id}:detected:${incident.detectedOn}`,
        date: incident.detectedOn,
        kind: 'detected',
        label: TIMELINE_KIND_LABELS.detected,
      });
    }
    add({
      ...base,
      id: `${incident.id}:disclosed:${incident.disclosedOn}`,
      date: incident.disclosedOn,
      kind: 'disclosed',
      label: TIMELINE_KIND_LABELS.disclosed,
    });

    incident.timeline.forEach((entry, index) => {
      add({
        ...base,
        id: `${incident.id}:followup:${entry.date}:${index}`,
        date: entry.date,
        kind: 'followup',
        label: { ja: entry.ja, en: entry.en },
      });
    });
  }

  return events.sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    if (byDate !== 0) return byDate;
    const byKind = TIMELINE_EVENT_KINDS.indexOf(a.kind) - TIMELINE_EVENT_KINDS.indexOf(b.kind);
    if (byKind !== 0) return byKind;
    return a.incidentId.localeCompare(b.incidentId);
  });
}

export function groupTimelineEvents(events: TimelineEvent[]): TimelineGroup[] {
  const groups = new Map<string, TimelineGroup>();
  for (const event of events) {
    const key = `${event.date}|${event.groupId}`;
    const existing = groups.get(key);
    if (existing) {
      existing.events.push(event);
    } else {
      groups.set(key, {
        id: key,
        date: event.date,
        groupId: event.groupId,
        groupLabel: event.groupLabel,
        events: [event],
      });
    }
  }
  return [...groups.values()].sort((a, b) => {
    const byDate = b.date.localeCompare(a.date);
    if (byDate !== 0) return byDate;
    return a.groupId.localeCompare(b.groupId);
  });
}

export function groupTimelineByMonth(groups: TimelineGroup[]): TimelineMonth[] {
  const months = new Map<string, TimelineGroup[]>();
  for (const group of groups) {
    const month = group.date.slice(0, 7);
    const list = months.get(month);
    if (list) list.push(group);
    else months.set(month, [group]);
  }
  return [...months.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([month, monthGroups]) => ({ month, groups: monthGroups }));
}

export function unknownDateIncidents(incidents: RealIncident[]): {
  occurredUnknown: RealIncident[];
  detectedUnknown: RealIncident[];
} {
  return {
    occurredUnknown: incidents.filter((incident) => !incident.occurredOn),
    detectedUnknown: incidents.filter((incident) => !incident.detectedOn),
  };
}

export function eventGroupIncidents(
  incidents: RealIncident[],
): Array<{ groupId: string; label: Localized; incidents: RealIncident[] }> {
  const groups = new Map<string, RealIncident[]>();
  for (const incident of incidents) {
    if (!incident.eventGroup) continue;
    const list = groups.get(incident.eventGroup);
    if (list) list.push(incident);
    else groups.set(incident.eventGroup, [incident]);
  }
  return [...groups.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([groupId, list]) => ({
      groupId,
      label: EVENT_GROUP_LABELS[groupId] ?? { ja: groupId, en: groupId },
      incidents: list,
    }));
}
