import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { categoryOf } from '../data/categories';
import { FINDINGS } from '../data/findings';
import { FINDING_EN } from '../data/findingsI18n';
import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { searchFindings } from '../lib/findings';
import { useShell } from '../lib/lang';


const TEXT = {
  ja: {
    titleHead: '診断の指摘から、',
    titleTail: '教材を探す。',
    lead: '診断レポートの指摘名・別名・CWE 番号を入力すると、対応する教材へ移動できます。表記はベンダーやツールによって揺れるため、代表名と別名をまとめて登録しています。',
    note: 'CWE は脆弱性の種類の分類、CVE は個別製品の脆弱性識別子です。この検索は CWE のみを扱い、CVE 番号から教材を引くことはしません。',
    searchLabel: '指摘名・別名・CWE で検索',
    placeholder: '例: CWE-79、SameSite、HttpOnly 未設定、IDOR',
    clear: 'クリア',
    examplesLabel: '検索例',
    examples: ['CWE-79', 'SameSite', 'HSTS 未設定', 'IDOR', '証明書検証', 'open redirect'],
    countAll: '（すべて）',
    countSuffix: ' 件',
    emptyTitle: '該当する指摘が見つかりません。',
    emptyBody: '指摘名の一部だけを試すか、CWE 番号（例: CWE-79）で検索してください。一覧から探すこともできます。',
    emptyClear: '入力をクリア',
    emptyList: '教材一覧へ',
    aliases: '別名',
    toLesson: '原因と対策を確認する',
    toRisk: 'リスク判定で確認する',
    refsLabel: '対応する公式資料',
    newTab: '（新しいタブで開きます）',
    pageTitle: '診断の指摘から教材を探す',
  },
  en: {
    titleHead: 'Find a lesson from ',
    titleTail: 'a scanner finding.',
    lead: 'Enter a finding name, alias or CWE number from a report to open the matching lesson. Names differ between vendors and tools, so the representative name and common aliases are registered together.',
    note: 'CWE classifies weakness types; CVE identifies a specific product vulnerability. This lookup covers CWE only and does not map CVE numbers to lessons.',
    searchLabel: 'Search by finding name, alias or CWE',
    placeholder: 'e.g. CWE-79, SameSite, HttpOnly missing, IDOR',
    clear: 'Clear',
    examplesLabel: 'Example searches',
    examples: ['CWE-79', 'SameSite', 'HSTS missing', 'IDOR', 'certificate validation', 'open redirect'],
    countAll: '(all)',
    countSuffix: ' result(s)',
    emptyTitle: 'No matching finding.',
    emptyBody: 'Try part of the finding name, or search by CWE number (e.g. CWE-79). You can also browse the lesson list.',
    emptyClear: 'Clear the input',
    emptyList: 'Browse lessons',
    aliases: 'Aliases',
    toLesson: 'See cause and fixes',
    toRisk: 'Check with risk assessment',
    refsLabel: 'Official references',
    newTab: ' (opens in a new tab)',
    pageTitle: 'Find a lesson from a scanner finding',
  },
} as const;

export function FindingsPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const lessonMap = useMemo(() => new Map(LESSONS.map((lesson) => [lesson.slug, lesson])), []);
  const results = useMemo(() => searchFindings(FINDINGS, query, FINDING_EN), [query]);

  function updateQuery(value: string) {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set('q', value);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  }

  return (
    <div className="findings">
      <header className="findings__head">
        <h1 className="findings__title">
          {text.titleHead}
          <br className="title-break" />
          {text.titleTail}
        </h1>
        <p className="findings__lead">{text.lead}</p>
        <p className="findings__note">{text.note}</p>
      </header>

      <div className="search">
        <label className="search__label" htmlFor="finding-search">
          {text.searchLabel}
        </label>
        <div className="search__box">
          <span className="search__icon" aria-hidden="true">
            ⌕
          </span>
          <input
            id="finding-search"
            type="search"
            value={query}
            placeholder={text.placeholder}
            autoComplete="off"
            onChange={(event) => updateQuery(event.target.value)}
          />
          {query ? (
            <button type="button" className="search__clear" onClick={() => updateQuery('')}>
              {text.clear}
            </button>
          ) : null}
        </div>
      </div>

      <div className="chips" role="group" aria-label={text.examplesLabel}>
        {text.examples.map((example) => (
          <button
            key={example}
            type="button"
            className={`chip${query === example ? ' is-active' : ''}`}
            onClick={() => updateQuery(example)}
            aria-pressed={query === example}
          >
            {example}
          </button>
        ))}
      </div>

      <p className="findings__count" role="status">
        {lang === 'en'
          ? query
            ? `${results.length}${text.countSuffix} for “${query}”`
            : `${results.length}${text.countSuffix} · ${text.countAll}`
          : `${results.length}${text.countSuffix}${query ? ` 「${query}」` : text.countAll}`}
      </p>

      {results.length === 0 ? (
        <div className="empty">
          <p className="empty__title">{text.emptyTitle}</p>
          <p>{text.emptyBody}</p>
          <div className="empty__actions">
            <button type="button" className="btn" onClick={() => updateQuery('')}>
              {text.emptyClear}
            </button>
            <Link className="btn btn--ghost" to="/">
              {text.emptyList}
            </Link>
          </div>
        </div>
      ) : (
        <ul className="findings__list">
          {results.map((finding) => {
            const lesson = lessonMap.get(finding.lessonSlug);
            const en = FINDING_EN[finding.id];
            const title = lang === 'en' && en ? en.title : finding.title;
            const summary = lang === 'en' && en ? en.summary : finding.summary;
            const aliases = lang === 'en' && en ? en.aliases : finding.aliases;
            const lessonTitle =
              lang === 'en' ? (LESSON_EN[finding.lessonSlug]?.title ?? lesson?.title) : lesson?.title;
            return (
              <li key={finding.id} className="finding">
                <div className="finding__main">
                  <div className="finding__meta">
                    {lesson ? <span>{categoryOf(lesson.category).label}</span> : null}
                    {finding.cwes.map((item) => (
                      <span key={item.id} className="tag" title={item.name}>
                        {item.id}
                      </span>
                    ))}
                  </div>
                  <h2 className="finding__title">{title}</h2>
                  <p className="finding__en" lang="en">
                    {finding.english}
                  </p>
                  <p className="finding__summary">{summary}</p>
                  <p className="finding__aliases">
                    <span className="finding__label">{text.aliases}</span>
                    {aliases.join(' / ')}
                  </p>
                </div>

                <div className="finding__aside">
                  <p className="finding__lesson">{lessonTitle ?? finding.lessonSlug}</p>
                  <NewTabLink className="finding__go" to={`/lessons/${finding.lessonSlug}`}>
                    {text.toLesson} <span aria-hidden="true">→</span>
                  </NewTabLink>
                  {finding.riskTopic ? (
                    <NewTabLink className="finding__go finding__go--risk" to={`/risk?topic=${finding.riskTopic}`}>
                      {text.toRisk} <span aria-hidden="true">→</span>
                    </NewTabLink>
                  ) : null}
                </div>

                <ul className="finding__refs" aria-label={text.refsLabel}>
                  {finding.references.map((reference) => (
                    <li key={reference.url}>
                      <a href={reference.url} target="_blank" rel="noopener noreferrer">
                        {reference.title}
                        <span className="visually-hidden">{text.newTab}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}


