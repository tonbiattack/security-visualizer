import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { categoryOf } from '../data/categories';
import { FINDINGS } from '../data/findings';
import { LESSONS } from '../data/lessons';
import { searchFindings } from '../lib/findings';

const EXAMPLES = ['CWE-79', 'SameSite', 'HSTS 未設定', 'IDOR', '証明書検証', 'open redirect'];

export function FindingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const lessonMap = useMemo(() => new Map(LESSONS.map((lesson) => [lesson.slug, lesson])), []);
  const results = useMemo(() => searchFindings(FINDINGS, query), [query]);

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
        <h1 className="findings__title">診断の指摘から、<br className="title-break" />教材を探す。</h1>
        <p className="findings__lead">
          診断レポートの指摘名・別名・CWE 番号を入力すると、対応する教材へ移動できます。
          表記はベンダーやツールによって揺れるため、代表名と別名をまとめて登録しています。
        </p>
        <p className="findings__note">
          CWE は脆弱性の種類の分類、CVE は個別製品の脆弱性識別子です。この検索は CWE
          のみを扱い、CVE 番号から教材を引くことはしません。
        </p>
      </header>

      <div className="search">
        <label className="search__label" htmlFor="finding-search">
          指摘名・別名・CWE で検索
        </label>
        <div className="search__box">
          <span className="search__icon" aria-hidden="true">
            ⌕
          </span>
          <input
            id="finding-search"
            type="search"
            value={query}
            placeholder="例: CWE-79、SameSite、HttpOnly 未設定、IDOR"
            autoComplete="off"
            onChange={(event) => updateQuery(event.target.value)}
          />
          {query ? (
            <button type="button" className="search__clear" onClick={() => updateQuery('')}>
              クリア
            </button>
          ) : null}
        </div>
      </div>

      <div className="chips" role="group" aria-label="検索例">
        {EXAMPLES.map((example) => (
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
        {results.length} 件
        {query ? ` 「${query}」` : '（すべて）'}
      </p>

      {results.length === 0 ? (
        <div className="empty">
          <p className="empty__title">該当する指摘が見つかりません。</p>
          <p>
            指摘名の一部だけを試すか、CWE 番号（例: CWE-79）で検索してください。
            一覧から探すこともできます。
          </p>
          <div className="empty__actions">
            <button type="button" className="btn" onClick={() => updateQuery('')}>
              入力をクリア
            </button>
            <Link className="btn btn--ghost" to="/">
              教材一覧へ
            </Link>
          </div>
        </div>
      ) : (
        <ul className="findings__list">
          {results.map((finding) => {
            const lesson = lessonMap.get(finding.lessonSlug);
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
                  <h2 className="finding__title">{finding.title}</h2>
                  <p className="finding__en" lang="en">
                    {finding.english}
                  </p>
                  <p className="finding__summary">{finding.summary}</p>
                  <p className="finding__aliases">
                    <span className="finding__label">別名</span>
                    {finding.aliases.join(' / ')}
                  </p>
                </div>

                <div className="finding__aside">

                  <p className="finding__lesson">{lesson?.title ?? finding.lessonSlug}</p>
                  <Link className="finding__go" to={`/lessons/${finding.lessonSlug}`}>
                    原因と対策を確認する <span aria-hidden="true">→</span>
                  </Link>
                  {finding.riskTopic ? (
                    <Link className="finding__go finding__go--risk" to={`/risk?topic=${finding.riskTopic}`}>
                      リスク判定で確認する <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                </div>

                <ul className="finding__refs" aria-label="対応する公式資料">
                  {finding.references.map((reference) => (
                    <li key={reference.url}>
                      <a href={reference.url} target="_blank" rel="noopener noreferrer">
                        {reference.title}
                        <span className="visually-hidden">（新しいタブで開きます）</span>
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



