import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KIND_LABEL, practiceSearch, type SearchKind } from '../lib/practiceSearch';

const KINDS: (SearchKind | 'all')[] = ['all', 'lesson', 'term', 'finding', 'cwe', 'owasp'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [kind, setKind] = useState<SearchKind | 'all'>('all');

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (query.trim()) params.set('q', query.trim());
    else params.delete('q');
    if (params.toString() !== searchParams.toString()) setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const results = useMemo(() => practiceSearch(query, kind), [query, kind]);
  const groups = useMemo(() => {
    const map = new Map<SearchKind, typeof results>();
    for (const result of results) {
      const list = map.get(result.kind) ?? [];
      list.push(result);
      map.set(result.kind, list);
    }
    return [...map.entries()];
  }, [results]);

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">横断検索</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">横断検索</h1>
        <p className="lesson__summary">
          教材・用語・逆引き（脆弱性名）・CWE・OWASP の分類をまとめて検索します。
          複数の語を空白で区切ると、すべてを含む項目に絞り込みます。
        </p>
      </header>

      <section className="block" aria-labelledby="search-input">
        <h2 id="search-input" className="section-title">
          <span className="section-title__no">01</span>検索
        </h2>
        <label className="field">
          <span className="field__label">キーワード</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="例: CWE-79 / セッション / CSRF / A01"
            autoComplete="off"
          />
        </label>

        <div className="search-kinds" role="group" aria-label="種類で絞り込む">
          {KINDS.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip chip--button${kind === item ? ' is-active' : ''}`}
              onClick={() => setKind(item)}
            >
              {item === 'all' ? 'すべて' : KIND_LABEL[item]}
            </button>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="search-results">
        <h2 id="search-results" className="section-title">
          <span className="section-title__no">02</span>結果
        </h2>
        <p className="search-count" aria-live="polite">
          {query.trim() ? `${results.length} 件` : 'キーワードを入力してください'}
        </p>

        {query.trim() && results.length === 0 ? (
          <div className="empty">
            <p className="empty__title">一致する項目がありません</p>
            <p className="empty__body">
              別の表記（英語名・CWE 番号・カテゴリ ID）で試してください。用語は教材の中で説明しているものだけを収録しています。
            </p>
          </div>
        ) : null}

        <div className="search-groups">
          {groups.map(([groupKind, items]) => (
            <section key={groupKind} className="search-group" aria-labelledby={`search-group-${groupKind}`}>
              <h3 id={`search-group-${groupKind}`} className="search-group__title">
                {KIND_LABEL[groupKind]}
                <span className="search-group__count">{items.length}</span>
              </h3>
              <ul className="search-list">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link className="search-item" to={item.href}>
                      <span className="search-item__title">{item.title}</span>
                      <span className="search-item__detail">{item.detail}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </article>
  );
}
