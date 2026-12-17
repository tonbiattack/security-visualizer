import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  CASE_STUDIES,
  INCIDENT_KIND_LABELS,
  INCIDENT_ROLE_LABELS,
  LESSON_RELATION_LABELS,
  REAL_INCIDENTS,
  lessonsForIncident,
  type IncidentKind,
} from '../data/cases';
import {
  CASE_SORTS,
  caseHref,
  filterCases,
  filtersToParams,
  organizationOptions,
  parseCaseFilters,
  sortCases,
  todayIso,
  type CaseFilters,
  type CaseSort,
} from '../lib/caseSearch';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';
import { IncidentDiagram } from '../components/IncidentDiagram';
import { INCIDENT_LESSON_TAGS, LESSON_TAG_BASIS_LABELS, tagsForIncident } from '../data/incidentLessonTags';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    practice: '実務で使う',
    title: '事故ケース',
    kicker: '実務 / 公開情報',
    heading: '事故ケース — 実在事例と学習シナリオ',
    summary:
      '実在の事故は、企業・当局の一次資料に基づいて、確認できたことと不明なことを分けて整理します。一般化された学習シナリオは、実在の個別事故とは区別して掲載します。',
    meta: (real: number, generalized: number) => `実在事例 ${real} 件 / 一般化シナリオ ${generalized} 件`,
    quizLink: 'ケーススタディクイズ（15 問）を始める',
    noticeTitle: '読み方と限界',
    notice:
      '実在事例は、公表資料に書かれた事実だけを載せています。原因・侵入経路・悪用の有無が公表されていない場合は「不明」と明示し、推測で補いません。組織名は被害・提供元・委託先の役割を区別して表記し、責任や過失を推測しません。リンクは公開時点のものです。',
    realTitle: '実在事例',
    realLead:
      '企業・ベンダー・当局の公式発表を出典にしています。日付は「発生・検知・公表・最終確認」を区別し、各事例の確認日を記載しています。発生日が不明な事例は、日付の絞り込みでは除外されます。',
    searchLabel: '組織名・教材・キーワードで検索',
    searchPlaceholder: '例: 委託先 / cloud / 1Password',
    orgLabel: '企業・組織',
    allOrgs: 'すべての組織',
    dateLabel: '発生日の範囲',
    fromLabel: '開始',
    toLabel: '終了',
    recentLabel: '直近',
    recent30: '30日',
    recent90: '90日',
    recentAll: '全期間',
    kindLabel: '種別',
    allKinds: 'すべて',
    sortLabel: '並び順',
    sorts: {
      'disclosed-desc': '公表日の新しい順',
      'disclosed-asc': '公表日の古い順',
      'occurred-desc': '発生日の新しい順',
      'occurred-asc': '発生日の古い順',
    } as Record<CaseSort, string>,
    reset: '条件をクリア',
    result: (shown: number, total: number) => `${shown} 件を表示（実在事例 全 ${total} 件）`,
    excluded: (count: number) =>
      `発生日が不明な ${count} 件は、日付の絞り込みでは表示していません。「全期間」にすると確認できます。`,
    occurred: '発生日',
    occurredUnknown: '発生日: 不明（公表資料で確認できず）',
    empty: '条件に合う実在事例がありません。検索語・組織・期間を変えてください。',
    org: '組織',
    role: '役割',
    kind: '種別',
    affected: '影響（公表されている範囲）',
    confirmed: '確認できたこと',
    unknown: '不明なこと',
    cause: '公表されている原因',
    response: '対応',
    takeaway: '持ち帰る判断',
    diagram: '構成図',
    timeline: '時系列（公表資料に基づく）',
    sources: '出典',
    primary: '一次資料',
    secondary: '補助資料',
    lesson: '対応する教材:',
    primaryLesson: '主教材',
    relatedLesson: '関連教材',
    checked: '最終確認',
    share: 'この事例のリンク',
    copied: 'リンクをコピーしました',
    generalTitle: '一般化された学習シナリオ',
    generalLead:
      'こちらは特定の企業・時期の事故ではありません。公的資料で一般的に説明されている「型」を、教材と対応づけたものです。実在事例とは混ぜていません。',
    whatHappened: '何が起きたか',
    whyItHappened: 'なぜ起きたか',
    source: '出典:',
    feedTitle: '更新の購読',
    feedJa: 'RSS（日本語）',
    feedEn: 'RSS（English）',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    practice: 'Use it at work',
    title: 'Incident cases',
    kicker: 'Practice / public information',
    heading: 'Incident cases — real incidents and learning scenarios',
    summary:
      'Real incidents are organised from primary sources published by companies and authorities, separating what is confirmed from what is unknown. Generalised learning scenarios are kept separate from real incidents.',
    meta: (real: number, generalized: number) => `${real} real incidents / ${generalized} learning scenarios`,
    quizLink: 'Try the case study quiz (15 questions)',
    noticeTitle: 'How to read this, and its limits',
    notice:
      'Real incidents contain only facts stated in published material. When the cause, intrusion path or misuse is not published, the entry says “unknown” instead of guessing. Organizations are labeled by role (affected, provider, customer), without inferring fault. Links were valid when checked.',
    realTitle: 'Real incidents',
    realLead:
      'Sources are official statements from companies, vendors and authorities. Dates distinguish occurrence, detection, disclosure and last check, and each entry records when it was last verified. Incidents without a confirmed occurrence date are excluded when filtering by date.',
    searchLabel: 'Search by organization, lesson or keyword',
    searchPlaceholder: 'e.g. vendor / cloud / 1Password',
    orgLabel: 'Company or organization',
    allOrgs: 'All organizations',
    dateLabel: 'Occurrence date range',
    fromLabel: 'From',
    toLabel: 'To',
    recentLabel: 'Last',
    recent30: '30 days',
    recent90: '90 days',
    recentAll: 'All time',
    kindLabel: 'Category',
    allKinds: 'All',
    sortLabel: 'Sort',
    sorts: {
      'disclosed-desc': 'Newest disclosure first',
      'disclosed-asc': 'Oldest disclosure first',
      'occurred-desc': 'Newest occurrence first',
      'occurred-asc': 'Oldest occurrence first',
    } as Record<CaseSort, string>,
    reset: 'Clear filters',
    result: (shown: number, total: number) => `${shown} shown (of ${total} real incidents)`,
    excluded: (count: number) =>
      `${count} incident(s) with no confirmed occurrence date are not shown while a date range is active. Choose “All time” to see them.`,
    occurred: 'Occurred',
    occurredUnknown: 'Occurred: unknown (not confirmed in published material)',
    empty: 'No real incident matches. Try another keyword, organization or period.',
    org: 'Organization',
    role: 'Role',
    kind: 'Category',
    affected: 'Impact (as published)',
    confirmed: 'Confirmed',
    unknown: 'Unknown',
    cause: 'Published cause',
    response: 'Response',
    takeaway: 'What to take away',
    diagram: 'Diagram',
    timeline: 'Timeline (based on published material)',
    sources: 'Sources',
    primary: 'Primary',
    secondary: 'Secondary',
    lesson: 'Related lesson:',
    primaryLesson: 'Primary lesson',
    relatedLesson: 'Related lesson',
    checked: 'Last checked',
    share: 'Link to this case',
    copied: 'Link copied',
    generalTitle: 'Generalised learning scenarios',
    generalLead:
      'These are not incidents of a specific company or date. They map patterns described in public material to lessons, and are kept separate from the real incidents.',
    whatHappened: 'What happened',
    whyItHappened: 'Why it happened',
    source: 'Source:',
    feedTitle: 'Subscribe to updates',
    feedJa: 'RSS (Japanese)',
    feedEn: 'RSS (English)',
  },
};

export function CasesPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseCaseFilters(params), [params]);
  const [copiedId, setCopiedId] = useState('');

  const today = todayIso();
  const organizations = useMemo(() => organizationOptions(REAL_INCIDENTS), []);
  const result = useMemo(() => {
    const filtered = filterCases(REAL_INCIDENTS, filters, today);
    return { ...filtered, items: sortCases(filtered.items, filters.sort) };
  }, [filters, today]);

  useEffect(() => {
    if (!filters.caseId) return;
    const target = document.getElementById(`incident-${filters.caseId}`);
    if (!target) return;
    target.scrollIntoView?.({ block: 'start' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }, [filters.caseId]);

  const paramsRef = useRef(params);
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  const update = (patch: Partial<CaseFilters>) => {
    // 連続操作（開始・終了の続けて入力など）で前の更新が消えないよう、直前の URL を基準にまとめる。
    // useSearchParams の関数更新は描画時点の location を参照するため、連続操作では ref で最新を保つ。
    const next = filtersToParams({ ...parseCaseFilters(paramsRef.current), ...patch });
    paramsRef.current = next;
    setParams(next, { replace: true });
  };

  const reset = () => {
    const next = new URLSearchParams();
    paramsRef.current = next;
    setParams(next, { replace: true });
  };

  async function copyLink(id: string) {
    const url = `${window.location.origin}${window.location.pathname}#${caseHref(id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(''), 2000);
    } catch {
      setCopiedId('');
    }
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.title}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.heading}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(REAL_INCIDENTS.length, CASE_STUDIES.length)}</p>
        <p className="case-quiz__link">
          <Link className="btn" to="/cases/quiz">
            {t.quizLink}
          </Link>{' '}
          <Link className="btn btn--ghost" to="/cases/compare">
            {lang === 'en' ? 'Virtual before / after from an incident' : '事故から学ぶ仮想 Before / After'}
          </Link>{' '}
          <Link className="btn btn--ghost" to="/cases/lessons">
            {lang === 'en' ? 'Lesson tags across incidents' : '事故の教訓タグから横断学習'}
          </Link>{' '}
          <Link className="btn btn--ghost" to="/cases/timeline">
            {lang === 'en' ? 'Chronology of real incidents' : '実在事故の年代別年表'}
          </Link>{' '}
          <Link className="btn btn--ghost" to="/cases/compare-incidents">
            {lang === 'en' ? 'Compare similar incidents across companies' : '同種の実在事故を企業横断で比較'}
          </Link>{' '}
          <Link className="btn btn--ghost" to="/sources">
            {lang === 'en' ? 'Update operations' : '更新運用'}
          </Link>
        </p>
      </header>

      <section className="block" aria-labelledby="cases-notice">
        <h2 id="cases-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.noticeTitle}
        </h2>
        <div className="panel">
          <p>{t.notice}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="cases-real">
        <h2 id="cases-real" className="section-title">
          <span className="section-title__no">01</span>
          {t.realTitle}
        </h2>
        <p className="lead">{t.realLead}</p>

        <div className="case-controls">
          <div className="field">
            <label className="field__label" htmlFor="case-search">
              {t.searchLabel}
            </label>
            <input
              id="case-search"
              className="field__input"
              type="search"
              value={filters.query}
              placeholder={t.searchPlaceholder}
              onChange={(event) => update({ query: event.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="case-org">
              {t.orgLabel}
            </label>
            <select
              id="case-org"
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
            <label className="field__label" htmlFor="case-kind">
              {t.kindLabel}
            </label>
            <select
              id="case-kind"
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
            <label className="field__label" htmlFor="case-sort">
              {t.sortLabel}
            </label>
            <select
              id="case-sort"
              className="field__input"
              value={filters.sort}
              onChange={(event) => update({ sort: event.target.value as CaseSort })}
            >
              {CASE_SORTS.map((sort) => (
                <option key={sort} value={sort}>
                  {t.sorts[sort]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <span className="field__label">{t.dateLabel}</span>
            <div className="case-dates">
              <label className="visually-hidden" htmlFor="case-from">
                {t.fromLabel}
              </label>
              <input
                id="case-from"
                className="field__input"
                type="date"
                value={filters.from}
                max={filters.to || undefined}
                onChange={(event) => update({ from: event.target.value, recentDays: 0 })}
              />
              <span aria-hidden="true">—</span>
              <label className="visually-hidden" htmlFor="case-to">
                {t.toLabel}
              </label>
              <input
                id="case-to"
                className="field__input"
                type="date"
                value={filters.to}
                min={filters.from || undefined}
                onChange={(event) => update({ to: event.target.value, recentDays: 0 })}
              />
            </div>
          </div>
          <div className="field">
            <span className="field__label">{t.recentLabel}</span>
            <div className="case-recent" role="group" aria-label={t.recentLabel}>
              {[
                { days: 30, label: t.recent30 },
                { days: 90, label: t.recent90 },
              ].map((option) => (
                <button
                  key={option.days}
                  type="button"
                  className="btn"
                  aria-pressed={filters.recentDays === option.days}
                  onClick={() => update({ recentDays: option.days, from: '', to: '' })}
                >
                  {option.label}
                </button>
              ))}
              <button
                type="button"
                className="btn"
                aria-pressed={filters.recentDays === 0 && !filters.from && !filters.to}
                onClick={() => update({ recentDays: 0, from: '', to: '' })}
              >
                {t.recentAll}
              </button>
            </div>
          </div>

        </div>

        <div className="case-summary">
          <p className="case-result" role="status">
            {t.result(result.items.length, REAL_INCIDENTS.length)}
          </p>
          <button type="button" className="btn case-reset" onClick={reset}>
            {t.reset}
          </button>
        </div>
        {result.excludedUnknownDate > 0 ? (
          <p className="case-hint">{t.excluded(result.excludedUnknownDate)}</p>
        ) : null}

        {result.items.length === 0 ? <p className="panel">{t.empty}</p> : null}

        {result.items.map((incident) => (
          <section
            key={incident.id}
            id={`incident-${incident.id}`}
            className={`case-card${filters.caseId === incident.id ? ' case-card--focus' : ''}`}
            aria-labelledby={`case-${incident.id}`}
          >
            <div className="case-card__head">
              <h3 id={`case-${incident.id}`} className="case-card__title">
                {lang === 'en' ? incident.organizationEn : incident.organization}
              </h3>
              <p className="case-card__badges">
                <span className="case-badge case-badge--real">{lang === 'en' ? 'Real incident' : '実在事例'}</span>
                <span className="case-badge">{INCIDENT_KIND_LABELS[incident.kind][lang]}</span>
                <span className="case-badge">{INCIDENT_ROLE_LABELS[incident.role][lang]}</span>
              </p>
            </div>
            <p className="case-card__dates">
              {incident.occurredOn ? (
                <>
                  <span>
                    {t.occurred}: <time dateTime={incident.occurredOn}>{incident.occurredOn}</time>
                  </span>
                  <span>
                    {t.checked}: <time dateTime={incident.lastChecked}>{incident.lastChecked}</time>
                  </span>
                </>
              ) : (
                <span>{t.occurredUnknown}</span>
              )}
            </p>
            <dl className="checklist__meta">
              <div>
                <dt>{t.affected}</dt>
                <dd>{incident.affected[lang]}</dd>
              </div>
              <div>
                <dt>{t.confirmed}</dt>
                <dd>{incident.confirmed[lang]}</dd>
              </div>
              <div>
                <dt>{t.unknown}</dt>
                <dd>{incident.unknown[lang]}</dd>
              </div>
              <div>
                <dt>{t.cause}</dt>
                <dd>{incident.cause[lang]}</dd>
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

            {incident.diagram ? (
              <>
                <p className="case-card__sub">{t.diagram}</p>
                <IncidentDiagram diagram={incident.diagram} sources={incident.sources} />
              </>
            ) : null}

            <p className="case-card__sub">{t.timeline}</p>
            <ol className="case-timeline">
              {incident.timeline.map((entry, index) => (
                <li key={`${incident.id}-${entry.date}-${index}`}>
                  <time dateTime={entry.date}>{entry.date}</time>
                  <span>{entry[lang]}</span>
                </li>
              ))}
            </ol>

            <p className="checklist__links">
              {t.lesson}{' '}
              {lessonsForIncident(incident).map((entry, index) => (
                <span key={entry.slug}>
                  {index > 0 ? ' / ' : null}
                  <span>{entry.role === 'primary' ? t.primaryLesson : t.relatedLesson}</span>:{' '}
                  <NewTabLink to={`/lessons/${entry.slug}`}>{lessonLabel(entry.slug, lang)}</NewTabLink>{' '}
                  <span className="case-badge">{LESSON_RELATION_LABELS[entry.relation.type][lang]}</span>
                </span>
              ))}
              <button type="button" className="case-link" onClick={() => copyLink(incident.id)}>
                {copiedId === incident.id ? t.copied : t.share}
              </button>
              <NewTabLink className="case-link" to={caseHref(incident.id)}>
                #{incident.id}
              </NewTabLink>
            </p>
            <p className="checklist__links">
              {lang === 'en' ? 'Lesson tags:' : '教訓タグ:'}{' '}
              {tagsForIncident(incident.id).map((link, index) => {
                const tag = INCIDENT_LESSON_TAGS.find((entry) => entry.id === link.tagId);
                return (
                  <span key={link.tagId}>
                    {index > 0 ? ' / ' : null}
                    <NewTabLink to={`/cases/lessons#${link.tagId}`}>{tag?.label[lang] ?? link.tagId}</NewTabLink>{' '}
                    <span className="case-badge">{LESSON_TAG_BASIS_LABELS[link.basis][lang]}</span>
                  </span>
                );
              })}
            </p>
            <ul className="case-sources">
              {incident.sources.map((source) => (
                <li key={source.url}>
                  <span className="case-badge">{source.kind === 'primary' ? t.primary : t.secondary}</span>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.publisher}: {source.title}
                  </a>{' '}
                  <time dateTime={source.date}>{source.date}</time>
                </li>
              ))}
            </ul>
            <p className="case-card__checked">
              {t.checked}: <time dateTime={incident.lastChecked}>{incident.lastChecked}</time>
            </p>
          </section>
        ))}
      </section>

      <section className="block" aria-labelledby="cases-general">
        <h2 id="cases-general" className="section-title">
          <span className="section-title__no">02</span>
          {t.generalTitle}
        </h2>
        <p className="lead">{t.generalLead}</p>
        {CASE_STUDIES.map((entry, index) => {
          const text = lang === 'en' ? entry.en : entry;
          return (
            <section key={entry.id} className="case-card" aria-labelledby={`scenario-${entry.id}`}>
              <h3 id={`scenario-${entry.id}`} className="case-card__title">
                <span className="case-card__index">{String(index + 1).padStart(2, '0')}</span> {text.title}
              </h3>
              <p className="case-card__badges">
                <span className="case-badge">{lang === 'en' ? 'Generalised scenario' : '一般化シナリオ'}</span>
              </p>
              <dl className="checklist__meta">
                <div>
                  <dt>{t.whatHappened}</dt>
                  <dd>{text.whatHappened}</dd>
                </div>
                <div>
                  <dt>{t.whyItHappened}</dt>
                  <dd>{text.whyItHappened}</dd>
                </div>
                <div>
                  <dt>{t.confirmed}</dt>
                  <dd>{text.confirmed}</dd>
                </div>
                <div>
                  <dt>{t.unknown}</dt>
                  <dd>{text.unknown}</dd>
                </div>
                <div>
                  <dt>{t.takeaway}</dt>
                  <dd>{text.takeaway}</dd>
                </div>
              </dl>
              <p className="checklist__links">
                {t.lesson} <NewTabLink to={`/lessons/${entry.lessonSlug}`}>{lessonLabel(entry.lessonSlug)}</NewTabLink>
                {entry.sources.map((source) => (
                  <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                    {t.source} {source.label}
                  </a>
                ))}
              </p>
            </section>
          );
        })}
      </section>

      <p className="case-feed">
        {t.feedTitle}: <a href="/feed.xml">{t.feedJa}</a>
        <span aria-hidden="true"> / </span>
        <a href="/feed-en.xml">{t.feedEn}</a>
      </p>
    </article>
  );
}
