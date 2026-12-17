import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import {
  AI_MODEL_HOSTING_LABEL,
  AI_MODEL_HOSTING_LABEL_EN,
  AI_PROFILE_DEFAULT,
  AI_PROFILE_LABELS,
  AI_PROFILE_LABELS_EN,
  AI_REVIEW_CATEGORY_LABEL,
  AI_REVIEW_CATEGORY_LABEL_EN,
  AI_RULES_VERSION,
  AI_SOURCE_VERSIONS,
  AI_TRI_LABEL,
  AI_TRI_LABEL_EN,
  aiResidualToJson,
  aiResidualToMarkdown,
  aiReviewToJson,
  aiReviewToMarkdown,
  compareAiResidual,
  reviewAiDesign,
  type AiModelHosting,
  type AiProfile,
  type AiReviewCategory,
  type AiReviewItem,
  type AiRiskLevel,
  type AiResidualChange,
} from '../lib/aiReview';
import { lessonLabel } from '../lib/review';
import { useShell } from '../lib/lang';

const STORAGE_KEY = 'sv-ai-profile';

const TEXT = {
  ja: {
    home: 'ホーム',
    practice: '実務で使う',
    crumb: 'AI・LLM 設計レビュー',
    kicker: '実務 / AI・LLM 設計レビュー',
    title: 'AI・LLM システム向け設計レビューと残存リスク比較',
    summary:
      'モデル・RAG・MCP・ツール・外部API・データ保存・承認などの条件を選ぶと、信頼境界・認可・入力/出力・最小権限・監査・情報漏洩の確認事項と、対策前後の残存リスクを表示します。入力はブラウザ内だけで扱い、送信しません。',
    meta: (version: string, checkedOn: string) => `ルール版 ${version} / 出典確認日 ${checkedOn}`,
    sectionInput: 'AI システムの条件（After）',
    sectionBefore: '変更前の条件（Before）',
    sectionResult: (count: number) => `チェックリスト（${count} 項目）`,
    sectionResidual: '残存リスクの比較',
    copy: 'チェックリストをコピー',
    copyResidual: '比較をコピー',
    copyJson: 'JSON をコピー',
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
    lessons: '教材: ',
    sources: '出典: ',
    markdownSummary: 'Markdown として表示（共有・保存用）',
    limitsSummary: '前提と限界',
    sourcesSummary: '出典と確認日',
    before: 'Before',
    after: 'After',
    axis: '軸',
    change: '変化',
    residualTitle: '残るリスクと次に確認すること',
    noResidual: '残るリスクはありません（入力した前提の範囲で）。',
    risk: { low: '低', medium: '中', high: '高', unknown: '不明' },
    changeLabel: { improved: '改善', worsened: '悪化', unchanged: '変化なし', unknown: '判定不能' },
    modelLabel: 'モデルの実行場所',
    triLabel: 'あり / なし / 不明',
  },
  en: {
    home: 'Home',
    practice: 'Practice',
    crumb: 'AI / LLM design review',
    kicker: 'Practice / AI and LLM design review',
    title: 'AI and LLM design review and residual risk comparison',
    summary:
      'Choose conditions such as model hosting, RAG, MCP, tools, outbound APIs, data storage and approval to see checks for trust boundaries, authorization, input/output, least privilege, audit and data leakage, plus the residual risk before and after a change. Your input stays in the browser and is never sent.',
    meta: (version: string, checkedOn: string) => `Rules version ${version} / sources checked ${checkedOn}`,
    sectionInput: 'AI system conditions (After)',
    sectionBefore: 'Conditions before the change (Before)',
    sectionResult: (count: number) => `Checklist (${count} items)`,
    sectionResidual: 'Residual risk comparison',
    copy: 'Copy checklist',
    copyResidual: 'Copy comparison',
    copyJson: 'Copy JSON',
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
    lessons: 'Lessons: ',
    sources: 'Sources: ',
    markdownSummary: 'Show as Markdown (to share or save)',
    limitsSummary: 'Assumptions and limits',
    sourcesSummary: 'Sources and checked dates',
    before: 'Before',
    after: 'After',
    axis: 'Axis',
    change: 'Change',
    residualTitle: 'Remaining risk and next checks',
    noResidual: 'No remaining risk within the conditions you entered.',
    risk: { low: 'Low', medium: 'Medium', high: 'High', unknown: 'Unknown' },
    changeLabel: { improved: 'Improved', worsened: 'Worsened', unchanged: 'Unchanged', unknown: 'Cannot tell' },
    modelLabel: 'Model hosting',
    triLabel: 'Yes / No / Unknown',
  },
};

function loadProfile(): AiProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return AI_PROFILE_DEFAULT;
    const parsed = JSON.parse(raw) as Partial<AiProfile>;
    return { ...AI_PROFILE_DEFAULT, ...parsed };
  } catch {
    return AI_PROFILE_DEFAULT;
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

function AiProfileForm({
  idPrefix,
  value,
  onChange,
  lang,
}: {
  idPrefix: string;
  value: AiProfile;
  onChange: (next: AiProfile) => void;
  lang: 'ja' | 'en';
}) {
  const labels = lang === 'en' ? AI_PROFILE_LABELS_EN : AI_PROFILE_LABELS;
  const tri = lang === 'en' ? AI_TRI_LABEL_EN : AI_TRI_LABEL;
  const modelLabels = lang === 'en' ? AI_MODEL_HOSTING_LABEL_EN : AI_MODEL_HOSTING_LABEL;
  const triKeys = (Object.keys(labels) as (keyof AiProfile)[]).filter((key) => key !== 'model');
  return (
    <div className="ai-profile">
      <div className="field">
        <label className="field__label" htmlFor={`${idPrefix}-model`}>
          {labels.model}
        </label>
        <select
          id={`${idPrefix}-model`}
          className="field__select"
          value={value.model}
          onChange={(event) => onChange({ ...value, model: event.target.value as AiModelHosting })}
        >
          {(['hosted', 'self-hosted', 'unknown'] as AiModelHosting[]).map((option) => (
            <option key={option} value={option}>
              {modelLabels[option]}
            </option>
          ))}
        </select>
      </div>
      <div className="ai-profile__grid">
        {triKeys.map((key) => {
          const id = `${idPrefix}-${key}`;
          return (
            <div key={key} className="field">
              <label className="field__label" htmlFor={id}>
                {labels[key]}
              </label>
              <select
                id={id}
                className="field__select"
                value={value[key] as string}
                onChange={(event) => onChange({ ...value, [key]: event.target.value })}
              >
                {(['yes', 'no', 'unknown'] as const).map((option) => (
                  <option key={option} value={option}>
                    {tri[option]}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AiReviewPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [after, setAfter] = useState<AiProfile>(loadProfile);
  const [before, setBefore] = useState<AiProfile>(AI_PROFILE_DEFAULT);
  const [showUnknown, setShowUnknown] = useState(false);
  const [copyState, copy] = useCopy();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(after));
    } catch {
      /* 保存できない環境でも動作は続ける */
    }
  }, [after]);

  const review = useMemo(() => reviewAiDesign(after, lang), [after, lang]);
  const residual = useMemo(() => compareAiResidual(before, after, lang), [before, after, lang]);
  const markdown = useMemo(() => aiReviewToMarkdown(review, lang), [review, lang]);
  const residualMarkdown = useMemo(() => aiResidualToMarkdown(residual, lang), [residual, lang]);
  const json = useMemo(() => aiReviewToJson(review), [review]);
  const residualJson = useMemo(() => aiResidualToJson(residual), [residual]);
  const categoryLabels = lang === 'en' ? AI_REVIEW_CATEGORY_LABEL_EN : AI_REVIEW_CATEGORY_LABEL;
  const categories = Object.keys(categoryLabels) as AiReviewCategory[];
  const unknowns = review.unknowns;

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={lang === 'en' ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/">{t.home}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.crumb}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(AI_RULES_VERSION, review.checkedOn)}</p>
      </header>

      <section className="block" aria-labelledby="ai-review-input">
        <h2 id="ai-review-input" className="section-title">
          <span className="section-title__no">01</span>
          {t.sectionInput}
        </h2>
        <AiProfileForm idPrefix="ai-after" value={after} onChange={setAfter} lang={lang} />
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={() => copy(markdown)}>
            {copyState === 'copied' ? t.copied : t.copy}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setAfter(AI_PROFILE_DEFAULT)}>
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

      <section className="block" aria-labelledby="ai-review-result">
        <h2 id="ai-review-result" className="section-title">
          <span className="section-title__no">02</span>
          {t.sectionResult(review.items.length)}
        </h2>
        {categories.map((category) => {
          const items = review.items.filter((item) => item.category === category);
          if (!items.length) return null;
          return (
            <section key={category} className="review-category" aria-labelledby={`ai-review-cat-${category}`}>
              <h3 id={`ai-review-cat-${category}`} className="review-category__title">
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
            {review.assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
            <li>{review.limits}</li>
          </ul>
        </details>
        <details className="markdown-export">
          <summary>{t.sourcesSummary}</summary>
          <ul className="notes-list">
            {AI_SOURCE_VERSIONS.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label}
                </a>{' '}
                ({source.version} / {source.checkedOn})
              </li>
            ))}
          </ul>
        </details>
      </section>

      <section className="block" aria-labelledby="ai-review-residual">
        <h2 id="ai-review-residual" className="section-title">
          <span className="section-title__no">03</span>
          {t.sectionResidual}
        </h2>
        <div className="compare-columns">
          <div className="panel">
            <h3 className="panel__title">{t.sectionBefore}</h3>
            <AiProfileForm idPrefix="ai-before" value={before} onChange={setBefore} lang={lang} />
          </div>
          <div className="panel">
            <h3 className="panel__title">{t.after}</h3>
            <AiProfileForm idPrefix="ai-after-compare" value={after} onChange={setAfter} lang={lang} />
          </div>
        </div>
        <div className="axes-grid">
          {residual.axes.map((axis) => (
            <div key={axis.key} className="axis-card">
              <h3 className="axis-card__title">{axis.label}</h3>
              <p className="compare-item__status">
                {t.risk[axis.before as AiRiskLevel]} → {t.risk[axis.after as AiRiskLevel]}（
                {t.changeLabel[axis.change as AiResidualChange]}）
              </p>
              <p className="compare-item__reason">{axis.reason}</p>
            </div>
          ))}
        </div>
        <div className="panel">
          <p className="panel__title">{t.residualTitle}</p>
          {residual.residualRisks.length ? (
            <ul className="notes-list">
              {residual.residualRisks.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <p className="note">{t.noResidual}</p>
          )}
          <ul className="notes-list">
            {residual.nextChecks.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={() => copy(residualMarkdown)}>
            {copyState === 'copied' ? t.copied : t.copyResidual}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => copy(residualJson)}>
            {t.copyJson}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => copy(json)}>
            {t.copyJson}
          </button>
        </div>
        <details className="markdown-export">
          <summary>{t.markdownSummary}</summary>
          <pre className="output-code">{residualMarkdown}</pre>
        </details>
        <details className="markdown-export">
          <summary>{t.limitsSummary}</summary>
          <ul className="notes-list">
            <li>{residual.limits}</li>
          </ul>
        </details>
      </section>
    </article>
  );
}

export type { AiReviewItem };
