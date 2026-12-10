import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CHAIN_SCENARIOS, CHAIN_MAP } from '../data/practice/chains';
import { LESSONS } from '../data/lessons';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

export function ChainPage() {
  const [scenarioId, setScenarioId] = useState(CHAIN_SCENARIOS[0].id);
  const scenario = CHAIN_MAP.get(scenarioId) ?? CHAIN_SCENARIOS[0];
  const nodeLabel = new Map(scenario.nodes.map((node) => [node.id, node.label]));

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label="パンくず">
        <Link to="/">教材一覧</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">影響の連鎖</span>
      </nav>

      <header className="lesson__head">
        <h1 className="lesson__title">影響の連鎖</h1>
        <p className="lesson__summary">
          1 つの弱点が、どの条件で次の段階へ進むのかを並べて示します。どこで止められるか、
          止められない場合に何が起きるかを確認するための図です。架空の構成だけを使い、攻撃の実行手順は扱いません。
        </p>
      </header>

      <section className="block" aria-labelledby="chain-select">
        <h2 id="chain-select" className="section-title">
          <span className="section-title__no">01</span>シナリオ
        </h2>
        <div className="chain-tabs" role="tablist" aria-label="連鎖のシナリオ">
          {CHAIN_SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === scenario.id}
              className={`chip chip--button${item.id === scenario.id ? ' is-active' : ''}`}
              onClick={() => setScenarioId(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <p className="note">{scenario.premise}</p>
      </section>

      <section className="block" aria-labelledby="chain-flow">
        <h2 id="chain-flow" className="section-title">
          <span className="section-title__no">02</span>連鎖と防御点
        </h2>

        <ol className="chain-flow" aria-label="構成の流れ">
          {scenario.nodes.map((node) => (
            <li key={node.id} className="chain-node">
              <p className="chain-node__label">{node.label}</p>
              <p className="chain-node__detail">{node.detail}</p>
            </li>
          ))}
        </ol>

        <ol className="chain-steps">
          {scenario.steps.map((step, index) => (
            <li key={step.id} className="chain-step">
              <div className="chain-step__head">
                <span className="chain-step__no">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="chain-step__title">{step.title}</h3>
                <span className="chain-step__move">
                  {nodeLabel.get(step.from)} <span aria-hidden="true">→</span> {nodeLabel.get(step.to)}
                </span>
              </div>
              <dl className="chain-step__facts">
                <div>
                  <dt>成立する条件</dt>
                  <dd>{step.condition}</dd>
                </div>
                <div>
                  <dt>起きること</dt>
                  <dd>{step.impact}</dd>
                </div>
              </dl>
              <ul className="chain-breaks">
                {step.breaks.map((item) => (
                  <li key={item.defense} className={`chain-break chain-break--${item.effect}`}>
                    <span className="chain-break__tag">{item.effect === 'breaks' ? '遮断' : '低減'}</span>
                    <span className="chain-break__name">{item.defense}</span>
                    <span className="chain-break__note">{item.note}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <p className="note">{scenario.limits}</p>
      </section>

      <section className="block" aria-labelledby="chain-lessons">
        <h2 id="chain-lessons" className="section-title">
          <span className="section-title__no">03</span>関連する教材
        </h2>
        <ul className="link-list">
          {scenario.lessons.map((slug) => (
            <li key={slug}>
              <Link to={`/lessons/${slug}`}>{LESSON_TITLE.get(slug) ?? slug}</Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
