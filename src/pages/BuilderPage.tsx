import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { LESSON_EN } from '../data/lessonsI18n';
import { LESSONS } from '../data/lessons';
import { useShell } from '../lib/lang';

type ElementId = 'browser' | 'cdn' | 'waf' | 'app' | 'auth' | 'api' | 'db' | 'files' | 'external' | 'admin' | 'job';

interface CatalogItem {
  id: ElementId;
  label: string;
  role: string;
  lessonSlug: string;
  risk: string;
}

const CATALOG: Record<'ja' | 'en', CatalogItem[]> = {
  ja: [
    { id: 'browser', label: 'ブラウザ', role: '利用者の端末', lessonSlug: 'xss', risk: '表示する内容のエスケープと CSP を確認する。' },
    { id: 'cdn', label: 'CDN', role: '静的配信・キャッシュ', lessonSlug: 'same-origin-cors', risk: 'キャッシュする範囲とオリジンの扱いを確認する。' },
    { id: 'waf', label: 'WAF', role: '入口の検知・遮断', lessonSlug: 'sql-injection', risk: 'WAF は検知・低減で、原因は別に残る。' },
    { id: 'app', label: 'Web アプリ', role: '画面とサーバー処理', lessonSlug: 'sql-injection', risk: '入力の解釈・出力・認可の実装を確認する。' },
    { id: 'auth', label: '認証', role: 'ログインとセッション', lessonSlug: 'session-fixation', risk: 'ログイン時のセッション再発行と Cookie 属性を確認する。' },
    { id: 'api', label: 'API', role: '画面以外の入口', lessonSlug: 'jwt', risk: '認可とトークン検証を入口ごとに確認する。' },
    { id: 'db', label: 'DB', role: 'データの保存', lessonSlug: 'sql-injection', risk: '接続権限とクエリの組み立てを確認する。' },
    { id: 'files', label: 'ファイル', role: 'アップロード・配信', lessonSlug: 'directory-traversal', risk: 'パスの解決と保存先の権限を確認する。' },
    { id: 'external', label: '外部サービス', role: '外部 API・決済など', lessonSlug: 'ssrf', risk: '取得先・送信先を許可リストで限定する。' },
    { id: 'admin', label: '管理画面', role: '管理者向けの操作', lessonSlug: 'session-idor', risk: '管理者の認可と操作ログを確認する。' },
    { id: 'job', label: 'バッチ', role: '定期処理・連携', lessonSlug: 'command-injection', risk: '外部コマンドや入力の扱いを確認する。' },
  ],
  en: [
    { id: 'browser', label: 'Browser', role: 'User device', lessonSlug: 'xss', risk: 'Check output escaping and CSP.' },
    { id: 'cdn', label: 'CDN', role: 'Static delivery and cache', lessonSlug: 'same-origin-cors', risk: 'Check what is cached and how origins are handled.' },
    { id: 'waf', label: 'WAF', role: 'Detect and block at the edge', lessonSlug: 'sql-injection', risk: 'A WAF detects and mitigates; the cause remains.' },
    { id: 'app', label: 'Web app', role: 'UI and server logic', lessonSlug: 'sql-injection', risk: 'Check input parsing, output and authorization.' },
    { id: 'auth', label: 'Authentication', role: 'Login and session', lessonSlug: 'session-fixation', risk: 'Check session renewal at login and cookie attributes.' },
    { id: 'api', label: 'API', role: 'Non-UI entry point', lessonSlug: 'jwt', risk: 'Check authorization and token validation per entry point.' },
    { id: 'db', label: 'Database', role: 'Data storage', lessonSlug: 'sql-injection', risk: 'Check connection privileges and query construction.' },
    { id: 'files', label: 'Files', role: 'Upload and delivery', lessonSlug: 'directory-traversal', risk: 'Check path resolution and storage permissions.' },
    { id: 'external', label: 'External service', role: 'Third-party APIs and payments', lessonSlug: 'ssrf', risk: 'Limit fetch and send destinations with an allowlist.' },
    { id: 'admin', label: 'Admin console', role: 'Administrative operations', lessonSlug: 'session-idor', risk: 'Check admin authorization and action logging.' },
    { id: 'job', label: 'Batch job', role: 'Scheduled work and integrations', lessonSlug: 'command-injection', risk: 'Check how external commands and input are handled.' },
  ],
};

const TEXT = {
  ja: {
    crumbHome: '実務で使う',
    crumb: '構成図ビルダー',
    kicker: '実務 / 構成図',
    title: '構成図ビルダー',
    lead: '要素を並べて、リクエストが通る順番を整理します。並べた要素に応じて、確認したい点と教材を表示します。画像ではなく編集できるデータとして保存できます。',
    add: '要素を追加する',
    addLabel: (label: string) => `${label} を追加`,
    hint: '上から順に「利用者 → アプリ → データ」の流れで並べます。最大 12 要素。',
    flow: '流れ',
    count: (n: number) => `${n} 要素`,
    empty: 'まだ要素がありません。上のボタンから追加してください。',
    lesson: '教材',
    up: (label: string) => `${label} を上へ`,
    down: (label: string) => `${label} を下へ`,
    remove: (label: string) => `${label} を削除`,
    removeLabel: '削除',
    share: '共有 URL を作る',
    reset: '初期構成に戻す',
    shareUrl: '共有 URL:',
    notes: '確認したい点',
    md: 'Markdown として表示',
    breadcrumb: 'パンくず',
    mdTitle: '# 構成の流れ',
    mdIntro: '利用者のリクエストは、次の順に通ります。',
    mdChecks: '## 確認したい点',
    mdNote: '学習用の整理です。実際の構成・設定を確認した結果ではありません。',
  },
  en: {
    crumbHome: 'Practice',
    crumb: 'Architecture builder',
    kicker: 'Practice / Architecture',
    title: 'Architecture builder',
    lead: 'Line up elements to show the order a request travels through them. Based on what you place, the page shows what to check and which lessons apply. It is saved as editable data, not an image.',
    add: 'Add elements',
    addLabel: (label: string) => `Add ${label}`,
    hint: 'Order them top to bottom as user → app → data. Up to 12 elements.',
    flow: 'Flow',
    count: (n: number) => `${n} element${n === 1 ? '' : 's'}`,
    empty: 'No elements yet. Add one from the buttons above.',
    lesson: 'Lesson',
    up: (label: string) => `Move ${label} up`,
    down: (label: string) => `Move ${label} down`,
    remove: (label: string) => `Remove ${label}`,
    removeLabel: 'Remove',
    share: 'Create share URL',
    reset: 'Reset to default',
    shareUrl: 'Share URL:',
    notes: 'Points to check',
    md: 'Show as Markdown',
    breadcrumb: 'breadcrumb',
    mdTitle: '# Architecture flow',
    mdIntro: 'A user request passes through these elements in this order.',
    mdChecks: '## Points to check',
    mdNote: 'A learning aid. This is not the result of reviewing a real setup or configuration.',
  },
} as const;

const STORAGE_KEY = 'sv-flow';

function catalogOf(list: CatalogItem[], id: ElementId): CatalogItem {
  return list.find((item) => item.id === id) ?? list[0];
}

function decodeFlow(value: string | null, list: CatalogItem[]): ElementId[] | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(atob(value)) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((id): id is ElementId => list.some((item) => item.id === id)).slice(0, 12);
  } catch {
    return null;
  }
}

export function BuilderPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const catalog = CATALOG[lang];
  const lessonTitle = (slug: string) => (lang === 'en' ? (LESSON_EN[slug]?.title ?? slug) : (LESSONS.find((l) => l.slug === slug)?.title ?? slug));
  const [params, setParams] = useSearchParams();
  const [flow, setFlow] = useState<ElementId[]>(() => {
    const fromUrl = decodeFlow(params.get('flow'), catalog);
    if (fromUrl) return fromUrl;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) return parsed.filter((id): id is ElementId => catalog.some((item) => item.id === id));
      }
    } catch {
      /* 初期値に戻す */
    }
    return ['browser', 'app', 'db'];
  });
  const [share, setShare] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(flow));
    } catch {
      /* 保存できない環境でも動作は続ける */
    }
  }, [flow]);

  const notes = useMemo(() => {
    const unique = new Map<string, { title: string; risk: string; slug: string }>();
    for (const id of flow) {
      const item = catalogOf(catalog, id);
      if (!unique.has(item.id)) unique.set(item.id, { title: item.label, risk: item.risk, slug: item.lessonSlug });
    }
    return [...unique.values()];
  }, [flow, catalog]);

  const markdown = useMemo(() => {
    const lines = [text.mdTitle, '', text.mdIntro, ''];
    flow.forEach((id, index) => {
      const item = catalogOf(catalog, id);
      lines.push(`${index + 1}. **${item.label}** (${item.role})`);
    });
    lines.push('', text.mdChecks, '');
    notes.forEach((note) => lines.push(`- ${note.title}: ${note.risk}`));
    lines.push('', text.mdNote);
    return lines.join('\n');
  }, [flow, notes, catalog, text]);

  const add = (id: ElementId) => setFlow((current) => (current.length >= 12 ? current : [...current, id]));
  const removeAt = (index: number) => setFlow((current) => current.filter((_, i) => i !== index));
  const move = (index: number, delta: number) =>
    setFlow((current) => {
      const next = [...current];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const makeShare = () => {
    const encoded = btoa(JSON.stringify(flow));
    const url = `${window.location.origin}${window.location.pathname}#/build?flow=${encoded}`;
    setShare(url);
    setParams({ flow: encoded }, { replace: true });
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => undefined);
  };

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={text.breadcrumb}>
        <Link to="/practice">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span>{text.crumb}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{text.kicker}</p>
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="builder-palette">
        <h2 id="builder-palette" className="section-title">
          <span className="section-title__no">01</span>
          {text.add}
        </h2>
        <div className="builder-palette">
          {catalog.map((item) => (
            <button key={item.id} type="button" className="btn btn--ghost" onClick={() => add(item.id)} aria-label={text.addLabel(item.label)}>
              + {item.label}
            </button>
          ))}
        </div>
        <p className="note">{text.hint}</p>
      </section>

      <section className="block" aria-labelledby="builder-flow">
        <h2 id="builder-flow" className="section-title">
          <span className="section-title__no">02</span>
          {text.flow}（{text.count(flow.length)}）
        </h2>
        {flow.length === 0 ? (
          <p className="note">{text.empty}</p>
        ) : (
          <ol className="flow">
            {flow.map((id, index) => {
              const item = catalogOf(catalog, id);
              return (
                <li key={`${id}-${index}`} className="flow__item">
                  <span className="flow__index">{String(index + 1).padStart(2, '0')}</span>
                  <div className="flow__body">
                    <p className="flow__label">{item.label}</p>
                    <p className="flow__role">{item.role}</p>
                    <NewTabLink className="flow__lesson" to={`/lessons/${item.lessonSlug}`}>
                      {text.lesson}: {lessonTitle(item.lessonSlug)}
                    </NewTabLink>
                  </div>
                  <div className="flow__actions">
                    <button type="button" className="btn btn--ghost" onClick={() => move(index, -1)} disabled={index === 0} aria-label={text.up(item.label)}>
                      ↑
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => move(index, 1)} disabled={index === flow.length - 1} aria-label={text.down(item.label)}>
                      ↓
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => removeAt(index)} aria-label={text.remove(item.label)}>
                      {text.removeLabel}
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={makeShare}>
            {text.share}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setFlow(['browser', 'app', 'db'])}>
            {text.reset}
          </button>
        </div>
        {share && (
          <p className="note">
            {text.shareUrl} <code>{share}</code>
          </p>
        )}
      </section>

      <section className="block" aria-labelledby="builder-notes">
        <h2 id="builder-notes" className="section-title">
          <span className="section-title__no">03</span>
          {text.notes}（{notes.length}{lang === 'en' ? ' items' : ' 件'}）
        </h2>
        <ul className="checklist">
          {notes.map((note) => (
            <li key={note.title} className="checklist__item">
              <div className="checklist__head">
                <span className="checklist__title">{note.title}</span>
              </div>
              <p className="checklist__reason">{note.risk}</p>
              <p className="checklist__links">
                {text.lesson}: <NewTabLink to={`/lessons/${note.slug}`}>{lessonTitle(note.slug)}</NewTabLink>
              </p>
            </li>
          ))}
        </ul>
        <details className="markdown-export">
          <summary>{text.md}</summary>
          <pre className="output-code">{markdown}</pre>
        </details>
      </section>
    </article>
  );
}
