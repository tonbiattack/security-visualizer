import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CASE_STUDIES,
  INCIDENT_KIND_LABELS,
  INCIDENT_ROLE_LABELS,
  REAL_INCIDENTS,
  filterIncidents,
  type IncidentKind,
} from '../data/cases';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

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
    noticeTitle: '読み方と限界',
    notice:
      '実在事例は、公表資料に書かれた事実だけを載せています。原因・侵入経路・悪用の有無が公表されていない場合は「不明」と明示し、推測で補いません。組織名は被害・提供元・委託先の役割を区別して表記し、責任や過失を推測しません。リンクは公開時点のものです。',
    realTitle: '実在事例',
    realLead:
      '企業・ベンダー・当局の公式発表を出典にしています。日付は「発生・検知・公表・最終確認」を区別し、各事例の確認日を記載しています。',
    searchLabel: '組織名・教材・キーワードで検索',
    searchPlaceholder: '例: 委託先 / cloud / 1Password',
    kindLabel: '種別',
    allKinds: 'すべて',
    sortLabel: '並び順',
    sortNewest: '公表日の新しい順',
    sortOldest: '公表日の古い順',
    empty: '条件に合う実在事例がありません。検索語や種別を変えてください。',
    org: '組織',
    role: '役割',
    kind: '種別',
    affected: '影響（公表されている範囲）',
    confirmed: '確認できたこと',
    unknown: '不明なこと',
    cause: '公表されている原因',
    response: '対応',
    takeaway: '持ち帰る判断',
    timeline: '時系列（公表資料に基づく）',
    sources: '出典',
    primary: '一次資料',
    secondary: '補助資料',
    lesson: '対応する教材:',
    checked: '最終確認',
    generalTitle: '一般化された学習シナリオ',
    generalLead:
      'こちらは特定の企業・時期の事故ではありません。公的資料で一般的に説明されている「型」を、教材と対応づけたものです。実在事例とは混ぜていません。',
    whatHappened: '何が起きたか',
    whyItHappened: 'なぜ起きたか',
    source: '出典:',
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
    noticeTitle: 'How to read this, and its limits',
    notice:
      'Real incidents contain only facts stated in published material. When the cause, intrusion path or misuse is not published, the entry says “unknown” instead of guessing. Organisations are labelled by role (affected, provider, customer), without inferring fault. Links were valid when checked.',
    realTitle: 'Real incidents',
    realLead:
      'Sources are official statements from companies, vendors and authorities. Dates distinguish occurrence, detection, disclosure and last check, and each entry records when it was last verified.',
    searchLabel: 'Search by organisation, lesson or keyword',
    searchPlaceholder: 'e.g. vendor / cloud / 1Password',
    kindLabel: 'Category',
    allKinds: 'All',
    sortLabel: 'Sort',
    sortNewest: 'Newest disclosure first',
    sortOldest: 'Oldest disclosure first',
    empty: 'No real incident matches. Try another keyword or category.',
    org: 'Organisation',
    role: 'Role',
    kind: 'Category',
    affected: 'Impact (as published)',
    confirmed: 'Confirmed',
    unknown: 'Unknown',
    cause: 'Published cause',
    response: 'Response',
    takeaway: 'What to take away',
    timeline: 'Timeline (based on published material)',
    sources: 'Sources',
    primary: 'Primary',
    secondary: 'Secondary',
    lesson: 'Related lesson:',
    checked: 'Last checked',
    generalTitle: 'Generalised learning scenarios',
    generalLead:
      'These are not incidents of a specific company or date. They map patterns described in public material to lessons, and are kept separate from the real incidents.',
    whatHappened: 'What happened',
    whyItHappened: 'Why it happened',
    source: 'Source:',
  },
};

export function CasesPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<IncidentKind | 'all'>('all');
  const [newestFirst, setNewestFirst] = useState(true);

  const incidents = useMemo(() => {
    const filtered = filterIncidents(REAL_INCIDENTS, query, kind);
    return [...filtered].sort((a, b) => {
      const order = a.disclosedOn.localeCompare(b.disclosedOn);
      return newestFirst ? -order : order;
    });
  }, [query, kind, newestFirst]);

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
              value={query}
              placeholder={t.searchPlaceholder}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="case-kind">
              {t.kindLabel}
            </label>
            <select
              id="case-kind"
              className="field__input"
              value={kind}
              onChange={(event) => setKind(event.target.value as IncidentKind | 'all')}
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
              value={newestFirst ? 'new' : 'old'}
              onChange={(event) => setNewestFirst(event.target.value === 'new')}
            >
              <option value="new">{t.sortNewest}</option>
              <option value="old">{t.sortOldest}</option>
            </select>
          </div>
        </div>

        {incidents.length === 0 ? (
          <p className="panel" role="status">
            {t.empty}
          </p>
        ) : null}

        {incidents.map((incident) => (
          <section key={incident.id} id={`incident-${incident.id}`} className="case-card" aria-labelledby={`case-${incident.id}`}>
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

            <p className="case-card__sub">{t.timeline}</p>
            <ol className="case-timeline">
              {incident.timeline.map((entry) => (
                <li key={`${incident.id}-${entry.date}`}>
                  <time dateTime={entry.date}>{entry.date}</time>
                  <span>{entry[lang]}</span>
                </li>
              ))}
            </ol>

            <p className="checklist__links">
              {t.lesson} <Link to={`/lessons/${incident.primaryLesson}`}>{lessonLabel(incident.primaryLesson)}</Link>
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
                {t.lesson} <Link to={`/lessons/${entry.lessonSlug}`}>{lessonLabel(entry.lessonSlug)}</Link>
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
    </article>
  );
}
