import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { REAL_INCIDENTS } from '../data/cases';
import { CVES } from '../data/cves';
import {
  CORRECTION_LOG,
  FOLLOWUP_DAYS,
  STALE_DAYS,
  daysSince,
  editorialQueue,
  isStale,
  sourceOpsSummary,
} from '../lib/sourceOps';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    crumbHome: '実務で使う',
    crumb: '更新運用',
    title: '実在事故・CVE の更新運用',
    lead: '実在事故と CVE の最終確認日、更新停滞、編集待ち、訂正履歴をまとめています。未確認の候補は自動公開せず、収集ワークフローの Artifact と人の確認を経てから反映します。',
    summaryTitle: '更新の概要',
    summaryLead: '最終確認から一定期間を過ぎた項目を「更新停滞」として表示します。',
    dtCases: '収録している事故',
    dtCves: '収録している CVE',
    dtStaleCases: `更新停滞の事故（${STALE_DAYS}日以上）`,
    dtStaleCves: `更新停滞の CVE（${STALE_DAYS}日以上）`,
    dtFollowup: `続報待ちの事故（${FOLLOWUP_DAYS}日以上）`,
    dtQueue: '編集待ちキュー',
    dtLatest: '最終確認日の最新',
    checkedTitle: '事故・CVE の最終確認日',
    checkedLead: '各項目の最終確認日と、更新停滞かどうかを一覧にしています。',
    colKind: '種別',
    colName: '名称',
    colChecked: '最終確認日',
    colDays: '経過日数',
    colStatus: '状態',
    kindCase: '事故',
    kindCve: 'CVE',
    statusOk: '確認済み',
    statusStale: '更新停滞',
    queueTitle: '編集待ち・続報待ち',
    queueLead: '続報を確認する事故と、再確認が必要な CVE です。内容を確認してから公開データを更新します。',
    queueEmpty: '現在、編集待ちの項目はありません。',
    reasonFollowup: '続報待ち',
    reasonRecheck: '再確認',
    correctionTitle: '訂正履歴',
    correctionLead: '公開後に内容を訂正した記録です。',
    correctionSource: '根拠',
    workflowTitle: '収集の流れ',
    workflowLead: '週次の収集ワークフローで候補を集め、人が確認してから公開データに反映します。',
    workflowSteps: [
      'GitHub Actions が週次で NVD と CISA KEV から候補を取得します。',
      '候補は Artifact（30日保持）に保存され、自動では公開されません。',
      '人が一次資料を確認し、必要なら事故・CVE データと訂正履歴を更新します。',
      '`npm run collect:selftest` で収集スクリプトの重複排除・失敗記録を検証できます。',
    ],
    linksTitle: '関連リンク',
    casesLink: '実在事故のケースを見る',
    cvesLink: 'CVE の一覧を見る',
    feedLink: 'RSS フィード（日本語）',
    feedEnLink: 'RSS フィード（英語）',
    footer:
      'このページは運用状況の可視化であり、未確認の情報を公開するものではありません。最新の情報は各一次資料で確認してください。',
  },
  en: {
    crumbHome: 'Practice',
    crumb: 'Update operations',
    title: 'Update operations for real incidents and CVEs',
    lead: 'Last-checked dates, stale items, the editorial queue, and the correction log for real incidents and CVEs. Unverified candidates are never published automatically; they go through the collection workflow Artifact and human review first.',
    summaryTitle: 'Update summary',
    summaryLead: 'Items past the check interval are shown as stale.',
    dtCases: 'Incidents tracked',
    dtCves: 'CVEs tracked',
    dtStaleCases: `Stale incidents (${STALE_DAYS}+ days)`,
    dtStaleCves: `Stale CVEs (${STALE_DAYS}+ days)`,
    dtFollowup: `Incidents awaiting follow-up (${FOLLOWUP_DAYS}+ days)`,
    dtQueue: 'Editorial queue',
    dtLatest: 'Latest check date',
    checkedTitle: 'Last-checked dates for incidents and CVEs',
    checkedLead: 'Each item with its last-checked date and whether it is stale.',
    colKind: 'Kind',
    colName: 'Name',
    colChecked: 'Last checked',
    colDays: 'Days since',
    colStatus: 'Status',
    kindCase: 'Incident',
    kindCve: 'CVE',
    statusOk: 'Checked',
    statusStale: 'Stale',
    queueTitle: 'Editorial queue and follow-ups',
    queueLead: 'Incidents awaiting follow-up and CVEs due for re-check. Review before updating published data.',
    queueEmpty: 'There are no items in the editorial queue right now.',
    reasonFollowup: 'Follow-up due',
    reasonRecheck: 'Re-check due',
    correctionTitle: 'Correction log',
    correctionLead: 'Recorded corrections made after publication.',
    correctionSource: 'Source',
    workflowTitle: 'Collection workflow',
    workflowLead: 'A weekly workflow collects candidates; a person reviews them before they reach published data.',
    workflowSteps: [
      'GitHub Actions fetches candidates from NVD and CISA KEV every week.',
      'Candidates are stored as an Artifact (kept 30 days) and are not published automatically.',
      'A person checks primary sources and updates incident/CVE data and the correction log if needed.',
      '`npm run collect:selftest` verifies deduplication and failure recording in the collector.',
    ],
    linksTitle: 'Related links',
    casesLink: 'View real incident cases',
    cvesLink: 'View the CVE list',
    feedLink: 'RSS feed (Japanese)',
    feedEnLink: 'RSS feed (English)',
    footer:
      'This page shows operational status and does not publish unverified information. Check each primary source for the latest details.',
  },
} as const;

export function SourceOpsPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const now = new Date();
  const summary = sourceOpsSummary(now);
  const queue = editorialQueue(now);
  const rows = [
    ...REAL_INCIDENTS.map((incident) => ({
      kind: 'case' as const,
      id: incident.id,
      name: lang === 'en' ? incident.organizationEn : incident.organization,
      lastChecked: incident.lastChecked,
      href: `/#/cases?case=${encodeURIComponent(incident.id)}`,
    })),
    ...CVES.map((entry) => ({
      kind: 'cve' as const,
      id: entry.id,
      name: lang === 'en' ? `${entry.id} — ${entry.productEn}` : `${entry.id} — ${entry.product}`,
      lastChecked: entry.lastChecked,
      href: '/#/cves',
    })),
  ];

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'breadcrumb' : 'パンくず'}>
        <Link to="/practice">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="source-ops-summary">
        <h2 id="source-ops-summary" className="section-title">
          <span className="section-title__no">00</span>
          {text.summaryTitle}
        </h2>
        <p className="note">{text.summaryLead}</p>
        <dl className="lesson__facts">
          <div>
            <dt>{text.dtCases}</dt>
            <dd>{summary.cases}</dd>
          </div>
          <div>
            <dt>{text.dtCves}</dt>
            <dd>{summary.cves}</dd>
          </div>
          <div>
            <dt>{text.dtStaleCases}</dt>
            <dd>{summary.staleCases}</dd>
          </div>
          <div>
            <dt>{text.dtStaleCves}</dt>
            <dd>{summary.staleCves}</dd>
          </div>
          <div>
            <dt>{text.dtFollowup}</dt>
            <dd>{summary.followupCases}</dd>
          </div>
          <div>
            <dt>{text.dtQueue}</dt>
            <dd>{summary.editorialQueue}</dd>
          </div>
          <div>
            <dt>{text.dtLatest}</dt>
            <dd>{summary.latestChecked}</dd>
          </div>
        </dl>
      </section>

      <section className="block" aria-labelledby="source-ops-checked">
        <h2 id="source-ops-checked" className="section-title">
          <span className="section-title__no">01</span>
          {text.checkedTitle}
        </h2>
        <p className="note">{text.checkedLead}</p>
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th scope="col">{text.colKind}</th>
                <th scope="col">{text.colName}</th>
                <th scope="col">{text.colChecked}</th>
                <th scope="col">{text.colDays}</th>
                <th scope="col">{text.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const stale = isStale(row.lastChecked, now);
                return (
                  <tr key={`${row.kind}-${row.id}`}>
                    <td>{row.kind === 'case' ? text.kindCase : text.kindCve}</td>
                    <td>
                      <NewTabLink to={row.href}>{row.name}</NewTabLink>
                    </td>
                    <td>{row.lastChecked}</td>
                    <td>{daysSince(row.lastChecked, now)}</td>
                    <td className={stale ? 'is-bad' : 'is-ok'}>{stale ? text.statusStale : text.statusOk}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block" aria-labelledby="source-ops-queue">
        <h2 id="source-ops-queue" className="section-title">
          <span className="section-title__no">02</span>
          {text.queueTitle}
        </h2>
        <p className="note">{text.queueLead}</p>
        {queue.length === 0 ? (
          <p className="note">{text.queueEmpty}</p>
        ) : (
          <ul className="owasp-list">
            {queue.map((item) => (
              <li key={`${item.kind}-${item.id}`} className="owasp-card">
                <p className="owasp-card__id">
                  {item.kind === 'case' ? text.kindCase : text.kindCve} · {item.reason === 'followup-due' ? text.reasonFollowup : text.reasonRecheck}
                </p>
                <h3 className="owasp-card__title">
                  <NewTabLink to={item.href}>{item.title[lang]}</NewTabLink>
                </h3>
                <p className="owasp-card__summary">
                  {item.lastChecked}（{item.daysSinceChecked}日）
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="block" aria-labelledby="source-ops-corrections">
        <h2 id="source-ops-corrections" className="section-title">
          <span className="section-title__no">03</span>
          {text.correctionTitle}
        </h2>
        <p className="note">{text.correctionLead}</p>
        <ul className="owasp-list">
          {CORRECTION_LOG.map((entry) => (
            <li key={entry.id} className="owasp-card">
              <p className="owasp-card__id">{entry.date}</p>
              <h3 className="owasp-card__title">{entry.title[lang]}</h3>
              <p className="owasp-card__summary">{entry.summary[lang]}</p>
              {entry.sourceUrl ? (
                <p className="owasp-card__summary">
                  {text.correctionSource}:{' '}
                  <a href={entry.sourceUrl} target="_blank" rel="noreferrer noopener">
                    {entry.sourceUrl.replace(/^https?:\/\//, '')} <span aria-hidden="true">↗</span>
                  </a>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="block" aria-labelledby="source-ops-workflow">
        <h2 id="source-ops-workflow" className="section-title">
          <span className="section-title__no">04</span>
          {text.workflowTitle}
        </h2>
        <p className="note">{text.workflowLead}</p>
        <ol className="source-ops__steps">
          {text.workflowSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="block" aria-labelledby="source-ops-links">
        <h2 id="source-ops-links" className="section-title">
          <span className="section-title__no">05</span>
          {text.linksTitle}
        </h2>
        <ul className="source-ops__links">
          <li>
            <NewTabLink to="/cases">{text.casesLink}</NewTabLink>
          </li>
          <li>
            <NewTabLink to="/cves">{text.cvesLink}</NewTabLink>
          </li>
          <li>
            <a href="/feed.xml">{text.feedLink}</a>
          </li>
          <li>
            <a href="/feed-en.xml">{text.feedEnLink}</a>
          </li>
        </ul>
      </section>

      <p className="note">{text.footer}</p>
    </article>
  );
}
