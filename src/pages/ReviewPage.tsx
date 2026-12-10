import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProfileForm } from '../components/ProfileForm';
import {
  PM_LABELS,
  PROFILE_DEFAULT,
  REVIEW_CATEGORY_LABEL,
  RULES_VERSION,
  reviewDesign,
  reviewToMarkdown,
  type DesignProfile,
  type ReviewItem,
} from '../lib/review';
import { lessonLabel } from '../lib/review';

const STORAGE_KEY = 'sv-design-profile';

function loadProfile(): DesignProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return PROFILE_DEFAULT;
    const parsed = JSON.parse(raw) as Partial<DesignProfile>;
    return { ...PROFILE_DEFAULT, ...parsed };
  } catch {
    return PROFILE_DEFAULT;
  }
}

function useCopy(): [string, (text: string) => void] {
  const [state, setState] = useState('idle');
  return [
    state,
    (text: string) => {
      const done = () => {
        setState('copied');
        window.setTimeout(() => setState('idle'), 2000);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => setState('failed'));
      } else {
        setState('failed');
      }
    },
  ];
}

export function ReviewPage() {
  const [profile, setProfile] = useState<DesignProfile>(loadProfile);
  const [showUnknown, setShowUnknown] = useState(false);
  const result = useMemo(() => reviewDesign(profile), [profile]);
  const [copyState, copy] = useCopy();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      /* 保存できない環境でも動作は続ける */
    }
  }, [profile]);

  const markdown = useMemo(() => reviewToMarkdown(result), [result]);
  const categories = Object.keys(REVIEW_CATEGORY_LABEL) as ReviewItem['category'][];
  const unknowns = result.unknowns;

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/practice">実務で使う</Link>
        <span aria-hidden="true">/</span>
        <span>設計レビュー</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">実務 / 設計レビュー</p>
        <h1 className="lesson__title">設計レビューチェックリスト</h1>
        <p className="lesson__summary">
          構成の条件を選ぶと、確認すべき項目・理由・確認方法・教材リンク・出典をまとめます。入力はブラウザ内だけで扱い、送信しません。
        </p>
        <p className="lesson__meta">
          ルール版 {RULES_VERSION} / 入力 {Object.keys(PM_LABELS).length} 項目
        </p>
      </header>

      <section className="block" aria-labelledby="review-input">
        <h2 id="review-input" className="section-title">
          <span className="section-title__no">01</span>構成の条件
        </h2>
        <ProfileForm idPrefix="review" value={profile} onChange={setProfile} />
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={() => copy(markdown)}>
            {copyState === 'copied' ? 'コピーしました' : 'チェックリストをコピー'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setProfile(PROFILE_DEFAULT)}>
            条件を戻す
          </button>
          {copyState === 'failed' && <span className="note">この環境ではコピーできません。下の Markdown 表示から選んでください。</span>}
        </div>
        {unknowns.length > 0 && (
          <div className="panel panel--warn">
            <p className="panel__title">不明のまま残っている条件: {unknowns.length} 件</p>
            <p>
              「不明」は安全の根拠にしていません。分かる範囲で埋めると、確認項目が具体的になります。
              <button type="button" className="link-button" onClick={() => setShowUnknown((value) => !value)}>
                {showUnknown ? '隠す' : '一覧を見る'}
              </button>
            </p>
            {showUnknown && (
              <ul className="notes-list">
                {unknowns.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="block" aria-labelledby="review-result">
        <h2 id="review-result" className="section-title">
          <span className="section-title__no">02</span>チェックリスト（{result.items.length} 項目）
        </h2>
        {categories.map((category) => {
          const items = result.items.filter((item) => item.category === category);
          if (!items.length) return null;
          return (
            <section key={category} className="review-category" aria-labelledby={`review-cat-${category}`}>
              <h3 id={`review-cat-${category}`} className="review-category__title">
                {REVIEW_CATEGORY_LABEL[category]}
              </h3>
              <ul className="checklist">
                {items.map((item) => (
                  <li key={item.id} className="checklist__item">
                    <div className="checklist__head">
                      <span className={`severity severity--${item.severity}`}>
                        {item.severity === 'must' ? '必須' : item.severity === 'should' ? '推奨' : '検討'}
                      </span>
                      <span className="checklist__title">{item.title}</span>
                    </div>
                    <p className="checklist__reason">{item.reason}</p>
                    <dl className="checklist__meta">
                      <div>
                        <dt>想定される影響</dt>
                        <dd>{item.impact}</dd>
                      </div>
                      <div>
                        <dt>確認する内容</dt>
                        <dd>{item.howToCheck}</dd>
                      </div>
                      <div>
                        <dt>担当の候補</dt>
                        <dd>{item.role}</dd>
                      </div>
                    </dl>
                    <p className="checklist__links">
                      教材:{' '}
                      {item.lessons.map((slug) => (
                        <Link key={slug} to={`/lessons/${slug}`}>
                          {lessonLabel(slug)}
                        </Link>
                      ))}
                      {item.sources.map((source) => (
                        <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                          出典: {source.label}
                        </a>
                      ))}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <details className="markdown-export">
          <summary>Markdown として表示（共有・保存用）</summary>
          <pre className="output-code">{markdown}</pre>
        </details>
        <details className="markdown-export">
          <summary>前提と限界</summary>
          <ul className="notes-list">
            {result.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
            <li>{result.limits}</li>
          </ul>
        </details>
      </section>
    </article>
  );
}
