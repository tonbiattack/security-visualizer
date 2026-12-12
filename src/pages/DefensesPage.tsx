import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  COMBO_PRESETS,
  COMBO_PRESET_EN,
  DEFENSES,
  DEFENSE_EN,
  effectOf,
  type ComboPreset,
} from '../data/practice/defenses';
import type { RiskTopicId } from '../lib/risk';
import { useShell } from '../lib/lang';

const EFFECT_LABEL = {
  root: '原因を断つ',
  mitigation: '検知・低減',
  partial: '一部だけ効く',
  none: '効果なし',
} as const;

const EFFECT_LABEL_EN = {
  root: 'Removes the cause',
  mitigation: 'Detects and mitigates',
  partial: 'Only partly effective',
  none: 'No effect',
} as const;

const EFFECT_TONE = {
  root: 'ok',
  mitigation: 'warn',
  partial: 'info',
  none: 'bad',
} as const;

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '防御策の組合せ',
    title: '防御策の組合せ',
    lead: 'リスクに対して、選んだ対策が「原因を断つのか」「検知・低減なのか」を確認します。WAF や監視だけを選んだときに、原因が残ったままであることを見落とさないための整理です。',
    topic: '対象のリスク',
    theme: 'テーマ',
    select: '対策を選ぶ',
    root: '原因',
    mitigation: '低減',
    result: '組合せの評価',
    empty: '対策を選ぶと、このテーマに対する効き方が表示されます。',
    limits: '限界:',
    summary: (root: number, mitigation: number) => `原因を断つ対策: ${root} 件 / 検知・低減: ${mitigation} 件`,
    warn: '原因を断つ対策が選ばれていません。検知・低減だけでは、条件がそろうと成立します。',
    note: '評価は教材で扱う範囲の整理です。実際の運用では、設定の反映漏れ、検知の未整備、権限の過剰など、選んだ対策が機能しない条件も確認してください。',
    breadcrumb: 'パンくず',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Defense combinations',
    title: 'Defense combinations',
    lead: 'Check whether the defenses you pick remove the cause or only detect and mitigate it. The point is not to miss that the cause remains when you choose only a WAF or monitoring.',
    topic: 'Risk to review',
    theme: 'Topic',
    select: 'Choose defenses',
    root: 'Cause',
    mitigation: 'Mitigation',
    result: 'Evaluation',
    empty: 'Choose defenses to see how they affect this topic.',
    limits: 'Limits:',
    summary: (root: number, mitigation: number) => `Fixes that remove the cause: ${root} / Detect and mitigate: ${mitigation}`,
    warn: 'No fix that removes the cause is selected. Detection and mitigation alone still allow it once the conditions line up.',
    note: 'This evaluation is a learning aid. In real operations, also check the conditions under which the chosen defenses fail, such as missed configuration rollouts, missing detection or excessive privileges.',
    breadcrumb: 'breadcrumb',
  },
} as const;

export function DefensesPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const effectLabel = lang === 'en' ? EFFECT_LABEL_EN : EFFECT_LABEL;
  const [topicId, setTopicId] = useState<RiskTopicId>(RISK_TOPICS[0].id);
  const [selected, setSelected] = useState<string[]>(['code-fix']);

  const topic = RISK_TOPICS.find((item) => item.id === topicId) ?? RISK_TOPICS[0];
  const topicTitle = lang === 'en' ? ((topic as { titleEn?: string }).titleEn ?? topic.title) : topic.title;
  const topicSubtitle = lang === 'en' ? ((topic as { subtitleEn?: string }).subtitleEn ?? topic.subtitle) : topic.subtitle;
  const evaluations = useMemo(
    () => selected.map((id) => effectOf(topicId, id as (typeof DEFENSES)[number]['id'], lang)),
    [selected, topicId, lang],
  );

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function applyPreset(preset: ComboPreset) {
    setSelected([...preset.defenses]);
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={text.breadcrumb}>
        <Link to="/">{text.crumbHome}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{text.crumb}</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">{text.title}</h1>
        <p className="lesson__summary">{text.lead}</p>
      </header>

      <section className="block" aria-labelledby="def-topic">
        <h2 id="def-topic" className="section-title">
          <span className="section-title__no">01</span>
          {text.topic}
        </h2>
        <label className="field field--select">
          <span className="field__label">{text.theme}</span>
          <select value={topicId} onChange={(event) => setTopicId(event.target.value as RiskTopicId)}>
            {RISK_TOPICS.map((item) => (
              <option key={item.id} value={item.id}>
                {lang === 'en' ? ((item as { titleEn?: string }).titleEn ?? item.title) : item.title}
              </option>
            ))}
          </select>
        </label>
        <p className="note">{topicSubtitle}</p>
      </section>

      <section className="block" aria-labelledby="def-select">
        <h2 id="def-select" className="section-title">
          <span className="section-title__no">02</span>
          {text.select}
        </h2>
        <div className="def-presets">
          {COMBO_PRESETS.map((preset) => (
            <button key={preset.id} type="button" className="chip chip--button" onClick={() => applyPreset(preset)}>
              {lang === 'en' ? (COMBO_PRESET_EN[preset.id]?.label ?? preset.label) : preset.label}
            </button>
          ))}
        </div>
        <ul className="def-picker">
          {DEFENSES.map((defense) => {
            const en = DEFENSE_EN[defense.id];
            return (
              <li key={defense.id}>
                <label className={`def-option${selected.includes(defense.id) ? ' is-selected' : ''}`}>
                  <input
                    type="checkbox"
                    checked={selected.includes(defense.id)}
                    onChange={() => toggle(defense.id)}
                  />
                  <span>
                    <strong>{lang === 'en' ? en.label : defense.label}</strong>
                    <span className="def-option__kind">{defense.kind === 'root' ? text.root : text.mitigation}</span>
                    <span className="def-option__summary">{lang === 'en' ? en.summary : defense.summary}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="block" aria-labelledby="def-result">
        <h2 id="def-result" className="section-title">
          <span className="section-title__no">03</span>
          {text.result}
        </h2>

        {evaluations.length === 0 ? (
          <p className="note">{text.empty}</p>
        ) : (
          <ul className="def-results">
            {evaluations.map((evaluation) => {
              const defense = DEFENSES.find((item) => item.id === evaluation.defense);
              const en = defense ? DEFENSE_EN[defense.id] : undefined;
              return (
                <li key={evaluation.defense} className={`def-result def-result--${EFFECT_TONE[evaluation.kind]}`}>
                  <div className="def-result__head">
                    <h3>{lang === 'en' ? (en?.label ?? evaluation.defense) : (defense?.label ?? evaluation.defense)}</h3>
                    <span className={`status status--${EFFECT_TONE[evaluation.kind]}`}>
                      {effectLabel[evaluation.kind]}
                    </span>
                  </div>
                  <p>{evaluation.note}</p>
                  <p className="def-result__limits">
                    {text.limits} {lang === 'en' ? en?.limits : defense?.limits}
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        <div className="def-summary" aria-live="polite">
          <p>{text.summary(evaluations.filter((item) => item.kind === 'root').length, evaluations.filter((item) => item.kind === 'mitigation' || item.kind === 'partial').length)}</p>
          {evaluations.length > 0 && !evaluations.some((item) => item.kind === 'root') ? (
            <p className="def-summary__warn">{text.warn}</p>
          ) : null}
        </div>

        <p className="note">{text.note}</p>
        <p className="note">{lang === 'en' ? `Topic: ${topicTitle}` : ''}</p>
      </section>
    </article>
  );
}
