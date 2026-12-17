import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { ProfileForm } from '../components/ProfileForm';
import { ROLE_EN } from '../data/practice/rolesI18n';
import {
  PM_LABELS,
  PM_LABELS_EN,
  PROFILE_DEFAULT,
  REVIEW_CATEGORY_LABEL,
  REVIEW_CATEGORY_LABEL_EN,
  RULES_VERSION,
  reviewDesign,
  reviewToMarkdown,
  type DesignProfile,
  type ReviewItem,
} from '../lib/review';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const STORAGE_KEY = 'sv-design-profile';

const TEXT = {
  ja: {
    practice: '実務で使う',
    crumb: '設計レビュー',
    kicker: '実務 / 設計レビュー',
    title: '設計レビューチェックリスト',
    summary:
      '構成の条件を選ぶと、確認すべき項目・理由・確認方法・教材リンク・出典をまとめます。入力はブラウザ内だけで扱い、送信しません。',
    meta: (version: string, count: number) => `ルール版 ${version} / 入力 ${count} 項目`,
    sectionInput: '構成の条件',
    sectionResult: (count: number) => `チェックリスト（${count} 項目）`,
    copy: 'チェックリストをコピー',
    copied: 'コピーしました',
    copyFailed: 'この環境ではコピーできません。下の Markdown 表示から選んでください。',
    reset: '条件を戻す',
    unknownTitle: (count: number) => `不明のまま残っている条件: ${count} 件`,
    unknownBody: '「不明」は安全の根拠にしていません。分かる範囲で埋めると、確認項目が具体的になります。',
    show: '一覧を見る',
    hide: '隠す',
    severity: { must: '必須', should: '推奨', consider: '検討' },
    impact: '想定される影響',
    howToCheck: '確認する内容',
    role: '担当の候補',
    lessons: '教材: ',
    sources: '出典: ',
    markdownSummary: 'Markdown として表示（共有・保存用）',
    limitsSummary: '前提と限界',
  },
  en: {
    practice: 'Practice',
    crumb: 'Design review',
    kicker: 'Practice / design review',
    title: 'Design review checklist',
    summary:
      'Choose the conditions of your design to get the items to check, why they matter, how to check them, lesson links, and sources. Your input stays in the browser and is never sent.',
    meta: (version: string, count: number) => `Rules version ${version} / ${count} inputs`,
    sectionInput: 'Design conditions',
    sectionResult: (count: number) => `Checklist (${count} items)`,
    copy: 'Copy checklist',
    copied: 'Copied',
    copyFailed: 'Copying is not available in this environment. Select from the Markdown view below.',
    reset: 'Reset conditions',
    unknownTitle: (count: number) => `Conditions still unknown: ${count}`,
    unknownBody:
      '“Unknown” is never used as evidence of safety. Filling in what you know makes the checks more specific.',
    show: 'Show list',
    hide: 'Hide',
    severity: { must: 'Must', should: 'Should', consider: 'Consider' },
    impact: 'Possible impact',
    howToCheck: 'What to check',
    role: 'Suggested owner',
    lessons: 'Lessons: ',
    sources: 'Sources: ',
    markdownSummary: 'Show as Markdown (to share or save)',
    limitsSummary: 'Assumptions and limits',
  },
};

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
  const { lang } = useShell();
  const t = TEXT[lang];
  const [profile, setProfile] = useState<DesignProfile>(loadProfile);
  const [showUnknown, setShowUnknown] = useState(false);
  const result = useMemo(() => reviewDesign(profile, lang), [profile, lang]);
  const [copyState, copy] = useCopy();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      /* 保存できない環境でも動作は続ける */
    }
  }, [profile]);

  const markdown = useMemo(() => reviewToMarkdown(result, lang), [result, lang]);
  const categoryLabels = lang === 'en' ? REVIEW_CATEGORY_LABEL_EN : REVIEW_CATEGORY_LABEL;
  const categories = Object.keys(categoryLabels) as ReviewItem['category'][];
  const unknowns = result.unknowns;

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.crumb}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(RULES_VERSION, Object.keys(lang === 'en' ? PM_LABELS_EN : PM_LABELS).length)}</p>
        <p className="note">
          <NewTabLink to="/review/ai">{lang === 'en' ? 'AI / LLM design review and residual risk →' : 'AI・LLM システム向け設計レビューと残存リスク →'}</NewTabLink>
        </p>
      </header>

      <section className="block" aria-labelledby="review-input">
        <h2 id="review-input" className="section-title">
          <span className="section-title__no">01</span>
          {t.sectionInput}
        </h2>
        <ProfileForm idPrefix="review" value={profile} onChange={setProfile} lang={lang} />
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={() => copy(markdown)}>
            {copyState === 'copied' ? t.copied : t.copy}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setProfile(PROFILE_DEFAULT)}>
            {t.reset}
          </button>
          {copyState === 'failed' && <span className="note">{t.copyFailed}</span>}
        </div>
        {unknowns.length > 0 && (
          <div className="panel panel--warn">
            <p className="panel__title">{t.unknownTitle(unknowns.length)}</p>
            <p>
              {t.unknownBody}
              <button type="button" className="link-button" onClick={() => setShowUnknown((value) => !value)}>
                {showUnknown ? t.hide : t.show}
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
          <span className="section-title__no">02</span>
          {t.sectionResult(result.items.length)}
        </h2>
        {categories.map((category) => {
          const items = result.items.filter((item) => item.category === category);
          if (!items.length) return null;
          return (
            <section key={category} className="review-category" aria-labelledby={`review-cat-${category}`}>
              <h3 id={`review-cat-${category}`} className="review-category__title">
                {categoryLabels[category]}
              </h3>
              <ul className="checklist">
                {items.map((item) => (
                  <li key={item.id} className="checklist__item">
                    <div className="checklist__head">
                      <span className={`severity severity--${item.severity}`}>{t.severity[item.severity]}</span>
                      <span className="checklist__title">{item.title}</span>
                    </div>
                    <p className="checklist__reason">{item.reason}</p>
                    <dl className="checklist__meta">
                      <div>
                        <dt>{t.impact}</dt>
                        <dd>{item.impact}</dd>
                      </div>
                      <div>
                        <dt>{t.howToCheck}</dt>
                        <dd>{item.howToCheck}</dd>
                      </div>
                      <div>
                        <dt>{t.role}</dt>
                        <dd>{lang === 'en' ? ROLE_EN[item.role]?.label ?? item.role : item.role}</dd>
                      </div>
                    </dl>
                    <p className="checklist__links">
                      {t.lessons}
                      {item.lessons.map((slug) => (
                        <NewTabLink key={slug} to={`/lessons/${slug}`}>
                          {lessonLabel(slug, lang)}
                        </NewTabLink>
                      ))}
                      {item.sources.map((source) => (
                        <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                          {t.sources}
                          {source.label}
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
          <summary>{t.markdownSummary}</summary>
          <pre className="output-code">{markdown}</pre>
        </details>
        <details className="markdown-export">
          <summary>{t.limitsSummary}</summary>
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

