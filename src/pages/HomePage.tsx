import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { LESSONS } from '../data/lessons';
import type { CategoryId, Lesson } from '../types';

function matches(lesson: Lesson, query: string): boolean {
  if (!query) return true;
  const haystack = [
    lesson.title,
    lesson.summary,
    CATEGORY_MAP.get(lesson.category)?.label ?? '',
    ...lesson.tags,
    ...lesson.overview,
  ]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = (params.get('category') ?? 'all') as CategoryId | 'all';
  const searchRef = useRef<HTMLInputElement>(null);
  // 入力は即座にローカルへ反映し、URL への同期は少し遅らせる。
  // URL クエリだけを入力値にすると、高速入力時にルーターの更新が追いつかず文字が落ちる。
  const [draft, setDraft] = useState(query);
  const syncedQuery = useRef(query);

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
        (lesson) => (category === 'all' || lesson.category === category) && matches(lesson, query),
      ),
    [category, query],
  );

  const grouped = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        category: cat,
        lessons: filtered.filter((lesson) => lesson.category === cat.id),
      })).filter((group) => group.lessons.length > 0),
    [filtered],
  );

  function update(next: { q?: string; category?: CategoryId | 'all' }) {
    const merged = new URLSearchParams(params);
    if (next.q !== undefined) {
      if (next.q) merged.set('q', next.q);
      else merged.delete('q');
    }
    if (next.category !== undefined) {
      if (next.category === 'all') merged.delete('category');
      else merged.set('category', next.category);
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
        <div className="hero__grid">
          <div>
            <p className="eyebrow">WEB SECURITY / 図解教材</p>
            <h1 id="hero-title" className="hero__title">
              仕組みが分かると、
              <br />
              対策は選べる。
            </h1>
            <p className="hero__lead">
              XSS、CSRF、SQLインジェクション、TLS、CORS、JWT。名前は知っていても、
              「どこで何が起きるのか」は見えにくいままです。この教材は、攻撃と防御を
              <strong>図解</strong>と<strong>ブラウザ内の模擬操作</strong>で並べ、
              対策前後を同じ条件で比べられるようにしました。
            </p>
            <dl className="hero__facts">
              <div>
                <dt>教材</dt>
                <dd>{LESSONS.length}</dd>
              </div>
              <div>
                <dt>カテゴリ</dt>
                <dd>{CATEGORIES.length}</dd>
              </div>
              <div>
                <dt>教材データの送信</dt>
                <dd>なし</dd>
              </div>
            </dl>
          </div>
          <aside className="hero__note" aria-label="この教材の前提">
            <p className="hero__note-label">安全な学習のために</p>
            <ul>
              <li>攻撃コードは実行せず、結果だけを図で示します。</li>
              <li>実際のサイト・サーバー・データベースには接続しません。</li>
              <li>URL 診断や外部スキャンの機能はありません。</li>
            </ul>
            <Link to="/about" className="hero__note-link">
              教材の方針を読む <span aria-hidden="true">→</span>
            </Link>
          </aside>
        </div>
      </section>

      <section className="tool-links" aria-label="診断とリスクの入口">
        <Link className="tool-link" to="/findings">
          <span className="tool-link__title">診断の指摘から探す</span>
          <span className="tool-link__text">
            「Secure 未設定」「CWE-79」などの指摘名から、対応する教材へ逆引きできます。
          </span>
          <span className="tool-link__go" aria-hidden="true">
            →
          </span>
        </Link>
        <Link className="tool-link" to="/risk">
          <span className="tool-link__title">構成から優先度を整理する</span>
          <span className="tool-link__text">
            公開範囲・認証・機密性を答えると、成立条件と残存リスクから対応の順番を整理します。
          </span>
          <span className="tool-link__go" aria-hidden="true">
            →
          </span>
        </Link>
      </section>

      <section className="catalog" aria-labelledby="catalog-title">
        <div className="catalog__head">
          <h2 id="catalog-title" className="section-title">
            <span className="section-title__no">01</span>
            教材を探す
          </h2>
          <p className="catalog__count" role="status">
            {filtered.length} 件
            {query ? ` 「${query}」` : ''}
          </p>
        </div>

        <div className="search">
          <label className="search__label" htmlFor="lesson-search">
            キーワード検索
          </label>
          <div className="search__box">
            <span className="search__icon" aria-hidden="true">
              ⌕
            </span>
            <input
              id="lesson-search"
              ref={searchRef}
              type="search"
              value={draft}
              placeholder="例: CSRF、TLS、SameSite、JWT（/ キーで移動）"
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
                クリア
              </button>
            ) : null}
          </div>
        </div>

        <div className="chips" role="group" aria-label="カテゴリで絞り込む">
          <button
            type="button"
            className={`chip${category === 'all' ? ' is-active' : ''}`}
            onClick={() => update({ category: 'all' })}
            aria-pressed={category === 'all'}
          >
            すべて
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`chip${category === cat.id ? ' is-active' : ''}`}
              onClick={() => update({ category: cat.id })}
              aria-pressed={category === cat.id}
            >
              {cat.short}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty">
            <p className="empty__title">該当する教材がありません。</p>
            <p>キーワードを短くするか、カテゴリを「すべて」に戻してください。</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                syncedQuery.current = '';
                setDraft('');
                setParams(new URLSearchParams(), { replace: true });
              }}
            >
              条件をリセット
            </button>
          </div>
        ) : (
          <div className="catalog__groups">
            {grouped.map((group) => (
              <section key={group.category.id} className="group" aria-labelledby={`group-${group.category.id}`}>
                <div className="group__head">
                  <h3 id={`group-${group.category.id}`} className="group__title">
                    {group.category.label}
                  </h3>
                  <p className="group__desc">{group.category.description}</p>
                </div>
                <ul className="cards">
                  {group.lessons.map((lesson) => (
                    <li key={lesson.slug}>
                      <Link className="card" to={`/lessons/${lesson.slug}`}>
                        <span className="card__meta">
                          <span className="card__no">No. {String(LESSONS.indexOf(lesson) + 1).padStart(2, '0')}</span>
                          <span className="card__minutes">{lesson.minutes} 分</span>
                        </span>
                        <span className="card__title">{lesson.title}</span>
                        <span className="card__summary">{lesson.summary}</span>
                        <span className="card__tags">
                          {lesson.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="tag">
                              {tag}
                            </span>
                          ))}
                        </span>
                        <span className="card__foot">
                          教材を開く <span aria-hidden="true">→</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

