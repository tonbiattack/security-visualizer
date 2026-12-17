import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { INCIDENT_BEFORE_AFTERS, type IncidentBeforeAfter } from '../data/incidentBeforeAfters';
import { REAL_INCIDENTS, lessonsForIncident } from '../data/cases';
import { DEFENSE_EN } from '../data/practice/defenses';
import { ARCH_STATUS_META, ARCH_STATUS_META_EN } from '../data/practice/architecture';
import {
  CHANGE_META,
  CHANGE_META_EN,
  compareDesign,
  compareToMarkdown,
  type CompareResult,
  type DesignSnapshot,
} from '../lib/compare';
import { useShell } from '../lib/lang';
import {
  AUTH_LABEL,
  AUTH_LABEL_EN,
  DB_LABEL,
  DB_LABEL_EN,
  EXPOSURE_LABEL,
  EXPOSURE_LABEL_EN,
  NETWORK_LABEL,
  NETWORK_LABEL_EN,
  RULES_VERSION,
  TRI_LABEL,
  TRI_LABEL_EN,
  lessonLabel,
} from '../lib/review';
import type { ArchStatus } from '../lib/practice';

const ORDER = ['fixed', 'reduced-reach', 'limited-impact', 'detection-only', 'worsened', 'unknown', 'unchanged'] as const;

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    practice: '実務で使う',
    cases: '事故ケース',
    crumb: '事故から学ぶ仮想 Before / After',
    kicker: '実務 / 事故ケース / 仮想対策比較',
    title: '事故から学ぶ仮想対策の Before / After 比較',
    summary:
      '公開情報から読み取れる事故の事実を出典つきで確認したうえで、教材用の架空の構成に置き換え、対策前後を同じ判定ロジックで比較します。実際に採用された対策と、この画面の仮想対策は別物です。',
    meta: (count: number, version: string) => `${count} ケース / ルール版 ${version}`,
    selectLabel: '取り上げる事故',
    noticeTitle: 'この画面の読み方',
    notice:
      '各ケースは「1. 実事故で公表された事実」と「2. 教材上の仮想モデル」に分けて表示します。仮想モデルの Before / After は実際の構成・対策ではなく、この比較で「この対策で当該事故を防げた」と断定するものではありません。原因・侵入経路が非公表の事故は、そのまま不明として残します。',
    sectionFacts: '実事故で公表された事実（一次資料に基づく）',
    factsSource: '出典',
    factsPrimary: '一次資料',
    factsSecondary: '補助資料',
    factsChecked: '最終確認',
    factsAffected: '影響（公表されている範囲）',
    factsConfirmed: '確認できたこと',
    factsUnknown: '不明なこと',
    factsCause: '公表されている原因',
    factsResponse: '対応',
    factsReadCase: '事故ケースの全文を読む',
    sectionModel: '教材上の仮想モデル（実在の構成ではない）',
    theme: '学習テーマ',
    model: '実事故からの置き換え方',
    fictional: '実事故との違い・限界',
    unmodeled: 'この比較の入力軸で表せない対策・確認',
    sectionCompare: '仮想モデルの Before / After 比較',
    before: 'Before（仮想）',
    after: 'After（仮想）',
    snapshot: '入力した条件',
    axes: [
      ['rootCause', '根本原因の解消'],
      ['reachability', '到達可能性の低減'],
      ['impact', '被害範囲の制限'],
      ['detection', '検知のみ'],
    ] as ReadonlyArray<[keyof CompareResult['axes'], string]>,
    none: '該当なし',
    recoveryTitle: '復旧（比較エンジンは採点しない）',
    recovery: 'この事故の復旧と仮想モデルの扱い',
    residualTitle: '残存リスク',
    residual: '比較結果から残るリスク',
    checksTitle: '追加確認事項',
    checks: '次に確認すること',
    checksCase: 'このケース固有の確認',
    unknownsTitle: (count: number) => `不明の入力: ${count} 件`,
    unknownsBody: '不明が残るテーマは「判定できない」として扱っています。安全側の結論には使っていません。',
    limits: '比較の限界',
    changesTitle: '仮想対策の中身',
    topicsTitle: 'テーマ別の判定',
    topicLesson: '関連教材',
    topicStatus: '到達区分',
    defensePrefix: '対策: ',
    defenseNone: '対策: なし',
    quiz: '事故ケーススタディクイズへ',
    practiceBack: '実務で使う道具へ戻る',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    practice: 'Practice',
    cases: 'Incident cases',
    crumb: 'Virtual before / after from incidents',
    kicker: 'Practice / incident cases / virtual comparison',
    title: 'Virtual before / after comparison from real incidents',
    summary:
      'First read the published facts of an incident with sources, then map them to a fictional learning model and compare the before and after with the same decision logic. The measures recorded in the incident and the virtual measures on this page are separate things.',
    meta: (count: number, version: string) => `${count} cases / rules version ${version}`,
    selectLabel: 'Incident to study',
    noticeTitle: 'How to read this page',
    notice:
      'Each case separates “1. facts published about the real incident” from “2. the fictional learning model”. The virtual before / after is not the real architecture or response, and this comparison does not claim that the measure would have prevented the incident. Where the cause or intrusion path is not published, it stays unknown.',
    sectionFacts: 'Facts published about the real incident (from primary sources)',
    factsSource: 'Sources',
    factsPrimary: 'Primary',
    factsSecondary: 'Secondary',
    factsChecked: 'Last checked',
    factsAffected: 'Impact (as published)',
    factsConfirmed: 'Confirmed',
    factsUnknown: 'Unknown',
    factsCause: 'Published cause',
    factsResponse: 'Response',
    factsReadCase: 'Read the full incident case',
    sectionModel: 'Fictional learning model (not the real architecture)',
    theme: 'Learning theme',
    model: 'How the incident is recast',
    fictional: 'Differences from the incident and limits',
    unmodeled: 'Measures and checks this model cannot express',
    sectionCompare: 'Virtual before / after comparison',
    before: 'Before (virtual)',
    after: 'After (virtual)',
    snapshot: 'Inputs',
    axes: [
      ['rootCause', 'Root cause removed'],
      ['reachability', 'Reachability reduced'],
      ['impact', 'Impact limited'],
      ['detection', 'Detection only'],
    ] as ReadonlyArray<[keyof CompareResult['axes'], string]>,
    none: 'None',
    recoveryTitle: 'Recovery (not scored by the comparison engine)',
    recovery: 'Recovery in the incident and how the model treats it',
    residualTitle: 'Residual risk',
    residual: 'Risk remaining from the comparison',
    checksTitle: 'Follow-up checks',
    checks: 'What to check next',
    checksCase: 'Checks specific to this case',
    unknownsTitle: (count: number) => `Unconfirmed inputs: ${count}`,
    unknownsBody: 'Topics with “unknown” inputs are treated as “cannot tell”. They are never used to claim safety.',
    limits: 'Limits of this comparison',
    changesTitle: 'What the virtual measure changes',
    topicsTitle: 'Result by topic',
    topicLesson: 'Lesson',
    topicStatus: 'Reach',
    defensePrefix: 'Measures: ',
    defenseNone: 'Measures: none',
    quiz: 'Incident case study quiz',
    practiceBack: 'Back to practice tools',
  },
};

function labelFor(snapshot: DesignSnapshot, lang: 'ja' | 'en'): { label: string; value: string }[] {
  const en = lang === 'en';
  const tri = en ? TRI_LABEL_EN : TRI_LABEL;
  const exposure = en ? EXPOSURE_LABEL_EN : EXPOSURE_LABEL;
  const auth = en ? AUTH_LABEL_EN : AUTH_LABEL;
  const network = en ? NETWORK_LABEL_EN : NETWORK_LABEL;
  const db = en ? DB_LABEL_EN : DB_LABEL;
  return [
    { label: en ? 'Exposure' : '公開範囲', value: exposure[snapshot.exposure] },
    { label: en ? 'Authentication' : '認証', value: auth[snapshot.auth] },
    { label: en ? 'Personal data' : '個人情報', value: tri[snapshot.personalData] },
    { label: en ? 'Outbound requests' : '外部通信', value: tri[snapshot.externalCalls] },
    { label: en ? 'Admin features' : '管理機能・強い権限', value: tri[snapshot.adminPath] },
    { label: en ? 'Network separation' : 'ネットワーク分離', value: network[snapshot.network] },
    { label: en ? 'WAF' : 'WAF', value: tri[snapshot.waf] },
    { label: en ? 'DB privileges' : 'DB の権限', value: db[snapshot.dbPrivilege] },
    { label: en ? 'TLS' : 'TLS', value: tri[snapshot.tls] },
  ];
}

function SnapshotList({ title, snapshot, lang }: { title: string; snapshot: DesignSnapshot; lang: 'ja' | 'en' }) {
  return (
    <div className="panel">
      <h3 className="panel__title">{title}</h3>
      <dl className="checklist__meta">
        {labelFor(snapshot, lang).map((entry) => (
          <div key={entry.label}>
            <dt>{entry.label}</dt>
            <dd>{entry.value}</dd>
          </div>
        ))}
        <div>
          <dt>{lang === 'en' ? 'Measures' : '対策'}</dt>
          <dd>
            {snapshot.defenses.length
              ? snapshot.defenses.map((defense) => DEFENSE_EN[defense]?.label ?? defense).join(lang === 'en' ? ', ' : '・')
              : lang === 'en'
                ? 'None'
                : 'なし'}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function IncidentComparePage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const en = lang === 'en';
  const [params, setParams] = useSearchParams();

  const cases = useMemo(
    () =>
      INCIDENT_BEFORE_AFTERS.map((entry) => ({
        data: entry,
        incident: REAL_INCIDENTS.find((incident) => incident.id === entry.incidentId),
      })).filter((entry): entry is { data: IncidentBeforeAfter; incident: NonNullable<typeof entry.incident> } =>
        Boolean(entry.incident),
      ),
    [],
  );

  const activeId = params.get('case') ?? cases[0]?.data.incidentId ?? '';
  const active = cases.find((entry) => entry.data.incidentId === activeId) ?? cases[0];
  const select = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('case', id);
    setParams(next, { replace: true });
  };

  if (!active) {
    return (
      <article className="about">
        <p className="panel">{en ? 'No comparison cases are available.' : '比較できるケースがありません。'}</p>
      </article>
    );
  }

  const { data, incident } = active;
  const result = compareDesign(data.before, data.after, lang);
  const markdown = compareToMarkdown(result, lang);
  const meta = en ? CHANGE_META_EN : CHANGE_META;
  const statusMeta = en ? ARCH_STATUS_META_EN : ARCH_STATUS_META;
  const statusLabel = (status: ArchStatus) => statusMeta[status]?.label ?? status;
  const lessons = lessonsForIncident(incident);

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={t.breadcrumb}>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/cases">{t.cases}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.crumb}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(cases.length, RULES_VERSION)}</p>
      </header>

      <section className="block" aria-labelledby="incident-compare-notice">
        <h2 id="incident-compare-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.noticeTitle}
        </h2>
        <div className="panel panel--warn">
          <p>{t.notice}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="incident-compare-select">
        <h2 id="incident-compare-select" className="section-title">
          <span className="section-title__no">01</span>
          {t.selectLabel}
        </h2>
        <div className="scenario-picker" role="group" aria-label={t.selectLabel}>
          {cases.map((entry) => (
            <button
              key={entry.data.incidentId}
              type="button"
              className={`scenario-tab${entry.data.incidentId === active.data.incidentId ? ' is-active' : ''}`}
              aria-pressed={entry.data.incidentId === active.data.incidentId}
              onClick={() => select(entry.data.incidentId)}
            >
              {en ? entry.incident.organizationEn : entry.incident.organization}
            </button>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="incident-compare-facts">
        <h2 id="incident-compare-facts" className="section-title">
          <span className="section-title__no">02</span>
          {t.sectionFacts}
        </h2>
        <div className="case-card">
          <h3 className="case-card__title">{en ? incident.organizationEn : incident.organization}</h3>
          <p className="case-card__sub">{t.sectionFacts}</p>
          <dl className="checklist__meta">
            <div>
              <dt>{t.factsAffected}</dt>
              <dd>{incident.affected[lang]}</dd>
            </div>
            <div>
              <dt>{t.factsConfirmed}</dt>
              <dd>{incident.confirmed[lang]}</dd>
            </div>
            <div>
              <dt>{t.factsUnknown}</dt>
              <dd>{incident.unknown[lang]}</dd>
            </div>
            <div>
              <dt>{t.factsCause}</dt>
              <dd>{incident.cause[lang]}</dd>
            </div>
            <div>
              <dt>{t.factsResponse}</dt>
              <dd>{incident.response[lang]}</dd>
            </div>
          </dl>
          <ul className="case-sources">
            {incident.sources.map((source) => (
              <li key={source.url}>
                <span className="case-badge">{source.kind === 'primary' ? t.factsPrimary : t.factsSecondary}</span>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.publisher}: {source.title}
                </a>{' '}
                <time dateTime={source.date}>{source.date}</time>
              </li>
            ))}
          </ul>
          <p className="case-card__checked">
            {t.factsChecked}: <time dateTime={incident.lastChecked}>{incident.lastChecked}</time>
          </p>
          <p className="checklist__links">
            <NewTabLink className="case-link" to={`/cases?case=${encodeURIComponent(incident.id)}`}>
              {t.factsReadCase}
            </NewTabLink>
          </p>
        </div>
      </section>

      <section className="block" aria-labelledby="incident-compare-model">
        <h2 id="incident-compare-model" className="section-title">
          <span className="section-title__no">03</span>
          {t.sectionModel}
        </h2>
        <dl className="checklist__meta">
          <div>
            <dt>{t.theme}</dt>
            <dd>{data.theme[lang]}</dd>
          </div>
          <div>
            <dt>{t.model}</dt>
            <dd>{data.model[lang]}</dd>
          </div>
          <div>
            <dt>{t.fictional}</dt>
            <dd>{data.fictional[lang]}</dd>
          </div>
        </dl>
        <h3 className="case-card__sub">{t.unmodeled}</h3>
        <ul className="notes-list">
          {data.unmodeled.map((item) => (
            <li key={item.ja}>{item[lang]}</li>
          ))}
        </ul>
      </section>

      <section className="block" aria-labelledby="incident-compare-result">
        <h2 id="incident-compare-result" className="section-title">
          <span className="section-title__no">04</span>
          {t.sectionCompare}
        </h2>
        <div className="compare-columns">
          <SnapshotList title={t.before} snapshot={data.before} lang={lang} />
          <SnapshotList title={t.after} snapshot={data.after} lang={lang} />
        </div>

        <h3 className="case-card__sub">{t.changesTitle}</h3>
        <ul className="notes-list">
          {data.changes.map((change) => (
            <li key={change.ja}>{change[lang]}</li>
          ))}
        </ul>

        {result.unknowns.length > 0 && (
          <div className="panel panel--warn">
            <p className="panel__title">{t.unknownsTitle(result.unknowns.length)}</p>
            <p>{t.unknownsBody}</p>
          </div>
        )}

        <div className="axes-grid">
          {t.axes.map(([key, label]) => {
            const lines = result.axes[key];
            return (
              <div key={key} className="axis-card">
                <h3 className="axis-card__title">{label}</h3>
                {lines.length ? (
                  <ul className="notes-list">
                    {lines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="note">{t.none}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="axis-card">
          <h3 className="axis-card__title">{t.recoveryTitle}</h3>
          <p>{t.recovery}</p>
          <p>{data.recovery[lang]}</p>
        </div>

        <h3 className="case-card__sub">{t.residualTitle}</h3>
        <ul className="notes-list">
          {result.residualRisks.length ? (
            result.residualRisks.map((line) => <li key={line}>{line}</li>)
          ) : (
            <li>{t.none}</li>
          )}
        </ul>

        <h3 className="case-card__sub">{t.checksTitle}</h3>
        <p>{t.checks}</p>
        <ul className="notes-list">
          {result.nextChecks.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{t.checksCase}</p>
        <ul className="notes-list">
          {data.checks.map((check) => (
            <li key={check.ja}>{check[lang]}</li>
          ))}
        </ul>

        <p className="note">{result.limits}</p>

        <h3 className="case-card__sub">{t.topicsTitle}</h3>
        <ul className="compare-list">
          {[...result.topics]
            .sort((a, b) => ORDER.indexOf(a.change) - ORDER.indexOf(b.change))
            .map((topic) => (
              <li key={topic.topicId} className={`compare-item compare-item--${topic.change}`}>
                <div className="compare-item__head">
                  <span className={`change-badge change-badge--${meta[topic.change].tone}`}>{meta[topic.change].label}</span>
                  <NewTabLink className="compare-item__title" to={`/lessons/${topic.lessonSlug}`}>
                    {topic.title}
                  </NewTabLink>
                  <span className="compare-item__status">
                    {statusLabel(topic.beforeStatus)} → {statusLabel(topic.afterStatus)}
                  </span>
                </div>
                <p className="compare-item__reason">{topic.reasons.join(' ')}</p>
                <p className="compare-item__meta">
                  {topic.afterDefenses.length > 0
                    ? `${t.defensePrefix}${topic.afterDefenses.join(' / ')}`
                    : t.defenseNone}
                </p>
              </li>
            ))}
        </ul>

        <p className="checklist__links">
          {t.topicLesson}:{' '}
          {lessons.map((entry, index) => (
            <span key={entry.slug}>
              {index > 0 ? ' / ' : null}
              <NewTabLink to={`/lessons/${entry.slug}`}>{lessonLabel(entry.slug, lang)}</NewTabLink>
            </span>
          ))}
        </p>

        <details className="markdown-export">
          <summary>{en ? 'Show the comparison as Markdown' : '比較結果を Markdown として表示'}</summary>
          <pre className="output-code">{markdown}</pre>
        </details>

        <div className="row-actions">
          <Link className="btn btn--primary" to="/cases/quiz">
            {t.quiz}
          </Link>
          <Link className="btn btn--ghost" to="/practice">
            {t.practiceBack}
          </Link>
        </div>
      </section>
    </article>
  );
}
