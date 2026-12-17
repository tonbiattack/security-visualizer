import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  INCIDENT_KIND_LABELS,
  INCIDENT_ROLE_LABELS,
  REAL_INCIDENTS,
  type IncidentKind,
  type IncidentRole,
} from '../data/cases';
import { IMPACT_STATUS_LABELS } from '../data/incidentComparisons';
import {
  EMPTY_INCIDENT_COMPARE_FILTERS,
  compareEventOptions,
  compareIncidentRows,
  compareLessonOptions,
  eventCount,
  filterCompareIncidents,
  groupIncidentsByEvent,
  incidentCompareFiltersToParams,
  parseIncidentCompareFilters,
  sortCompareIncidents,
  type IncidentCompareFilters,
} from '../lib/incidentCompare';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    cases: '事故ケース',
    kicker: '実在事故 / 企業横断比較',
    title: '同種の実在事故を企業横断で比較する',
    summary:
      '事故種別・信頼境界・公表された原因・影響・対応・教訓を、企業をまたいで並べて比較します。委託先と顧客など同一イベントの組織は 1 つのまとまりにし、件数・単位・期間・確定/推定/不明を明示します。',
    meta: (incidents: number, events: number) => `収録 ${incidents} 件 / イベント ${events} 件`,
    noticeTitle: '読み方と限界',
    notice:
      'この比較は、このサイトに収録した事故だけを対象にしています。企業の安全性や責任をランキングするものではありません。件数・単位・期間・集計定義は事故ごとに異なるため、単純に大小を比べず、各項目の注記と出典を確認してください。確定・推定・不明の区別を明示し、不明な事項は推測で補いません。',
    filterTitle: '絞り込み',
    kindLabel: '種別',
    allKinds: 'すべて',
    roleLabel: '役割',
    allRoles: 'すべて',
    lessonLabel: '関連教材',
    allLessons: 'すべての教材',
    eventLabel: 'イベント',
    allEvents: 'すべてのイベント',
    reset: '条件をクリア',
    result: (shown: number, total: number, shownEvents: number, totalEvents: number) =>
      `${shown} 件の事故 / ${shownEvents} 件のイベントを表示（収録 ${total} 件 / ${totalEvents} 件）`,
    eventsTitle: 'イベント別の比較',
    eventsLead:
      '同一イベントとして関連付けた組織は 1 つのまとまりにしています。委託先と顧客を別事故として重複集計しません。',
    empty: '条件に合う事故がありません。絞り込みを変えてください。',
    tableTitle: '横断比較表',
    tableLead: '事故ごとの主要項目を一覧にしています。表は横にスクロールできます。',
    colOrganization: '組織',
    colKind: '種別',
    colRole: '役割',
    colTrustBoundary: '信頼境界',
    colCause: '公表された原因',
    colImpact: '影響（件数・単位・期間・状態）',
    colResponse: '対応',
    colTakeaway: '教訓',
    colSources: '出典',
    colLessons: '関連教材',
    impactCount: '件数',
    impactUnit: '単位',
    impactPeriod: '期間',
    impactStatus: '状態',
    impactNote: '注記',
    trustBoundary: '信頼境界',
    cause: '公表された原因',
    impact: '影響',
    response: '対応',
    takeaway: '教訓',
    sourcesLabel: '出典',
    lessonsLabel: '関連教材',
    viewCase: '事故ケースを見る',
    backToCases: '事故ケース一覧へ',
    eventBadge: (count: number) => `関連組織 ${count} 社`,
    singleEvent: '単独の事故',
    eventIdLabel: 'イベント ID',
    notRanking: '安全性や責任の順位付けではありません。',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    cases: 'Incident cases',
    kicker: 'Real incidents / cross-company comparison',
    title: 'Compare similar real incidents across companies',
    summary:
      'Compare incident kind, trust boundary, published cause, impact, response and lessons across companies. Organizations linked as the same event, such as a vendor and its customers, are grouped together, and counts, units, periods and confirmed/estimated/unknown status are shown explicitly.',
    meta: (incidents: number, events: number) => `${incidents} incidents / ${events} events`,
    noticeTitle: 'How to read this, and its limits',
    notice:
      'This comparison covers only the incidents collected on this site. It does not rank companies by safety or responsibility. Counts, units, periods and aggregation definitions differ by incident, so do not compare them as simple magnitudes; check each note and source. Confirmed, estimated and unknown status is shown explicitly, and unknown items are not filled in by guesswork.',
    filterTitle: 'Filters',
    kindLabel: 'Kind',
    allKinds: 'All',
    roleLabel: 'Role',
    allRoles: 'All',
    lessonLabel: 'Related lesson',
    allLessons: 'All lessons',
    eventLabel: 'Event',
    allEvents: 'All events',
    reset: 'Clear filters',
    result: (shown: number, total: number, shownEvents: number, totalEvents: number) =>
      `${shown} incidents / ${shownEvents} events shown (${total} incidents / ${totalEvents} events collected)`,
    eventsTitle: 'Comparison by event',
    eventsLead:
      'Organizations linked as the same event are grouped together. A vendor and its customers are not counted twice as separate incidents.',
    empty: 'No incidents match the filters. Change the filters and try again.',
    tableTitle: 'Cross-company comparison table',
    tableLead: 'Key fields for each incident. The table scrolls horizontally.',
    colOrganization: 'Organization',
    colKind: 'Kind',
    colRole: 'Role',
    colTrustBoundary: 'Trust boundary',
    colCause: 'Published cause',
    colImpact: 'Impact (count, unit, period, status)',
    colResponse: 'Response',
    colTakeaway: 'Lesson',
    colSources: 'Sources',
    colLessons: 'Related lessons',
    impactCount: 'Count',
    impactUnit: 'Unit',
    impactPeriod: 'Period',
    impactStatus: 'Status',
    impactNote: 'Note',
    trustBoundary: 'Trust boundary',
    cause: 'Published cause',
    impact: 'Impact',
    response: 'Response',
    takeaway: 'Lesson',
    sourcesLabel: 'Sources',
    lessonsLabel: 'Related lessons',
    viewCase: 'View incident case',
    backToCases: 'Back to incident cases',
    eventBadge: (count: number) => `${count} related organizations`,
    singleEvent: 'Single incident',
    eventIdLabel: 'Event ID',
    notRanking: 'This is not a ranking of safety or responsibility.',
  },
} as const;

export function IncidentCrossComparePage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseIncidentCompareFilters(searchParams), [searchParams]);

  const update = (patch: Partial<IncidentCompareFilters>) => {
    const next = { ...filters, ...patch };
    setSearchParams(incidentCompareFiltersToParams(next), { replace: true });
  };

  const lessons = useMemo(() => compareLessonOptions(REAL_INCIDENTS), []);
  const eventOptions = useMemo(() => compareEventOptions(REAL_INCIDENTS), []);
  const filtered = useMemo(
    () => sortCompareIncidents(filterCompareIncidents(REAL_INCIDENTS, filters)),
    [filters],
  );
  const groups = useMemo(() => groupIncidentsByEvent(filtered), [filtered]);
  const rows = useMemo(() => compareIncidentRows(filtered), [filtered]);
  const totalEvents = useMemo(() => eventCount(REAL_INCIDENTS), []);
  const shownEvents = useMemo(() => eventCount(filtered), [filtered]);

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
        <p className="lesson__meta">{t.meta(REAL_INCIDENTS.length, totalEvents)}</p>
        <p className="case-quiz__link">
          <Link className="btn btn--ghost" to="/cases">
            {t.backToCases}
          </Link>
        </p>
      </header>

      <section className="block" aria-labelledby="compare-notice">
        <h2 id="compare-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.noticeTitle}
        </h2>
        <div className="panel">
          <p>{t.notice}</p>
          <p>{t.notRanking}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="compare-filters">
        <h2 id="compare-filters" className="section-title">
          <span className="section-title__no">01</span>
          {t.filterTitle}
        </h2>
        <div className="case-controls">
          <div className="field">
            <label className="field__label" htmlFor="compare-kind">
              {t.kindLabel}
            </label>
            <select
              id="compare-kind"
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
            <label className="field__label" htmlFor="compare-role">
              {t.roleLabel}
            </label>
            <select
              id="compare-role"
              className="field__input"
              value={filters.role}
              onChange={(event) => update({ role: event.target.value as IncidentRole | 'all' })}
            >
              <option value="all">{t.allRoles}</option>
              {(Object.keys(INCIDENT_ROLE_LABELS) as IncidentRole[]).map((key) => (
                <option key={key} value={key}>
                  {INCIDENT_ROLE_LABELS[key][lang]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="compare-lesson">
              {t.lessonLabel}
            </label>
            <select
              id="compare-lesson"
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
            <label className="field__label" htmlFor="compare-event">
              {t.eventLabel}
            </label>
            <select
              id="compare-event"
              className="field__input"
              value={filters.event}
              onChange={(event) => update({ event: event.target.value })}
            >
              <option value="">{t.allEvents}</option>
              {eventOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label[lang]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() =>
                setSearchParams(incidentCompareFiltersToParams(EMPTY_INCIDENT_COMPARE_FILTERS), {
                  replace: true,
                })
              }
            >
              {t.reset}
            </button>
          </div>
        </div>
        <p className="case-result">
          {t.result(filtered.length, REAL_INCIDENTS.length, shownEvents, totalEvents)}
        </p>
      </section>

      <section className="block" aria-labelledby="compare-events">
        <h2 id="compare-events" className="section-title">
          <span className="section-title__no">02</span>
          {t.eventsTitle}
        </h2>
        <p className="lead">{t.eventsLead}</p>
        {groups.length === 0 ? (
          <p>{t.empty}</p>
        ) : (
          groups.map((group) => (
            <section
              key={group.eventId}
              className="case-card"
              aria-labelledby={`compare-event-${group.eventId}`}
            >
              <div className="case-card__head">
                <h3 id={`compare-event-${group.eventId}`} className="case-card__title">
                  {group.label[lang]}
                </h3>
                <span className="case-badge">
                  {group.incidents.length > 1
                    ? t.eventBadge(group.incidents.length)
                    : t.singleEvent}
                </span>
              </div>
              <p className="case-card__meta">
                {t.eventIdLabel}: <code>{group.eventId}</code>
              </p>
              {group.incidents.map((incident) => {
                const comparison = rows.find((row) => row.incident.id === incident.id)?.comparison;
                if (!comparison) return null;
                return (
                  <article
                    key={incident.id}
                    className="compare-incident"
                    aria-labelledby={`compare-incident-${incident.id}`}
                  >
                    <h4 id={`compare-incident-${incident.id}`} className="compare-incident__title">
                      <NewTabLink to={`/cases?case=${incident.id}`}>
                        {lang === 'en' ? incident.organizationEn : incident.organization}
                      </NewTabLink>
                    </h4>
                    <div className="case-card__badges">
                      <span className="case-badge">{INCIDENT_KIND_LABELS[incident.kind][lang]}</span>
                      <span className="case-badge">{INCIDENT_ROLE_LABELS[incident.role][lang]}</span>
                      <span className="case-badge">
                        {IMPACT_STATUS_LABELS[comparison.impact.status][lang]}
                      </span>
                    </div>
                    <dl className="checklist__meta">
                      <div>
                        <dt>{t.trustBoundary}</dt>
                        <dd>{comparison.trustBoundary[lang]}</dd>
                      </div>
                      <div>
                        <dt>{t.cause}</dt>
                        <dd>{incident.cause[lang]}</dd>
                      </div>
                      <div>
                        <dt>{t.impact}</dt>
                        <dd>
                          <ul className="compare-impact">
                            <li>
                              <span>{t.impactCount}</span>: {comparison.impact.count[lang]}
                            </li>
                            <li>
                              <span>{t.impactUnit}</span>: {comparison.impact.unit[lang]}
                            </li>
                            <li>
                              <span>{t.impactPeriod}</span>: {comparison.impact.period[lang]}
                            </li>
                            <li>
                              <span>{t.impactStatus}</span>:{' '}
                              {IMPACT_STATUS_LABELS[comparison.impact.status][lang]}
                            </li>
                            <li>
                              <span>{t.impactNote}</span>: {comparison.impact.note[lang]}
                            </li>
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt>{t.response}</dt>
                        <dd>{incident.response[lang]}</dd>
                      </div>
                      <div>
                        <dt>{t.takeaway}</dt>
                        <dd>{incident.takeaway[lang]}</dd>
                      </div>
                    </dl>
                    <p className="case-card__sub">{t.sourcesLabel}</p>
                    <ul className="case-sources">
                      {incident.sources.map((source) => (
                        <li key={source.url}>
                          <time dateTime={source.date}>{source.date}</time>
                          <a href={source.url} target="_blank" rel="noreferrer">
                            {source.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <p className="case-card__sub">{t.lessonsLabel}</p>
                    <ul className="case-sources">
                      {[incident.primaryLesson, ...incident.relatedLessons].map((slug) => (
                        <li key={slug}>
                          <NewTabLink to={`/lessons/${slug}`}>{lessonLabel(slug, lang)}</NewTabLink>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </section>
          ))
        )}
      </section>

      <section className="block" aria-labelledby="compare-table">
        <h2 id="compare-table" className="section-title">
          <span className="section-title__no">03</span>
          {t.tableTitle}
        </h2>
        <p className="lead">{t.tableLead}</p>
        {rows.length === 0 ? (
          <p>{t.empty}</p>
        ) : (
          <div className="table-wrap">
            <table className="matrix compare-table">
              <thead>
                <tr>
                  <th scope="col">{t.colOrganization}</th>
                  <th scope="col">{t.colKind}</th>
                  <th scope="col">{t.colRole}</th>
                  <th scope="col">{t.colTrustBoundary}</th>
                  <th scope="col">{t.colCause}</th>
                  <th scope="col">{t.colImpact}</th>
                  <th scope="col">{t.colResponse}</th>
                  <th scope="col">{t.colTakeaway}</th>
                  <th scope="col">{t.colSources}</th>
                  <th scope="col">{t.colLessons}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ incident, comparison }) => (
                  <tr key={incident.id}>
                    <th scope="row">
                      <NewTabLink to={`/cases?case=${incident.id}`}>
                        {lang === 'en' ? incident.organizationEn : incident.organization}
                      </NewTabLink>
                    </th>
                    <td>{INCIDENT_KIND_LABELS[incident.kind][lang]}</td>
                    <td>{INCIDENT_ROLE_LABELS[incident.role][lang]}</td>
                    <td>{comparison.trustBoundary[lang]}</td>
                    <td>{incident.cause[lang]}</td>
                    <td>
                      <div>{comparison.impact.count[lang]}</div>
                      <div>
                        {t.impactUnit}: {comparison.impact.unit[lang]}
                      </div>
                      <div>
                        {t.impactPeriod}: {comparison.impact.period[lang]}
                      </div>
                      <div>
                        {t.impactStatus}: {IMPACT_STATUS_LABELS[comparison.impact.status][lang]}
                      </div>
                      <div>{comparison.impact.note[lang]}</div>
                    </td>
                    <td>{incident.response[lang]}</td>
                    <td>{incident.takeaway[lang]}</td>
                    <td>
                      <ul className="compare-table__links">
                        {incident.sources.map((source) => (
                          <li key={source.url}>
                            <a href={source.url} target="_blank" rel="noreferrer">
                              {source.publisher}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <ul className="compare-table__links">
                        {[incident.primaryLesson, ...incident.relatedLessons].map((slug) => (
                          <li key={slug}>
                            <NewTabLink to={`/lessons/${slug}`}>{lessonLabel(slug, lang)}</NewTabLink>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </article>
  );
}
