import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { CHAIN_SCENARIOS, CHAIN_MAP } from '../data/practice/chains';
import { CHAIN_EN } from '../data/practice/chainsI18n';
import { LESSONS } from '../data/lessons';
import { useShell } from '../lib/lang';

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

const TEXT = {
  ja: {
    crumbHome: '教材一覧',
    crumb: '影響の連鎖',
    title: '影響の連鎖',
    lead: '1 つの弱点が、どの条件で次の段階へ進むのかを並べて示します。どこで止められるか、止められない場合に何が起きるかを確認するための図です。架空の構成だけを使い、攻撃の実行手順は扱いません。',
    scenario: 'シナリオ',
    scenarioLabel: '連鎖のシナリオ',
    flow: '連鎖と防御点',
    flowLabel: '構成の流れ',
    condition: '成立する条件',
    impact: '起きること',
    breaks: '遮断',
    reduces: '低減',
    lessons: '関連する教材',
    breadcrumb: 'パンくず',
  },
  en: {
    crumbHome: 'Lessons',
    crumb: 'Attack chains',
    title: 'Attack chains',
    lead: 'These diagrams line up the conditions under which one weakness leads to the next stage. Use them to see where the chain can be stopped and what happens when it cannot. Everything is fictional; no runnable attack procedure is included.',
    scenario: 'Scenario',
    scenarioLabel: 'Chain scenarios',
    flow: 'Chain and break points',
    flowLabel: 'Flow of the setup',
    condition: 'Condition that lets it through',
    impact: 'What happens',
    breaks: 'Breaks',
    reduces: 'Reduces',
    lessons: 'Related lessons',
    breadcrumb: 'breadcrumb',
  },
} as const;

export function ChainPage() {
  const { lang } = useShell();
  const text = TEXT[lang];
  const [scenarioId, setScenarioId] = useState(CHAIN_SCENARIOS[0].id);
  const scenario = CHAIN_MAP.get(scenarioId) ?? CHAIN_SCENARIOS[0];
  const en = lang === 'en' ? CHAIN_EN[scenario.id] : undefined;
  const nodeLabel = new Map(
    scenario.nodes.map((node) => [node.id, en?.nodes[node.id]?.label ?? node.label]),
  );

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

      <section className="block" aria-labelledby="chain-select">
        <h2 id="chain-select" className="section-title">
          <span className="section-title__no">01</span>
          {text.scenario}
        </h2>
        <div className="chain-tabs" role="tablist" aria-label={text.scenarioLabel}>
          {CHAIN_SCENARIOS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === scenario.id}
              className={`chip chip--button${item.id === scenario.id ? ' is-active' : ''}`}
              onClick={() => setScenarioId(item.id)}
            >
              {lang === 'en' ? (CHAIN_EN[item.id]?.title ?? item.title) : item.title}
            </button>
          ))}
        </div>
        <p className="note">{en?.premise ?? scenario.premise}</p>
      </section>

      <section className="block" aria-labelledby="chain-flow">
        <h2 id="chain-flow" className="section-title">
          <span className="section-title__no">02</span>
          {text.flow}
        </h2>

        <ol className="chain-flow" aria-label={text.flowLabel}>
          {scenario.nodes.map((node) => (
            <li key={node.id} className="chain-node">
              <p className="chain-node__label">{en?.nodes[node.id]?.label ?? node.label}</p>
              <p className="chain-node__detail">{en?.nodes[node.id]?.detail ?? node.detail}</p>
            </li>
          ))}
        </ol>

        <ol className="chain-steps">
          {scenario.steps.map((step, index) => {
            const stepEn = en?.steps[step.id];
            return (
              <li key={step.id} className="chain-step">
                <div className="chain-step__head">
                  <span className="chain-step__no">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="chain-step__title">{stepEn?.title ?? step.title}</h3>
                  <span className="chain-step__move">
                    {nodeLabel.get(step.from)} <span aria-hidden="true">→</span> {nodeLabel.get(step.to)}
                  </span>
                </div>
                <dl className="chain-step__facts">
                  <div>
                    <dt>{text.condition}</dt>
                    <dd>{stepEn?.condition ?? step.condition}</dd>
                  </div>
                  <div>
                    <dt>{text.impact}</dt>
                    <dd>{stepEn?.impact ?? step.impact}</dd>
                  </div>
                </dl>
                <ul className="chain-breaks">
                  {step.breaks.map((item, breakIndex) => (
                    <li key={item.defense} className={`chain-break chain-break--${item.effect}`}>
                      <span className="chain-break__tag">
                        {item.effect === 'breaks' ? text.breaks : text.reduces}
                      </span>
                      <span className="chain-break__name">
                        {stepEn?.breaks[breakIndex]?.defense ?? item.defense}
                      </span>
                      <span className="chain-break__note">
                        {stepEn?.breaks[breakIndex]?.note ?? item.note}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ol>

        <p className="note">{en?.limits ?? scenario.limits}</p>
      </section>

      <section className="block" aria-labelledby="chain-lessons">
        <h2 id="chain-lessons" className="section-title">
          <span className="section-title__no">03</span>
          {text.lessons}
        </h2>
        <ul className="link-list">
          {scenario.lessons.map((slug) => (
            <li key={slug}>
              <NewTabLink to={`/lessons/${slug}`}>{LESSON_TITLE.get(slug) ?? slug}</NewTabLink>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
