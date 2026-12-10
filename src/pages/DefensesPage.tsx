import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RISK_TOPICS } from '../data/riskTopics';
import {
  COMBO_PRESETS,
  DEFENSES,
  effectOf,
  type ComboPreset,
} from '../data/practice/defenses';
import type { RiskTopicId } from '../lib/risk';

const EFFECT_LABEL = {
  root: '原因を断つ',
  mitigation: '検知・低減',
  partial: '一部だけ効く',
  none: '効果なし',
} as const;

const EFFECT_TONE = {
  root: 'ok',
  mitigation: 'warn',
  partial: 'info',
  none: 'bad',
} as const;

export function DefensesPage() {
  const [topicId, setTopicId] = useState<RiskTopicId>(RISK_TOPICS[0].id);
  const [selected, setSelected] = useState<string[]>(['code-fix']);

  const topic = RISK_TOPICS.find((item) => item.id === topicId) ?? RISK_TOPICS[0];
  const evaluations = useMemo(
    () => selected.map((id) => effectOf(topicId, id as (typeof DEFENSES)[number]['id'])),
    [selected, topicId],
  );

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function applyPreset(preset: ComboPreset) {
    setSelected([...preset.defenses]);
  }

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">防御策の組合せ</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">防御策の組合せ</h1>
        <p className="lesson__summary">
          リスクに対して、選んだ対策が「原因を断つのか」「検知・低減なのか」を確認します。
          WAF や監視だけを選んだときに、原因が残ったままであることを見落とさないための整理です。
        </p>
      </header>

      <section className="block" aria-labelledby="def-topic">
        <h2 id="def-topic" className="section-title">
          <span className="section-title__no">01</span>対象のリスク
        </h2>
        <label className="field field--select">
          <span className="field__label">テーマ</span>
          <select value={topicId} onChange={(event) => setTopicId(event.target.value as RiskTopicId)}>
            {RISK_TOPICS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <p className="note">{topic.subtitle}</p>
      </section>

      <section className="block" aria-labelledby="def-select">
        <h2 id="def-select" className="section-title">
          <span className="section-title__no">02</span>対策を選ぶ
        </h2>
        <div className="def-presets">
          {COMBO_PRESETS.map((preset) => (
            <button key={preset.id} type="button" className="chip chip--button" onClick={() => applyPreset(preset)}>
              {preset.label}
            </button>
          ))}
        </div>
        <ul className="def-picker">
          {DEFENSES.map((defense) => (
            <li key={defense.id}>
              <label className={`def-option${selected.includes(defense.id) ? ' is-selected' : ''}`}>
                <input
                  type="checkbox"
                  checked={selected.includes(defense.id)}
                  onChange={() => toggle(defense.id)}
                />
                <span>
                  <strong>{defense.label}</strong>
                  <span className="def-option__kind">{defense.kind === 'root' ? '原因' : '低減'}</span>
                  <span className="def-option__summary">{defense.summary}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section className="block" aria-labelledby="def-result">
        <h2 id="def-result" className="section-title">
          <span className="section-title__no">03</span>組合せの評価
        </h2>

        {evaluations.length === 0 ? (
          <p className="note">対策を選ぶと、このテーマに対する効き方が表示されます。</p>
        ) : (
          <ul className="def-results">
            {evaluations.map((evaluation) => {
              const defense = DEFENSES.find((item) => item.id === evaluation.defense);
              return (
                <li key={evaluation.defense} className={`def-result def-result--${EFFECT_TONE[evaluation.kind]}`}>
                  <div className="def-result__head">
                    <h3>{defense?.label ?? evaluation.defense}</h3>
                    <span className={`status status--${EFFECT_TONE[evaluation.kind]}`}>
                      {EFFECT_LABEL[evaluation.kind]}
                    </span>
                  </div>
                  <p>{evaluation.note}</p>
                  <p className="def-result__limits">限界: {defense?.limits}</p>
                </li>
              );
            })}
          </ul>
        )}

        <div className="def-summary" aria-live="polite">
          <p>
            原因を断つ対策: {evaluations.filter((item) => item.kind === 'root').length} 件 / 検知・低減:{' '}
            {evaluations.filter((item) => item.kind === 'mitigation' || item.kind === 'partial').length} 件
          </p>
          {evaluations.length > 0 && !evaluations.some((item) => item.kind === 'root') ? (
            <p className="def-summary__warn">
              原因を断つ対策が選ばれていません。検知・低減だけでは、条件がそろうと成立します。
            </p>
          ) : null}
        </div>

        <p className="note">
          評価は教材で扱う範囲の整理です。実際の運用では、設定の反映漏れ、検知の未整備、権限の過剰など、
          選んだ対策が機能しない条件も確認してください。
        </p>
      </section>
    </article>
  );
}
