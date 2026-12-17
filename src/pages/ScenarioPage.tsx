import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewTabLink } from '../components/NewTabLink';
import { SCENARIOS, ZONE_LABEL, ZONE_ORDER, type LocalText, type Scenario } from '../data/scenarios';
import { useShell } from '../lib/lang';
import {
  AUTH_LABEL,
  AUTH_LABEL_EN,
  DB_LABEL,
  DB_LABEL_EN,
  EXPOSURE_LABEL,
  EXPOSURE_LABEL_EN,
  NETWORK_LABEL,
  NETWORK_LABEL_EN,
  PM_LABELS,
  PM_LABELS_EN,
  TRI_LABEL,
  TRI_LABEL_EN,
  lessonLabel,
  type DesignProfile,
} from '../lib/review';
import {
  SCENARIO_STEP_IDS,
  buildScenarioSteps,
  gradeScenario,
  type ScenarioLang,
  type ScenarioStepId,
} from '../lib/scenarios';
import {
  answeredStepCount,
  clearScenarioProgress,
  getScenarioProgress,
  loadScenarioProgress,
  saveScenarioProgress,
  type ScenarioProgressMap,
} from '../lib/scenarioProgress';

const TEXT = {
  ja: {
    practice: '実務で使う',
    crumb: '総合シナリオ演習',
    kicker: '実務 / 総合シナリオ演習',
    title: '総合シナリオ演習',
    summary:
      '架空のシステムの構成図・制約・ログ・診断指摘を見て、信頼境界、リスクの見立て、対策の位置づけ、追加で確認することを順に判断します。回答はブラウザ内だけに保存し、送信しません。',
    meta: (count: number) => `${count} シナリオ / 各 4 つの判断`,
    sectionPick: 'シナリオを選ぶ',
    sectionSituation: '構成と根拠',
    sectionDecide: '判断する',
    sectionResult: '採点結果と復習',
    diagramLabel: '構成図（ゾーンごとの要素）',
    diagramNote: '左ほど信頼できない側です。枠はゾーン、線はリクエストの流れを表します。',
    constraints: '制約',
    logs: 'ログ',
    findings: '診断指摘',
    conditions: '入力した条件',
    change: '変更案',
    changeNote: 'この変更の効果は「対策の位置づけ」で判断します。',
    lessons: '関連する教材',
    limits: '前提と限界',
    autoSave: '回答はこの端末のブラウザに自動保存されます。',
    resume: (answered: number, total: number) => `前回の回答が残っています（回答済み ${answered} / ${total}）。続きから判断できます。`,
    answered: (answered: number, total: number) => `回答済み ${answered} / ${total}`,
    grade: '採点する',
    gradeDisabled: '4 つの判断すべてに回答すると採点できます。',
    reset: '回答を消す',
    score: (correct: number, total: number) => `正解 ${correct} / ${total}`,
    correct: '正解',
    wrong: '要確認',
    missing: '選び足りなかったもの: ',
    extra: '選びすぎたもの: ',
    unanswered: '未回答の判断があります。',
    basis: '正解の理由',
    stepOk: 'すべての正解を選べています。',
    stepWrong: '正解と自分の回答が違います。下の理由を確認してください。',
    practiceLink: '実務で使う',
    quizLink: '固定クイズで確認する',
    defensive: '学習用の架空シナリオです。実際の診断ではなく、攻撃手順は扱いません。',
  },
  en: {
    practice: 'Practice',
    crumb: 'Scenario exercises',
    kicker: 'Practice / scenario exercises',
    title: 'Scenario exercises',
    summary:
      'Read the diagram, constraints, logs and findings of a fictional system, then judge its trust boundaries, risk assessment, what the change does and what still needs confirming. Answers are stored only in your browser and are never sent.',
    meta: (count: number) => `${count} scenarios / 4 decisions each`,
    sectionPick: 'Choose a scenario',
    sectionSituation: 'Architecture and evidence',
    sectionDecide: 'Make your decisions',
    sectionResult: 'Score and review',
    diagramLabel: 'Architecture diagram (elements by zone)',
    diagramNote: 'Trust decreases toward the left. Boxes are zones and lines are request flows.',
    constraints: 'Constraints',
    logs: 'Logs',
    findings: 'Findings',
    conditions: 'Conditions entered',
    change: 'Proposed change',
    changeNote: 'Judge the effect of this change in “Priority of the change”.',
    lessons: 'Related lessons',
    limits: 'Assumptions and limits',
    autoSave: 'Answers are saved automatically in this browser on this device.',
    resume: (answered: number, total: number) => `Previous answers are still here (${answered} of ${total} answered). You can continue.`,
    answered: (answered: number, total: number) => `${answered} of ${total} answered`,
    grade: 'Grade',
    gradeDisabled: 'Answer all four decisions to grade.',
    reset: 'Clear answers',
    score: (correct: number, total: number) => `Correct: ${correct} / ${total}`,
    correct: 'Correct',
    wrong: 'Check again',
    missing: 'Missing: ',
    extra: 'Extra: ',
    unanswered: 'Some decisions are unanswered.',
    basis: 'Why this is correct',
    stepOk: 'You selected every correct choice.',
    stepWrong: 'Your answer differs from the expected choice. Read the reasons below.',
    practiceLink: 'Practice',
    quizLink: 'Check with the fixed quiz',
    defensive: 'Fictional scenarios for learning. They are not real assessments and contain no attack steps.',
  },
};

type Text = (typeof TEXT)['ja'] | (typeof TEXT)['en'];

function loc(value: LocalText, lang: ScenarioLang): string {
  return lang === 'en' ? value.en : value.ja;
}

function profileValueLabel(profile: DesignProfile, key: keyof DesignProfile, lang: ScenarioLang): string {
  const en = lang === 'en';
  switch (key) {
    case 'exposure':
      return (en ? EXPOSURE_LABEL_EN : EXPOSURE_LABEL)[profile.exposure];
    case 'auth':
      return (en ? AUTH_LABEL_EN : AUTH_LABEL)[profile.auth];
    case 'network':
      return (en ? NETWORK_LABEL_EN : NETWORK_LABEL)[profile.network];
    case 'dbPrivilege':
      return (en ? DB_LABEL_EN : DB_LABEL)[profile.dbPrivilege];
    default:
      return (en ? TRI_LABEL_EN : TRI_LABEL)[profile[key] as 'yes' | 'no' | 'unknown'];
  }
}

const PROFILE_KEYS: (keyof DesignProfile)[] = [
  'exposure',
  'auth',
  'personalData',
  'externalCalls',
  'adminPath',
  'network',
  'waf',
  'dbPrivilege',
  'tls',
];

function ScenarioDiagram({ scenario, lang, t }: { scenario: Scenario; lang: ScenarioLang; t: Text }) {
  return (
    <div className="scenario-diagram" role="group" aria-label={t.diagramLabel}>
      {ZONE_ORDER.map((zone) => {
        const nodes = scenario.nodes.filter((node) => node.zone === zone);
        return (
          <div className="scenario-zone" key={zone}>
            <h3 className="scenario-zone__label">{loc(ZONE_LABEL[zone], lang)}</h3>
            <ul className="scenario-zone__nodes">
              {nodes.map((node) => (
                <li className="scenario-node" key={node.id}>
                  <span className="scenario-node__name">{loc(node.label, lang)}</span>
                  <span className="scenario-node__detail">{loc(node.detail, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function ScenarioPage() {
  const { lang } = useShell();
  const t = TEXT[lang];
  const [progressMap, setProgressMap] = useState<ScenarioProgressMap>(() => loadScenarioProgress());
  const [scenarioId, setScenarioId] = useState(
    () =>
      SCENARIOS.find((entry) => answeredStepCount(getScenarioProgress(loadScenarioProgress(), entry.id)) > 0)?.id ??
      SCENARIOS[0].id,
  );
  const scenario = SCENARIOS.find((entry) => entry.id === scenarioId) ?? SCENARIOS[0];
  const steps = useMemo(() => buildScenarioSteps(scenario, lang), [scenario, lang]);
  const progress = getScenarioProgress(progressMap, scenario.id);
  const grade = useMemo(() => gradeScenario(scenario, progress.answers, lang), [scenario, progress.answers, lang]);
  const answered = answeredStepCount(progress);
  const allAnswered = SCENARIO_STEP_IDS.every((id) => (progress.answers[id]?.length ?? 0) > 0);
  const en = lang === 'en';
  const profileLabels = en ? PM_LABELS_EN : PM_LABELS;
  const nodeLabel = (id: string) => {
    const node = scenario.nodes.find((entry) => entry.id === id);
    return node ? loc(node.label, lang) : id;
  };

  const update = (mutate: (current: typeof progress) => typeof progress) => {
    const current = getScenarioProgress(progressMap, scenario.id);
    const next = mutate(current);
    setProgressMap(saveScenarioProgress(progressMap, scenario.id, next));
  };

  const toggle = (stepId: ScenarioStepId, choiceId: string) => {
    update((current) => {
      const selected = current.answers[stepId] ?? [];
      const nextSelected = selected.includes(choiceId) ? selected.filter((id) => id !== choiceId) : [...selected, choiceId];
      return { answers: { ...current.answers, [stepId]: nextSelected }, graded: false };
    });
  };

  const gradeNow = () => {
    update((current) => ({ answers: current.answers, graded: true }));
  };

  const reset = () => {
    setProgressMap(clearScenarioProgress(progressMap, scenario.id));
  };

  return (
    <article className="about">
      <nav className="breadcrumb" aria-label={en ? 'Breadcrumb' : 'パンくず'}>
        <Link to="/practice">{t.practice}</Link>
        <span aria-hidden="true">/</span>
        <span>{t.crumb}</span>
      </nav>
      <header className="lesson__head">
        <p className="lesson__kicker">{t.kicker}</p>
        <h1 className="lesson__title">{t.title}</h1>
        <p className="lesson__summary">{t.summary}</p>
        <p className="lesson__meta">{t.meta(SCENARIOS.length)}</p>
      </header>

      <section className="block" aria-labelledby="scenario-pick">
        <h2 id="scenario-pick" className="section-title">
          <span className="section-title__no">01</span>
          {t.sectionPick}
        </h2>
        <div className="scenario-picker" role="group" aria-label={t.sectionPick}>
          {SCENARIOS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`scenario-tab${entry.id === scenario.id ? ' is-active' : ''}`}
              aria-pressed={entry.id === scenario.id}
              onClick={() => setScenarioId(entry.id)}
            >
              {loc(entry.title, lang)}
            </button>
          ))}
        </div>
        <p className="scenario-summary">{loc(scenario.summary, lang)}</p>
        <p className="note">{t.autoSave}</p>
        {answered > 0 && (
          <p className="note" role="status">
            {t.resume(answered, SCENARIO_STEP_IDS.length)} {t.answered(answered, SCENARIO_STEP_IDS.length)}
          </p>
        )}
        <p className="scenario-lessons">
          {t.lessons}:{' '}
          {scenario.lessons.map((slug) => (
            <NewTabLink key={slug} to={`/lessons/${slug}`}>
              {lessonLabel(slug, lang)}
            </NewTabLink>
          ))}
        </p>
      </section>

      <section className="block" aria-labelledby="scenario-situation">
        <h2 id="scenario-situation" className="section-title">
          <span className="section-title__no">02</span>
          {t.sectionSituation}
        </h2>
        <p className="note">{t.diagramNote}</p>
        <ScenarioDiagram scenario={scenario} lang={lang} t={TEXT[lang]} />
        <ol className="scenario-edges">
          {scenario.edges.map((edge) => (
            <li key={edge.id}>
              <span className="scenario-edge__flow">
                {nodeLabel(edge.from)} → {nodeLabel(edge.to)}
              </span>
              <span className="scenario-edge__label">: {loc(edge.label, lang)}</span>
            </li>
          ))}
        </ol>
        <div className="scenario-columns">
          <div>
            <h3 className="scenario-subtitle">{t.constraints}</h3>
            <ul className="notes-list">
              {scenario.constraints.map((line) => (
                <li key={loc(line, lang)}>{loc(line, lang)}</li>
              ))}
            </ul>
            <h3 className="scenario-subtitle">{t.logs}</h3>
            <ul className="notes-list scenario-logs">
              {scenario.logs.map((log) => (
                <li key={log.time}>
                  <code>{log.time}</code> {loc(log.text, lang)}
                </li>
              ))}
            </ul>
            <h3 className="scenario-subtitle">{t.findings}</h3>
            <ul className="notes-list">
              {scenario.findings.map((finding) => (
                <li key={finding.id}>
                  <strong>{loc(finding.title, lang)}</strong> — {loc(finding.detail, lang)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="scenario-subtitle">{t.conditions}</h3>
            <dl className="scenario-profile">
              {PROFILE_KEYS.map((key) => (
                <div key={key}>
                  <dt>{profileLabels[key]}</dt>
                  <dd>{profileValueLabel(scenario.profile, key, lang)}</dd>
                </div>
              ))}
            </dl>
            <div className="panel scenario-change">
              <h3 className="panel__title">{t.change}</h3>
              <p>{loc(scenario.change.summary, lang)}</p>
              <p className="note">{t.changeNote}</p>
            </div>
            <p className="note">
              {t.limits}: {loc(scenario.limits, lang)}
            </p>
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="scenario-decide">
        <h2 id="scenario-decide" className="section-title">
          <span className="section-title__no">03</span>
          {t.sectionDecide}
        </h2>
        {steps.map((step, index) => (
          <fieldset className="scenario-step" key={step.id}>
            <legend className="scenario-step__title">
              <span className="scenario-step__no">{String(index + 1).padStart(2, '0')}</span>
              {step.title}
            </legend>
            <p className="scenario-step__prompt">{step.prompt}</p>
            <div className="scenario-choices">
              {step.choices.map((choice) => {
                const checked = (progress.answers[step.id] ?? []).includes(choice.id);
                return (
                  <label key={choice.id} className={`scenario-choice${checked ? ' is-active' : ''}`}>
                    <input type="checkbox" checked={checked} onChange={() => toggle(step.id, choice.id)} />
                    <span>{choice.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={gradeNow} disabled={!allAnswered}>
            {t.grade}
          </button>
          <button type="button" className="btn btn--ghost" onClick={reset} disabled={answered === 0}>
            {t.reset}
          </button>
        </div>
        {!allAnswered && <p className="note">{t.gradeDisabled}</p>}
        <p className="note">{t.defensive}</p>
        {progress.graded && (
          <section className="scenario-result" aria-labelledby="scenario-result-title">
            <h3 id="scenario-result-title" className="section-title">
              <span className="section-title__no">04</span>
              {t.sectionResult}
            </h3>
            <p className="scenario-score" role="status">
              {t.score(grade.correctCount, grade.total)}
            </p>
            {grade.steps.map((step) => (
              <div className={`scenario-step-result${step.correct ? ' is-ok' : ' is-ng'}`} key={step.id}>
                <h4 className="scenario-step-result__title">
                  {step.title}
                  <span className={`severity severity--${step.correct ? 'must' : 'consider'}`}>
                    {step.correct ? t.correct : t.wrong}
                  </span>
                </h4>
                <p>{step.correct ? t.stepOk : t.stepWrong}</p>
                {step.missing.length > 0 && (
                  <p className="scenario-diff">
                    {t.missing}
                    {step.missing.join(en ? ', ' : '、')}
                  </p>
                )}
                {step.extra.length > 0 && (
                  <p className="scenario-diff">
                    {t.extra}
                    {step.extra.join(en ? ', ' : '、')}
                  </p>
                )}
                <p className="scenario-basis-title">{t.basis}</p>
                <ul className="scenario-details">
                  {step.details.map((detail) => (
                    <li key={detail.id}>
                      <strong>{detail.label}</strong>
                      <span>{detail.detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}
      </section>

      <nav className="row-actions" aria-label={en ? 'Related pages' : '関連ページ'}>
        <Link className="btn btn--ghost" to="/practice">
          {t.practiceLink}
        </Link>
        <Link className="btn btn--ghost" to="/quiz">
          {t.quizLink}
        </Link>
      </nav>
    </article>
  );
}
