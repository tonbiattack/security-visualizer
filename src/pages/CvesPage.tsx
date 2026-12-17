import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { CVES, CWE_INFO, type CveEntry } from '../data/cves';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    breadcrumb: 'パンくず',
    practice: '実務で使う',
    title: 'CVE・CWE の参照',
    kicker: '実務 / 公開情報',
    heading: 'CVE・CWE — 脆弱性と教材の相互参照',
    summary:
      '代表的な CVE を、NVD の値とベンダーの勧告に基づいて整理し、関係する CWE と教材へたどれるようにします。「脆弱性が存在する」「悪用が確認されている」「事故と因果関係がある」は別の事実として扱います。',
    noticeTitle: '読み方と限界',
    notice:
      'CVSS は脆弱性そのものの深刻度の参考値で、実システムのリスクと同じではありません。数値は NVD の CVSS 3.1 基本値とベクトル、取得元、確認日を添えています。CISA KEV への掲載は「悪用が確認された」ことを示しますが、個別の事故との因果関係は別途の確認が必要です。教材との対応は内容から見た一般的な参考で、一次資料が因果を明示しているものではありません。攻撃コードや再現手順は扱いません。',
    searchLabel: 'CVE ID・製品・CWE・教材で検索',
    searchPlaceholder: '例: Log4j / CWE-89 / sql-injection',
    count: (shown: number, total: number) => `${shown} 件を表示（全 ${total} 件）`,
    empty: '条件に合う CVE がありません。検索語を変えてください。',
    published: '公開日',
    checked: '確認日',
    cvss: 'CVSS 3.1（NVD）',
    cvssNote: '深刻度の参考値。実システムのリスクとは別。',
    kev: 'CISA KEV',
    kevListed: (date?: string) => (date ? `掲載あり（${date} 追加）` : '掲載あり'),
    kevNotListed: '掲載なし（確認日時点）',
    exploitation: '悪用の確認',
    exploitationLabels: {
      confirmed: '悪用が確認されている（KEV 掲載）',
      reported: '悪用が報告されている',
      'not-confirmed': '悪用の確認は公表されていない',
    },
    affected: '影響を受ける版',
    fixed: '修正版',
    advisory: 'ベンダー勧告',
    cwes: '関連する CWE',
    lessons: '関連する教材',
    direct: '直接関係',
    reference: '参考',
    lessonNote: '対応の理由:',
    casesNote: '実在事故ケースとの直接の因果関係は確認できていないため、対応づけはしていません。',
    allTitle: '一覧',
    sortLabel: '並び順',
    sortNew: '公開日の新しい順',
    sortOld: '公開日の古い順',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    practice: 'Use it at work',
    title: 'CVE and CWE reference',
    kicker: 'Practice / public information',
    heading: 'CVE and CWE — vulnerabilities linked to lessons',
    summary:
      'Representative CVEs, built from NVD values and vendor advisories, with links to the relevant CWEs and lessons. “The vulnerability exists”, “exploitation is confirmed” and “it caused a specific incident” are treated as separate facts.',
    noticeTitle: 'How to read this, and its limits',
    notice:
      'CVSS is a reference score for the vulnerability itself, not the risk of a real system. Scores are the NVD CVSS 3.1 base score with the vector, source and check date. A CISA KEV listing means exploitation is confirmed, but the link to a specific incident still needs separate confirmation. Lesson links are general references based on the content, not causal claims from primary sources. No exploit code or reproduction steps are included.',
    searchLabel: 'Search by CVE ID, product, CWE or lesson',
    searchPlaceholder: 'e.g. Log4j / CWE-89 / sql-injection',
    count: (shown: number, total: number) => `${shown} shown (of ${total})`,
    empty: 'No CVE matches. Try another keyword.',
    published: 'Published',
    checked: 'Checked',
    cvss: 'CVSS 3.1 (NVD)',
    cvssNote: 'A severity reference, not the risk of a real system.',
    kev: 'CISA KEV',
    kevListed: (date?: string) => (date ? `Listed (added ${date})` : 'Listed'),
    kevNotListed: 'Not listed (as of the check date)',
    exploitation: 'Exploitation',
    exploitationLabels: {
      confirmed: 'Exploitation confirmed (KEV)',
      reported: 'Exploitation reported',
      'not-confirmed': 'No public confirmation of exploitation',
    },
    affected: 'Affected versions',
    fixed: 'Fixed versions',
    advisory: 'Vendor advisory',
    cwes: 'Related CWEs',
    lessons: 'Related lessons',
    direct: 'Direct',
    reference: 'Reference',
    lessonNote: 'Why it is related:',
    casesNote:
      'No direct causal link to the published incident cases has been confirmed, so no mapping is shown.',
    allTitle: 'All entries',
    sortLabel: 'Sort',
    sortNew: 'Newest first',
    sortOld: 'Oldest first',
  },
};

function matches(entry: CveEntry, needle: string): boolean {
  if (!needle) return true;
  const haystack = [
    entry.id,
    entry.product,
    entry.productEn,
    entry.summary.ja,
    entry.summary.en,
    ...entry.cwes,
    ...entry.lessons.map((lesson) => lesson.slug),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

export function CvesPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [query, setQuery] = useState('');
  const [newestFirst, setNewestFirst] = useState(true);

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = CVES.filter((entry) => matches(entry, needle));
    return [...filtered].sort((a, b) =>
      newestFirst ? b.published.localeCompare(a.published) : a.published.localeCompare(b.published),
    );
  }, [query, newestFirst]);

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
        <p className="case-quiz__link">
          <NewTabLink className="btn btn--ghost" to="/sources">
            {lang === 'en' ? 'Update operations' : '更新運用'}
          </NewTabLink>
        </p>
      </header>

      <section className="block" aria-labelledby="cve-notice">
        <h2 id="cve-notice" className="section-title">
          <span className="section-title__no">00</span>
          {t.noticeTitle}
        </h2>
        <div className="panel">
          <p>{t.notice}</p>
          <p>{t.casesNote}</p>
        </div>
      </section>

      <section className="block" aria-labelledby="cve-list">
        <h2 id="cve-list" className="section-title">
          <span className="section-title__no">01</span>
          {t.allTitle}
        </h2>

        <div className="case-controls">
          <div className="field">
            <label className="field__label" htmlFor="cve-search">
              {t.searchLabel}
            </label>
            <input
              id="cve-search"
              className="field__input"
              type="search"
              value={query}
              placeholder={t.searchPlaceholder}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="cve-sort">
              {t.sortLabel}
            </label>
            <select
              id="cve-sort"
              className="field__input"
              value={newestFirst ? 'new' : 'old'}
              onChange={(event) => setNewestFirst(event.target.value === 'new')}
            >
              <option value="new">{t.sortNew}</option>
              <option value="old">{t.sortOld}</option>
            </select>
          </div>
        </div>

        <p className="case-result" role="status">
          {t.count(items.length, CVES.length)}
        </p>
        {items.length === 0 ? <p className="panel">{t.empty}</p> : null}

        {items.map((entry) => (
          <section key={entry.id} id={entry.id.toLowerCase()} className="case-card" aria-labelledby={`cve-${entry.id}`}>
            <div className="case-card__head">
              <h3 id={`cve-${entry.id}`} className="case-card__title">
                <span className="case-card__index">{entry.id}</span>{' '}
                {lang === 'en' ? entry.productEn : entry.product}
              </h3>
              <p className="case-card__badges">
                <span className="case-badge case-badge--real">{t.cvss}</span>
                <span className="case-badge">{entry.cvss.score.toFixed(1)}</span>
                {entry.kev.listed ? <span className="case-badge">{t.kev}</span> : null}
              </p>
            </div>

            <p className="case-card__summary">{entry.summary[lang]}</p>
            <p className="case-card__dates">
              <span>
                {t.published}: <time dateTime={entry.published}>{entry.published}</time>
              </span>
              <span>
                {t.checked}: <time dateTime={entry.lastChecked}>{entry.lastChecked}</time>
              </span>
              <span>
                {t.kev}: {entry.kev.listed ? t.kevListed(entry.kev.added) : t.kevNotListed}
              </span>
            </p>

            <dl className="checklist__meta">
              <div>
                <dt>{t.cvss}</dt>
                <dd>
                  {entry.cvss.score.toFixed(1)} — <code>{entry.cvss.vector}</code>
                  <br />
                  <span className="case-muted">
                    {entry.cvss.source} / {t.cvssNote}
                  </span>
                </dd>
              </div>
              <div>
                <dt>{t.exploitation}</dt>
                <dd>{t.exploitationLabels[entry.exploitation]}</dd>
              </div>
              <div>
                <dt>{t.affected}</dt>
                <dd>{entry.affected[lang]}</dd>
              </div>
              <div>
                <dt>{t.fixed}</dt>
                <dd>{entry.fixed[lang]}</dd>
              </div>
              <div>
                <dt>{t.cwes}</dt>
                <dd>
                  {entry.cwes.map((cwe) => {
                    const info = CWE_INFO[cwe];
                    return info ? (
                      <a key={cwe} href={info.url} target="_blank" rel="noopener noreferrer" className="case-link">
                        {cwe} {info.name[lang]}
                      </a>
                    ) : (
                      <span key={cwe}>{cwe}</span>
                    );
                  })}
                </dd>
              </div>
            </dl>

            <p className="checklist__links">
              {t.advisory}:{' '}
              <a href={entry.advisoryUrl} target="_blank" rel="noopener noreferrer">
                {entry.advisoryLabel}
              </a>
            </p>

            <p className="case-card__sub">{t.lessons}</p>
            <ul className="case-cve-lessons">
              {entry.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <NewTabLink to={`/lessons/${lesson.slug}`}>{lessonLabel(lesson.slug)}</NewTabLink>{' '}
                  <span className="case-badge">{lesson.relation === 'direct' ? t.direct : t.reference}</span>
                  <span className="case-muted">
                    {t.lessonNote} {lesson.note[lang]}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </article>
  );
}
