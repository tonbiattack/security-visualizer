import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { LESSONS, getLessonEn } from '../data/lessons';
import { allGlossaryEntries, searchGlossary } from '../lib/glossary';
import { useShell } from '../lib/lang';

const TEXT = {
  ja: {
    titleHead: '教材の言葉を、',
    titleTail: 'その場で引く。',
    lead: '教材本文で説明している用語だけを、1 文の定義でまとめています。用語から、それを説明している教材へ移動できます。',
    note: '定義は教材の説明を要約したものです。正式な仕様や規格の文言ではありません。判断に使うときは、各教材の参考資料を確認してください。',
    searchLabel: '用語・読み・別名で検索',
    placeholder: '例: XSS、 SameSite、 プリフライト、 多層防御',
    clear: 'クリア',
    examplesLabel: '検索例',
    examples: ['XSS', 'SSRF', 'JWT', 'SameSite', 'WAF', '多層防御'],
    countAll: '語',
    countHit: '語',
    emptyTitle: '該当する用語が見つかりません。',
    emptyBody: '表記の一部だけを試すか、別名（例: SQLi、クリックジャッキング）で検索してください。',
    emptyClear: '入力をクリア',
    aliases: '別名',
    lessonLabel: '説明している教材',
    openLesson: '教材を開く',
    pageTitle: '用語集',
  },
  en: {
    titleHead: 'Look up the words ',
    titleTail: 'the lessons use.',
    lead: 'Only terms that the lesson bodies explain, each with a one-sentence definition. Every entry opens the lesson that explains it.',
    note: 'Definitions summarize the lessons; they are not the wording of a specification. For decisions, check the references in each lesson.',
    searchLabel: 'Search by term, reading or alias',
    placeholder: 'e.g. XSS, SameSite, preflight, defense in depth',
    clear: 'Clear',
    examplesLabel: 'Example searches',
    examples: ['XSS', 'SSRF', 'JWT', 'SameSite', 'WAF', 'defense in depth'],
    countAll: 'terms',
    countHit: 'term(s)',
    emptyTitle: 'No matching term.',
    emptyBody: 'Try part of the term, or an alias (e.g. SQLi, clickjacking).',
    emptyClear: 'Clear the input',
    aliases: 'Aliases',
    lessonLabel: 'Explained in',
    openLesson: 'Open the lesson',
    pageTitle: 'Glossary',
  },
} as const;

export function GlossaryPage() {
  const { lang } = useShell();
  const location = useLocation();
  const text = TEXT[lang];
  const [query, setQuery] = useState('');
  const entries = useMemo(() => allGlossaryEntries(), []);
  const results = useMemo(() => searchGlossary(query, entries), [query, entries]);

  useEffect(() => {
    const raw = location.hash.replace(/^#/, '');
    if (!raw) return;
    let hash = raw;
    try {
      hash = decodeURIComponent(raw);
    } catch {
      // 不正なエスケープはそのままの文字列で探す
    }
    const target = document.getElementById(hash);
    if (!target) return;
    target.scrollIntoView({ block: 'start' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.classList.add('is-anchored');
    return () => target.classList.remove('is-anchored');
  }, [location.hash, entries]);

  useEffect(() => {
    document.title = `${text.pageTitle} — Security Visualizer`;
  }, [text.pageTitle]);

  return (
    <div className="glossary">
      <header className="glossary__head">
        <h1 className="glossary__title">
          {text.titleHead}
          <br className="title-break" />
          {text.titleTail}
        </h1>
        <p className="glossary__lead">{text.lead}</p>
        <p className="glossary__note">{text.note}</p>
      </header>

      <div className="search">
        <label className="search__label" htmlFor="glossary-search">
          {text.searchLabel}
        </label>
        <div className="search__box">
          <span className="search__icon" aria-hidden="true">
            ⌕
          </span>
          <input
            id="glossary-search"
            type="search"
            value={query}
            placeholder={text.placeholder}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <button type="button" className="search__clear" onClick={() => setQuery('')}>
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
            aria-pressed={query === example}
            onClick={() => setQuery(example)}
          >
            {example}
          </button>
        ))}
      </div>

      <p className="glossary__count" role="status">
        {lang === 'en'
          ? query
            ? `${results.length} ${text.countHit} for “${query}”`
            : `${results.length} ${text.countAll}`
          : `${results.length} ${text.countAll}${query ? ` 「${query}」` : ''}`}
      </p>

      {results.length === 0 ? (
        <div className="empty">
          <p className="empty__title">{text.emptyTitle}</p>
          <p>{text.emptyBody}</p>
          <div className="empty__actions">
            <button type="button" className="btn" onClick={() => setQuery('')}>
              {text.emptyClear}
            </button>
            <Link className="btn btn--ghost" to="/">
              {lang === 'en' ? 'Browse lessons' : '教材一覧へ'}
            </Link>
          </div>
        </div>
      ) : (
        <ul className="glossary__list">
          {results.map((entry) => {
            const lesson = LESSONS.find((item) => item.slug === entry.lessonSlug);
            const title = lesson
              ? lang === 'en'
                ? getLessonEn(lesson.slug)?.title ?? lesson.title
                : lesson.title
              : entry.lessonSlug;
            return (
              <li className="glossary__item" key={entry.key} id={`term-${entry.lessonSlug}-${entry.key}`}>
                <div className="glossary__item-head">
                  <h2 className="glossary__term">{lang === 'en' ? entry.enTerm : entry.term}</h2>
                  {lang === 'en' && entry.enTerm !== entry.term ? (
                    <span className="glossary__alt">{entry.term}</span>
                  ) : null}
                  {lang === 'ja' && entry.enTerm !== entry.term ? (
                    <span className="glossary__alt">{entry.enTerm}</span>
                  ) : null}
                </div>
                <p className="glossary__summary">{lang === 'en' ? entry.enSummary : entry.summary}</p>
                {entry.aliases.length > 0 ? (
                  <p className="glossary__aliases">
                    <span>{text.aliases}:</span> {entry.aliases.join(' / ')}
                  </p>
                ) : null}
                <NewTabLink className="glossary__lesson" to={`/lessons/${entry.lessonSlug}`}>
                  <span className="glossary__lesson-label">{text.lessonLabel}</span>
                  <span className="glossary__lesson-title">{title}</span>
                  <span className="glossary__lesson-arrow" aria-hidden="true">
                    →
                  </span>
                  <span className="visually-hidden">{text.openLesson}</span>
                </NewTabLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
