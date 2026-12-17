import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  KIND_LABEL,
  KIND_LABEL_EN,
  practiceSearch,
  type SearchKind,
} from '../lib/practiceSearch';
import { useShell } from '../lib/lang';

const ALL_KINDS: (SearchKind | 'all')[] = ['all', 'lesson', 'term', 'finding', 'cwe', 'owasp', 'tag'];
const EN_KINDS: (SearchKind | 'all')[] = ['all', 'lesson', 'finding', 'cwe', 'owasp', 'tag'];

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '横断検索',
    title: '横断検索',
    lead: '教材・用語・逆引き（脆弱性名）・CWE・OWASP の分類・事故の教訓タグをまとめて検索します。複数の語を空白で区切ると、すべてを含む項目に絞り込みます。',
    inputTitle: '検索',
    keyword: 'キーワード',
    placeholder: '例: CWE-79 / セッション / CSRF / A01',
    kindsLabel: '種類で絞り込む',
    all: 'すべて',
    resultsTitle: '結果',
    emptyPrompt: 'キーワードを入力してください',
    countSuffix: ' 件',
    noMatchTitle: '一致する項目がありません',
    noMatchBody:
      '別の表記（英語名・CWE 番号・カテゴリ ID）で試してください。用語は教材の中で説明しているものだけを収録しています。',
    kindLabel: KIND_LABEL,
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Search',
    title: 'Search',
    lead: 'Search lessons, findings (vulnerability names), CWEs, OWASP categories and incident lesson tags in one place. Separate words with spaces to narrow to items that contain all of them. Glossary terms are Japanese-only and are not included in English search.',
    inputTitle: 'Search',
    keyword: 'Keyword',
    placeholder: 'e.g. CWE-79 / session / CSRF / A01',
    kindsLabel: 'Filter by kind',
    all: 'All',
    resultsTitle: 'Results',
    emptyPrompt: 'Enter a keyword',
    countSuffix: ' result(s)',
    noMatchTitle: 'No matching item',
    noMatchBody:
      'Try another spelling: English name, CWE number or category ID. Lessons without an English body still match by their English title and summary.',
    kindLabel: KIND_LABEL_EN,
  },
} as const;

export function SearchPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const kinds = lang === 'en' ? EN_KINDS : ALL_KINDS;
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

  const results = useMemo(
    () => practiceSearch(query, kind).filter((item) => lang !== 'en' || item.kind !== 'term'),
    [query, kind, lang],
  );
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
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'breadcrumb' : 'パンくず'}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="search-input">
        <h2 id="search-input" className="section-title">
          <span className="section-title__no">01</span>
          {text.inputTitle}
        </h2>
        <label className="field">
          <span className="field__label">{text.keyword}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.placeholder}
            autoComplete="off"
          />
        </label>

        <div className="search-kinds" role="group" aria-label={text.kindsLabel}>
          {kinds.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip chip--button${kind === item ? ' is-active' : ''}`}
              onClick={() => setKind(item)}
            >
              {item === 'all' ? text.all : text.kindLabel[item]}
            </button>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="search-results">
        <h2 id="search-results" className="section-title">
          <span className="section-title__no">02</span>
          {text.resultsTitle}
        </h2>
        <p className="search-count" aria-live="polite">
          {query.trim() ? `${results.length}${text.countSuffix}` : text.emptyPrompt}
        </p>

        {query.trim() && results.length === 0 ? (
          <div className="empty">
            <p className="empty__title">{text.noMatchTitle}</p>
            <p className="empty__body">{text.noMatchBody}</p>
          </div>
        ) : null}

        <div className="search-groups">
          {groups.map(([groupKind, items]) => (
            <section key={groupKind} className="search-group" aria-labelledby={`search-group-${groupKind}`}>
              <h3 id={`search-group-${groupKind}`} className="search-group__title">
                {text.kindLabel[groupKind]}
                <span className="search-group__count">{items.length}</span>
              </h3>
              <ul className="search-list">
                {items.map((item) => (
                  <li key={item.id}>
                    <NewTabLink className="search-item" to={item.href}>
                      <span className="search-item__title">
                        {lang === 'en' ? (item.titleEn ?? item.title) : item.title}
                      </span>
                      <span className="search-item__detail">
                        {lang === 'en' ? (item.detailEn ?? item.detail) : item.detail}
                      </span>
                    </NewTabLink>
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
