import { compareDesign, type CompareResult, type DesignSnapshot } from './compare';
import { PM_LABELS, PM_LABELS_EN, reviewDesign, type DesignProfile, type ReviewItem, type ReviewResult } from './review';
import { ZONE_ORDER, type LocalText, type Scenario, type ScenarioEdge, type ZoneId } from '../data/scenarios';

export type ScenarioLang = 'ja' | 'en';

export type ScenarioStepId = 'boundary' | 'risk' | 'priority' | 'follow-up';

export const SCENARIO_STEP_IDS: ScenarioStepId[] = ['boundary', 'risk', 'priority', 'follow-up'];

export interface ScenarioChoice {
  id: string;
  label: string;
}

export interface ScenarioStep {
  id: ScenarioStepId;
  title: string;
  prompt: string;
  choices: ScenarioChoice[];
  /** 正解の選択肢 ID。 */
  expected: string[];
}

export interface StepDetail {
  id: string;
  label: string;
  detail: string;
}

export interface ScenarioStepGrade {
  id: ScenarioStepId;
  title: string;
  prompt: string;
  correct: boolean;
  answer: string[];
  expected: string[];
  missing: string[];
  extra: string[];
  /** 正解それぞれの理由または前提。 */
  details: StepDetail[];
}

export interface ScenarioGrade {
  scenarioId: string;
  steps: ScenarioStepGrade[];
  correctCount: number;
  total: number;
}

export const AXIS_IDS = ['rootCause', 'reachability', 'impact', 'detection'] as const;
export type AxisId = (typeof AXIS_IDS)[number];

export const AXIS_LABEL: Record<AxisId, LocalText> = {
  rootCause: { ja: '原因を断つ根本対策', en: 'A root-cause fix' },
  reachability: { ja: '到達しにくくする', en: 'Harder to reach' },
  impact: { ja: '被害範囲を限定する', en: 'Narrower impact' },
  detection: { ja: '検知・低減のみ（原因は残る）', en: 'Detection / reduction only (cause remains)' },
};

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

function text(value: LocalText, lang: ScenarioLang): string {
  return lang === 'en' ? value.en : value.ja;
}

function zoneRank(zone: ZoneId): number {
  return ZONE_ORDER.indexOf(zone);
}

function nodeLabel(scenario: Scenario, id: string, lang: ScenarioLang): string {
  const node = scenario.nodes.find((entry) => entry.id === id);
  return node ? text(node.label, lang) : id;
}

function edgeLabel(scenario: Scenario, edge: ScenarioEdge, lang: ScenarioLang): string {
  return `${nodeLabel(scenario, edge.from, lang)} → ${nodeLabel(scenario, edge.to, lang)}：${text(edge.label, lang)}`;
}

/** 信頼できない側から、より内側のゾーンへ入る経路。 */
export function boundaryEdges(scenario: Scenario): ScenarioEdge[] {
  const byId = new Map(scenario.nodes.map((node) => [node.id, node]));
  return scenario.edges.filter((edge) => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) return false;
    return zoneRank(from.zone) < zoneRank(to.zone);
  });
}

export function scenarioReview(scenario: Scenario, lang: ScenarioLang): ReviewResult {
  return reviewDesign(scenario.profile, lang);
}

export function scenarioCompare(scenario: Scenario, lang: ScenarioLang): CompareResult {
  const before: DesignSnapshot = { ...scenario.profile, defenses: [] };
  const after: DesignSnapshot = { ...scenario.profile, defenses: [], ...scenario.change.after };
  return compareDesign(before, after, lang);
}

/** リスク判断の選択肢。必須項目を最大 6 件、その他を最大 3 件に絞る。 */
export function riskStepItems(scenario: Scenario, lang: ScenarioLang): { shown: ReviewItem[]; must: ReviewItem[] } {
  const result = reviewDesign(scenario.profile, lang);
  const must = result.items.filter((item) => item.severity === 'must').slice(0, 6);
  const others = result.items.filter((item) => item.severity !== 'must').slice(0, 3);
  const shown: ReviewItem[] = [];
  const max = Math.max(must.length, others.length);
  for (let i = 0; i < max; i += 1) {
    if (must[i]) shown.push(must[i]);
    if (others[i]) shown.push(others[i]);
  }
  return { shown, must };
}

/** 比較の改善軸。選択肢 4 種のうち、結果が空でない軸を正解とする。 */
export function improvedAxes(scenario: Scenario, lang: ScenarioLang): AxisId[] {
  const result = scenarioCompare(scenario, lang);
  return AXIS_IDS.filter((axis) => result.axes[axis].length > 0);
}

/** まだ不明のまま残っている条件のキー。 */
export function unknownKeys(scenario: Scenario): (keyof DesignProfile)[] {
  return PROFILE_KEYS.filter((key) => scenario.profile[key] === 'unknown');
}

export function buildScenarioSteps(scenario: Scenario, lang: ScenarioLang): ScenarioStep[] {
  const en = lang === 'en';
  const boundaries = boundaryEdges(scenario);
  const { shown, must } = riskStepItems(scenario, lang);
  const axes = improvedAxes(scenario, lang);
  const unknowns = unknownKeys(scenario);
  const labels = en ? PM_LABELS_EN : PM_LABELS;

  return [
    {
      id: 'boundary',
      title: en ? 'Trust boundaries' : '信頼境界',
      prompt: en ? 'Which paths cross into a more trusted zone?' : '信頼できない側から、より内側のゾーンへ入る経路はどれですか。',
      choices: scenario.edges.map((edge) => ({ id: edge.id, label: edgeLabel(scenario, edge, lang) })),
      expected: boundaries.map((edge) => edge.id),
    },
    {
      id: 'risk',
      title: en ? 'Risk assessment' : 'リスクの見立て',
      prompt: en
        ? 'Using the review rules, which checks are rated “must” for this design? Choose all that apply.'
        : 'この構成をレビューのルールに当てはめたとき、「必須」と判定される確認事項はどれですか。すべて選んでください。',
      choices: shown.map((item) => ({ id: item.id, label: item.title })),
      expected: must.map((item) => item.id),
    },
    {
      id: 'priority',
      title: en ? 'Priority of the change' : '対策の位置づけ',
      prompt: en ? 'How does the proposed change affect the design?' : '提案された変更は、どの効果に当たりますか。すべて選んでください。',
      choices: AXIS_IDS.map((axis) => ({ id: axis, label: text(AXIS_LABEL[axis], lang) })),
      expected: axes,
    },
    {
      id: 'follow-up',
      title: en ? 'What to confirm next' : '追加で確認すること',
      prompt: en ? 'Which conditions are still unknown and must be confirmed?' : 'まだ「不明」のままで、追加の確認が必要な条件はどれですか。すべて選んでください。',
      choices: PROFILE_KEYS.map((key) => ({ id: key, label: labels[key] })),
      expected: unknowns,
    },
  ];
}

function stepDetails(scenario: Scenario, stepId: ScenarioStepId, lang: ScenarioLang, expected: string[]): StepDetail[] {
  const en = lang === 'en';
  if (stepId === 'boundary') {
    const boundaries = boundaryEdges(scenario);
    return expected
      .map((id) => boundaries.find((edge) => edge.id === id))
      .filter((edge): edge is ScenarioEdge => Boolean(edge))
      .map((edge) => ({
        id: edge.id,
        label: edgeLabel(scenario, edge, lang),
        detail: en
          ? 'It enters a zone that is trusted more than its source. Even calls that look internal need the same check.'
          : '送信元より内側のゾーンへ入る経路です。「社内だから」と飛ばさず、境界として確認します。',
      }));
  }
  if (stepId === 'risk') {
    const result = reviewDesign(scenario.profile, lang);
    return expected
      .map((id) => result.items.find((item) => item.id === id))
      .filter((item): item is ReviewItem => Boolean(item))
      .map((item) => ({ id: item.id, label: item.title, detail: item.reason }));
  }
  if (stepId === 'priority') {
    const result = scenarioCompare(scenario, lang);
    return expected
      .filter((id): id is AxisId => (AXIS_IDS as readonly string[]).includes(id))
      .map((axis) => ({
        id: axis,
        label: text(AXIS_LABEL[axis], lang),
        detail: result.axes[axis][0] ?? (en ? 'No topic falls under this axis.' : 'この軸に該当するテーマはありません。'),
      }));
  }
  const labels = en ? PM_LABELS_EN : PM_LABELS;
  return expected
    .filter((id): id is keyof DesignProfile => (PROFILE_KEYS as string[]).includes(id))
    .map((key) => ({
      id: key,
      label: labels[key],
      detail: en
        ? 'Still unknown. “Unknown” is never treated as evidence of safety; confirm it before lowering the risk.'
        : '「不明」のままです。「不明」は安全の根拠にせず、リスクを下げる前に確認します。',
    }));
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((item) => set.has(item));
}

export function gradeScenario(
  scenario: Scenario,
  answers: Partial<Record<ScenarioStepId, string[]>>,
  lang: ScenarioLang,
): ScenarioGrade {
  const steps = buildScenarioSteps(scenario, lang);
  const graded: ScenarioStepGrade[] = steps.map((step) => {
    const answer = [...new Set(answers[step.id] ?? [])];
    const expected = [...step.expected];
    const correct = sameSet(answer, expected);
    const missing = expected.filter((id) => !answer.includes(id));
    const extra = answer.filter((id) => !expected.includes(id));
    const choiceLabel = (id: string) => step.choices.find((choice) => choice.id === id)?.label ?? id;
    return {
      id: step.id,
      title: step.title,
      prompt: step.prompt,
      correct,
      answer,
      expected,
      missing: missing.map(choiceLabel),
      extra: extra.map(choiceLabel),
      details: stepDetails(scenario, step.id, lang, expected),
    };
  });
  return {
    scenarioId: scenario.id,
    steps: graded,
    correctCount: graded.filter((step) => step.correct).length,
    total: graded.length,
  };
}

export function stepTitle(stepId: ScenarioStepId, lang: ScenarioLang): string {
  const en = lang === 'en';
  if (stepId === 'boundary') return en ? 'Trust boundaries' : '信頼境界';
  if (stepId === 'risk') return en ? 'Risk assessment' : 'リスクの見立て';
  if (stepId === 'priority') return en ? 'Priority of the change' : '対策の位置づけ';
  return en ? 'What to confirm next' : '追加で確認すること';
}
