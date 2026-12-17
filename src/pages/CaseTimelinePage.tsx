import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  INCIDENT_KIND_LABELS,
  REAL_INCIDENTS,
  type IncidentKind,
} from '../data/cases';
import {
  EMPTY_TIMELINE_FILTERS,
  TIMELINE_KIND_LABELS,
  buildTimelineEvents,
  eventGroupIncidents,
  filterTimelineIncidents,
  groupTimelineByMonth,
  groupTimelineEvents,
  parseTimelineFilters,
  timelineFiltersToParams,
  timelineLessonOptions,
  unknownDateIncidents,
  type TimelineFilters,
} from '../lib/caseTimeline';
import { organizationOptions } from '../lib/caseSearch';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    cases: '事故ケース',
    kicker: '実在事故 / 年表',
    title: '実在事故の年代別年表',
    summary:
      '複数の実在事故を、発生日・発覚日・公表日・続報に分けて年代・月別に俯瞰します。種別・企業・関連教材で絞り込み、共有できる URL で表示できます。',
    meta: (incidents: number, events: number) => `収録 ${incidents} 件 / イベント ${events} 件`,
    noticeTitle: '読み方と限界',
    notice:
      'この年表は、このサイトに収録した事故だけを対象にしています。収録件数は社会全体の事故件数ではありません。日付は公表資料に基づき、発生日・発覚日・公表日・続報を区別しています。日付が公表されていない項目は「日付不明」として別枠に表示します。',
    filterTitle: '絞り込み',
    kindLabel: '種別',
    allKinds: 'すべて',
    orgLabel: '企業・組織',
    allOrgs: 'すべての組織',
    lessonLabel: '関連教材',
    allLessons: 'すべての教材',
    reset: '条件をクリア',
    result: (shown: number, total: number) => `${shown} 件を表示（収録 ${total} 件）`,
    timelineTitle: '年表',
    timelineLead:
      '月ごとに新しい順で並べています。同じ日付・同じ事件の関連組織は 1 つのまとまりにしています。',
    empty: '条件に合う事故がありません。絞り込みを変えてください。',
    unknownTitle: '日付が不明な事故',
    unknownLead:
      '発生日または発覚日が公表資料で確認できない事故を、年表とは別に表示します。',
    occurredUnknown: '発生日が不明',
    detectedUnknown: '発覚日が不明',
    none: '該当なし',
    groupsTitle: '同一イベントの関連組織',
    groupsLead:
      '委託先と顧客など、同じ事件として関連付けた組織をまとめています。続報は年表側に日付順で表示します。',
    viewCase: '事故ケースを見る',
    backToCases: '事故ケース一覧へ',
    kindBadge: (kind: string) => kind,
  },
  en: {
    breadcrumb: 'Breadcrumb',
    cases: 'Incident cases',
    kicker: 'Real incidents / timeline',
    title: 'Chronology of real incidents',
    summary:
      'View multiple real incidents by year and month, separating occurrence, detection, disclosure and follow-ups. Filter by kind, organization or related lesson, and share the URL.',
    meta: (incidents: number, events: number) => `${incidents} incidents / ${events} events`,
    noticeTitle: 'How to read this, and its limits',
    notice:
      'This chronology covers only the incidents collected on this site. The count is not the total number of incidents in society. Dates come from published material and distinguish occurrence, detection, disclosure and follow-ups. Items without a published date are shown separately as “date unknown”.',
    filterTitle: 'Filters',
    kindLabel: 'Kind',
    allKinds: 'All',
    orgLabel: 'Organization',
    allOrgs: 'All organizations',
    lessonLabel: 'Related lesson',
    allLessons: 'All lessons',
    reset: 'Clear filters',
    result: (shown: number, total: number) => `${shown} shown (${total} collected)`,
    timelineTitle: 'Timeline',
    timelineLead:
      'Months are listed newest first. Related organizations on the same date and event are grouped together.',
    empty: 'No incidents match the filters. Change the filters and try again.',
    unknownTitle: 'Incidents with unknown dates',
    unknownLead:
      'Incidents whose occurrence or detection date is not confirmed in published material are shown separately from the timeline.',
    occurredUnknown: 'Occurrence date unknown',
    detectedUnknown: 'Detection date unknown',
    none: 'None',
    groupsTitle: 'Related organizations for the same event',
    groupsLead:
      'Organizations linked as the same event, such as a vendor and its customers, are grouped here. Follow-ups appear in date order in the timeline.',
    viewCase: 'View incident case',
    backToCases: 'Back to incident cases',
    kindBadge: (kind: string) => kind,
  },
} as const;

function formatMonth(month: string, lang: 'ja' | 'en'): string {
  const [year, m] = month.split('-');
  if (lang === 'ja') return `${year}年${Number(m)}月`;
  const names = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return `${names[Number(m) - 1]} ${year}`;
}

export function CaseTimelinePage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseTimelineFilters(searchParams), [searchParams]);

  const update = (patch: Partial<TimelineFilters>) => {
    const next = { ...filters, ...patch };
    const params = timelineFiltersToParams(next);
    setSearchParams(params, { replace: true });
  };

  const organizations = useMemo(() => organizationOptions(REAL_INCIDENTS), []);
  const lessons = useMemo(() => timelineLessonOptions(REAL_INCIDENTS), []);
  const filtered = useMemo(() => filterTimelineIncidents(REAL_INCIDENTS, filters), [filters]);
  const events = useMemo(() => buildTimelineEvents(filtered), [filtered]);
  const groups = useMemo(() => groupTimelineEvents(events), [events]);
  const months = useMemo(() => groupTimelineByMonth(groups), [groups]);
  const unknown = useMemo(() => unknownDateIncidents(filtered), [filtered]);
  const eventGroups = useMemo(() => eventGroupIncidents(filtered), [filtered]);

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/cases">{t.cases}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.title}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(REAL_INCIDENTS.length, events.length)}</p>
        <p className="case-quiz__link">
          <Link className="btn btn--ghost" to="/cases">
            {t.backToCases}
          </Link>
        </p>
      </header>

      <section className="block" aria-labelledby="timeline-notice">
        <h2 id="timeline-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.noticeTitle}
        </h2>
        <div className="panel">
          <p>{t.notice}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="timeline-filters">
        <h2 id="timeline-filters" className="section-title">
          <span className="section-title__no">01</span>
          {t.filterTitle}
        </h2>
        <div className="case-controls">
          <div className="field">
            <label className="field__label" htmlFor="timeline-kind">
              {t.kindLabel}
            </label>
            <select
              id="timeline-kind"
              className="field__input"
              value={filters.kind}
              onChange={(event) => update({ kind: event.target.value as IncidentKind | 'all' })}
            >
              <option value="all">{t.allKinds}</option>
              {(Object.keys(INCIDENT_KIND_LABELS) as IncidentKind[]).map((key) => (
                <option key={key} value={key}>
                  {INCIDENT_KIND_LABELS[key][lang]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="timeline-org">
              {t.orgLabel}
            </label>
            <select
              id="timeline-org"
              className="field__input"
              value={filters.org}
              onChange={(event) => update({ org: event.target.value })}
            >
              <option value="">{t.allOrgs}</option>
              {organizations.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label[lang]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="timeline-lesson">
              {t.lessonLabel}
            </label>
            <select
              id="timeline-lesson"
              className="field__input"
              value={filters.lesson}
              onChange={(event) => update({ lesson: event.target.value })}
            >
              <option value="">{t.allLessons}</option>
              {lessons.map((slug) => (
                <option key={slug} value={slug}>
                  {lessonLabel(slug, lang)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setSearchParams(timelineFiltersToParams(EMPTY_TIMELINE_FILTERS), { replace: true })}
            >
              {t.reset}
            </button>
          </div>
        </div>
        <p className="case-result">{t.result(filtered.length, REAL_INCIDENTS.length)}</p>
      </section>

      <section className="block" aria-labelledby="timeline-list">
        <h2 id="timeline-list" className="section-title">
          <span className="section-title__no">02</span>
          {t.timelineTitle}
        </h2>
        <p className="lead">{t.timelineLead}</p>
        {months.length === 0 ? (
          <p>{t.empty}</p>
        ) : (
          months.map((month) => (
            <section key={month.month} className="timeline-month" aria-labelledby={`month-${month.month}`}>
              <h3 id={`month-${month.month}`} className="timeline-month__title">
                {formatMonth(month.month, lang)}
              </h3>
              {month.groups.map((group) => (
                <section key={group.id} className="case-card" aria-labelledby={`group-${group.id}`}>
                  <h4 id={`group-${group.id}`} className="case-card__title">
                    {group.date}
                    {group.groupLabel ? ` — ${group.groupLabel[lang]}` : ''}
                  </h4>
                  <ul className="case-sources">
                    {group.events.map((event) => (
                      <li key={event.id}>
                        <span className="case-badge">{TIMELINE_KIND_LABELS[event.kind][lang]}</span>{' '}
                        <NewTabLink to={event.href}>{event.organization[lang]}</NewTabLink>
                        <span className="case-card__summary"> — {event.label[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </section>
          ))
        )}
      </section>

      <section className="block" aria-labelledby="timeline-unknown">
        <h2 id="timeline-unknown" className="section-title">
          <span className="section-title__no">03</span>
          {t.unknownTitle}
        </h2>
        <p className="lead">{t.unknownLead}</p>
        <div className="case-card">
          <p className="case-card__sub">{t.occurredUnknown}</p>
          {unknown.occurredUnknown.length === 0 ? (
            <p>{t.none}</p>
          ) : (
            <ul className="case-sources">
              {unknown.occurredUnknown.map((incident) => (
                <li key={incident.id}>
                  <NewTabLink to={`/cases?case=${incident.id}`}>
                    {lang === 'en' ? incident.organizationEn : incident.organization}
                  </NewTabLink>
                </li>
              ))}
            </ul>
          )}
          <p className="case-card__sub">{t.detectedUnknown}</p>
          {unknown.detectedUnknown.length === 0 ? (
            <p>{t.none}</p>
          ) : (
            <ul className="case-sources">
              {unknown.detectedUnknown.map((incident) => (
                <li key={incident.id}>
                  <NewTabLink to={`/cases?case=${incident.id}`}>
                    {lang === 'en' ? incident.organizationEn : incident.organization}
                  </NewTabLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="block" aria-labelledby="timeline-groups">
        <h2 id="timeline-groups" className="section-title">
          <span className="section-title__no">04</span>
          {t.groupsTitle}
        </h2>
        <p className="lead">{t.groupsLead}</p>
        {eventGroups.length === 0 ? (
          <p>{t.none}</p>
        ) : (
          eventGroups.map((group) => (
            <section key={group.groupId} className="case-card" aria-labelledby={`event-group-${group.groupId}`}>
              <h3 id={`event-group-${group.groupId}`} className="case-card__title">
                {group.label[lang]}
              </h3>
              <ul className="case-sources">
                {group.incidents.map((incident) => (
                  <li key={incident.id}>
                    <NewTabLink to={`/cases?case=${incident.id}`}>
                      {lang === 'en' ? incident.organizationEn : incident.organization}
                    </NewTabLink>{' '}
                    <span className="case-badge">{INCIDENT_KIND_LABELS[incident.kind][lang]}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </section>
    </article>
  );
}
