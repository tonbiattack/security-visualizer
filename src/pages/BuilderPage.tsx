import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { lessonLabel } from '../lib/review';

type ElementId = 'browser' | 'cdn' | 'waf' | 'app' | 'auth' | 'api' | 'db' | 'files' | 'external' | 'admin' | 'job';

interface CatalogItem {
  id: ElementId;
  label: string;
  role: string;
  lessonSlug: string;
  risk: string;
}

const CATALOG: CatalogItem[] = [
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
];

const STORAGE_KEY = 'sv-flow';

function catalogOf(id: ElementId): CatalogItem {
  return CATALOG.find((item) => item.id === id) ?? CATALOG[0];
}

function decodeFlow(value: string | null): ElementId[] | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(atob(value)) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((id): id is ElementId => CATALOG.some((item) => item.id === id)).slice(0, 12);
  } catch {
    return null;
  }
}

export function BuilderPage() {
  const [params, setParams] = useSearchParams();
  const [flow, setFlow] = useState<ElementId[]>(() => {
    const fromUrl = decodeFlow(params.get('flow'));
    if (fromUrl) return fromUrl;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) return parsed.filter((id): id is ElementId => CATALOG.some((item) => item.id === id));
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
      const item = catalogOf(id);
      if (!unique.has(item.id)) unique.set(item.id, { title: item.label, risk: item.risk, slug: item.lessonSlug });
    }
    return [...unique.values()];
  }, [flow]);

  const markdown = useMemo(() => {
    const lines = ['# 構成の流れ', '', '利用者のリクエストは、次の順に通ります。', ''];
    flow.forEach((id, index) => {
      const item = catalogOf(id);
      lines.push(`${index + 1}. **${item.label}**（${item.role}）`);
    });
    lines.push('', '## 確認したい点', '');
    notes.forEach((note) => lines.push(`- ${note.title}: ${note.risk}`));
    lines.push('', '学習用の整理です。実際の構成・設定を確認した結果ではありません。');
    return lines.join('\n');
  }, [flow, notes]);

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
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/practice">実務で使う</Link>
        <span aria-hidden="true">/</span>
        <span>構成図ビルダー</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">実務 / 構成図</p>
        <h1 className="lesson__title">構成図ビルダー</h1>
        <p className="lesson__summary">
          要素を並べて、リクエストが通る順番を整理します。並べた要素に応じて、確認したい点と教材を表示します。画像ではなく編集できるデータとして保存できます。
        </p>
      </header>

      <section className="block" aria-labelledby="builder-palette">
        <h2 id="builder-palette" className="section-title">
          <span className="section-title__no">01</span>要素を追加する
        </h2>
        <div className="builder-palette">
          {CATALOG.map((item) => (
            <button key={item.id} type="button" className="btn btn--ghost" onClick={() => add(item.id)} aria-label={`${item.label} を追加`}>
              + {item.label}
            </button>
          ))}
        </div>
        <p className="note">上から順に「利用者 → アプリ → データ」の流れで並べます。最大 12 要素。</p>
      </section>

      <section className="block" aria-labelledby="builder-flow">
        <h2 id="builder-flow" className="section-title">
          <span className="section-title__no">02</span>流れ（{flow.length} 要素）
        </h2>
        {flow.length === 0 ? (
          <p className="note">まだ要素がありません。上のボタンから追加してください。</p>
        ) : (
          <ol className="flow">
            {flow.map((id, index) => {
              const item = catalogOf(id);
              return (
                <li key={`${id}-${index}`} className="flow__item">
                  <span className="flow__index">{String(index + 1).padStart(2, '0')}</span>
                  <div className="flow__body">
                    <p className="flow__label">{item.label}</p>
                    <p className="flow__role">{item.role}</p>
                    <Link className="flow__lesson" to={`/lessons/${item.lessonSlug}`}>
                      教材: {lessonLabel(item.lessonSlug)}
                    </Link>
                  </div>
                  <div className="flow__actions">
                    <button type="button" className="btn btn--ghost" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`${item.label} を上へ`}>
                      ↑
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => move(index, 1)} disabled={index === flow.length - 1} aria-label={`${item.label} を下へ`}>
                      ↓
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => removeAt(index)} aria-label={`${item.label} を削除`}>
                      削除
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={makeShare}>
            共有 URL を作る
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setFlow(['browser', 'app', 'db'])}>
            初期構成に戻す
          </button>
        </div>
        {share && (
          <p className="note">
            共有 URL: <code>{share}</code>
          </p>
        )}
      </section>

      <section className="block" aria-labelledby="builder-notes">
        <h2 id="builder-notes" className="section-title">
          <span className="section-title__no">03</span>確認したい点（{notes.length} 件）
        </h2>
        <ul className="checklist">
          {notes.map((note) => (
            <li key={note.title} className="checklist__item">
              <div className="checklist__head">
                <span className="checklist__title">{note.title}</span>
              </div>
              <p className="checklist__reason">{note.risk}</p>
              <p className="checklist__links">
                教材: <Link to={`/lessons/${note.slug}`}>{lessonLabel(note.slug)}</Link>
              </p>
            </li>
          ))}
        </ul>
        <details className="markdown-export">
          <summary>Markdown として表示</summary>
          <pre className="output-code">{markdown}</pre>
        </details>
      </section>
    </article>
  );
}
