import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { LESSONS } from '../data/lessons';
import { lessonEn } from '../data/lessonsI18n';
import { useHomeText } from '../lib/i18n';
import { useShell } from '../lib/lang';
import { DIFFICULTY_LABEL, DIFFICULTY_ORDER, lessonDifficulty } from '../data/lessonLevels';
import type { CategoryId, Difficulty, Lesson } from '../types';

export function HomePage() {
  const { lang } = useShell();
  const t = useHomeText(lang);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = (params.get('category') ?? 'all') as CategoryId | 'all';
  const level = (params.get('level') ?? 'all') as Difficulty | 'all';
  const searchRef = useRef<HTMLInputElement>(null);
  // 入力は即座にローカルへ反映し、URL への同期は少し遅らせる。
  // URL クエリだけを入力値にすると、高速入力時にルーターの更新が追いつかず文字が落ちる。
  const [draft, setDraft] = useState(query);
  const syncedQuery = useRef(query);

  function text(lesson: Lesson) {
    const en = lessonEn(lesson.slug);
    if (lang === 'en' && en) return { title: en.title, summary: en.summary, tags: en.tags };
    return { title: lesson.title, summary: lesson.summary, tags: lesson.tags };
  }

  function matches(lesson: Lesson, value: string): boolean {
    if (!value) return true;
    const en = lessonEn(lesson.slug);
    const haystack = [
      lesson.title,
      lesson.summary,
      CATEGORY_MAP.get(lesson.category)?.label ?? '',
      en?.title ?? '',
      en?.summary ?? '',
      ...lesson.tags,
      ...(en?.tags ?? []),
      ...lesson.overview,
    ]
      .join(' ')
      .toLowerCase();
    return value
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((token) => haystack.includes(token));
  }

  useEffect(() => {
    if (query === syncedQuery.current) return;
    syncedQuery.current = query;
    setDraft(query);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(
    () =>
      LESSONS.filter(
        (lesson) =>
          (category === 'all' || lesson.category === category) &&
          (level === 'all' || lessonDifficulty(lesson) === level) &&
          matches(lesson, query),
      ),
    // matches は lang にだけ依存する純粋関数なので、表示言語の変更で再評価する。
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [category, level, query, lang],
  );

  const grouped = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        category: cat,
        lessons: filtered.filter((lesson) => lesson.category === cat.id),
      })).filter((group) => group.lessons.length > 0),
    [filtered],
  );

  function update(next: { q?: string; category?: CategoryId | 'all'; level?: Difficulty | 'all' }) {
    const merged = new URLSearchParams(params);
    if (next.q !== undefined) {
      if (next.q) merged.set('q', next.q);
      else merged.delete('q');
    }
    if (next.category !== undefined) {
      if (next.category === 'all') merged.delete('category');
      else merged.set('category', next.category);
    }
    if (next.level !== undefined) {
      if (next.level === 'all') merged.delete('level');
      else merged.set('level', next.level);
    }
    setParams(merged, { replace: true });
  }

  useEffect(() => {
    if (draft === syncedQuery.current) return;
    const timer = window.setTimeout(() => {
      syncedQuery.current = draft;
      update({ q: draft });
    }, 150);
    return () => window.clearTimeout(timer);
    // update は params に依存するが、draft の変化時だけ同期すれば十分。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-title">
        <h1 id="hero-title" className="hero__title">
          {t.heroLine1}
          <br />
          {t.heroLine2}
        </h1>
        <div className="hero__lead">
          <p>{t.heroLead}</p>
          <p className="hero__meta">
            {t.heroMeta(LESSONS.length, CATEGORIES.length)}{' '}
            <Link to="/about">{lang === 'en' ? 'About the lessons' : '教材の方針'}</Link>
            <span aria-hidden="true"> · </span>
            <Link to="/roadmap">{lang === 'en' ? 'Learning roadmap' : '学習ロードマップ'}</Link>
            <span aria-hidden="true"> · </span>
            <Link to="/mastery">{lang === 'en' ? 'Mastery map' : '習熟度マップ'}</Link>
            <span aria-hidden="true"> · </span>
            <Link to="/glossary">{lang === 'en' ? 'Glossary' : '用語集'}</Link>
          </p>
        </div>
      </section>

      <nav className="entries" aria-label={t.entriesLabel}>
        <Link className="entry" to="/findings">
          <span className="entry__title">{t.entryFinderTitle}</span>
          <span className="entry__text">{t.entryFinderText}</span>
          <span className="entry__go" aria-hidden="true">
            →
          </span>
        </Link>
        <Link className="entry" to="/risk">
          <span className="entry__title">{t.entryRiskTitle}</span>
          <span className="entry__text">{t.entryRiskText}</span>
          <span className="entry__go" aria-hidden="true">
            →
          </span>
        </Link>
      </nav>

      <section className="catalog" aria-labelledby="catalog-title">
        <div className="catalog__head">
          <h2 id="catalog-title" className="section-title">
            {t.catalogTitle}
          </h2>
          <p className="catalog__count" role="status">
            {t.count(filtered.length, query)}
          </p>
        </div>

        <div className="search">
          <label className="search__label" htmlFor="lesson-search">
            {t.searchLabel}
          </label>
          <div className="search__box">
            <span className="search__icon" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5 14 14" />
              </svg>
            </span>
            <input
              id="lesson-search"
              ref={searchRef}
              type="search"
              value={draft}
              placeholder={t.searchPlaceholder}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
            />
            {draft ? (
              <button
                type="button"
                className="search__clear"
                onClick={() => {
                  syncedQuery.current = '';
                  setDraft('');
                  update({ q: '' });
                }}
              >
                {t.clear}
              </button>
            ) : null}
          </div>
        </div>

        <div className="chips" role="group" aria-label={t.filterLabel}>
          <button
            type="button"
            className={`chip${category === 'all' ? ' is-active' : ''}`}
            onClick={() => update({ category: 'all' })}
            aria-pressed={category === 'all'}
          >
            {t.all}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`chip${category === cat.id ? ' is-active' : ''}`}
              onClick={() => update({ category: cat.id })}
              aria-pressed={category === cat.id}
            >
              {t.categories[cat.id]?.short ?? cat.short}
            </button>
          ))}
        </div>

        <div className="chips chips--level" role="group" aria-label={lang === 'en' ? 'Difficulty' : '難易度'}>
          <button
            type="button"
            className={`chip${level === 'all' ? ' is-active' : ''}`}
            onClick={() => update({ level: 'all' })}
            aria-pressed={level === 'all'}
          >
            {lang === 'en' ? 'All levels' : 'すべての難易度'}
          </button>
          {DIFFICULTY_ORDER.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${level === item ? ' is-active' : ''}`}
              onClick={() => update({ level: item })}
              aria-pressed={level === item}
            >
              {DIFFICULTY_LABEL[item][lang]}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <p className="empty__title">{t.emptyTitle}</p>
            <p>{t.emptyBody}</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                syncedQuery.current = '';
                setDraft('');
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              {t.reset}
            </button>
          </div>
        ) : (
          <div className="catalog__groups">
            {grouped.map((group) => (
              <section key={group.category.id} className="group" aria-labelledby={`group-${group.category.id}`}>
                <div className="group__head">
                  <h3 id={`group-${group.category.id}`} className="group__title">
                    {t.categories[group.category.id]?.label ?? group.category.label}
                  </h3>
                  <p className="group__desc">
                    {t.categories[group.category.id]?.description ?? group.category.description}
                  </p>
                </div>
                <ul className="index">
                  {group.lessons.map((lesson) => {
                    const copy = text(lesson);
                    return (
                      <li key={lesson.slug} className="index__item">
                        <Link className="index__link" to={`/lessons/${lesson.slug}`}>
                          <span className="index__title">{copy.title}</span>
                          <span className="index__summary">{copy.summary}</span>
                          <span className="index__meta">
                            <span className={`level level--${lessonDifficulty(lesson)}`}>
                              {DIFFICULTY_LABEL[lessonDifficulty(lesson)][lang]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{t.minutes(lesson.minutes)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{copy.tags.slice(0, 2).join(' / ')}</span>
                            <span className="index__go" aria-hidden="true">
                              →
                            </span>
                          </span>
                          <span className="visually-hidden">
                            {lang === 'en' ? ' open lesson' : 'の教材を開く'}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
