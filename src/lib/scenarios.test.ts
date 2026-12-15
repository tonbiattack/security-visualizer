import { beforeEach, describe, expect, it } from 'vitest';
import { SCENARIOS, ZONE_ORDER, scenarioById } from '../data/scenarios';
import { LESSONS } from '../data/lessons';
import {
  AXIS_IDS,
  SCENARIO_STEP_IDS,
  boundaryEdges,
  buildScenarioSteps,
  gradeScenario,
  improvedAxes,
  riskStepItems,
  scenarioCompare,
  scenarioReview,
  unknownKeys,
} from './scenarios';
import {
  SCENARIO_STEP_ORDER,
  answeredStepCount,
  clearScenarioProgress,
  getScenarioProgress,
  loadScenarioProgress,
  saveScenarioProgress,
} from './scenarioProgress';

const lessonSlugs = new Set(LESSONS.map((lesson) => lesson.slug));

function correctAnswers(scenarioId: string, lang: 'ja' | 'en' = 'ja') {
  const scenario = scenarioById(scenarioId)!;
  const steps = buildScenarioSteps(scenario, lang);
  return Object.fromEntries(steps.map((step) => [step.id, [...step.expected]])) as Record<string, string[]>;
}

describe('scenarios data', () => {
  it('架空シナリオがあり、ID と教材リンクが重複・不明にならない', () => {
    expect(SCENARIOS.map((scenario) => scenario.id)).toEqual(['ec-checkout', 'internal-api', 'ai-agent', 'cloud-workload']);
    for (const scenario of SCENARIOS) {
      expect(scenario.lessons.length).toBeGreaterThan(0);
      for (const slug of scenario.lessons) expect(lessonSlugs.has(slug)).toBe(true);
    }
  });

  it('全ての線は存在するノードを結び、ID が一意である', () => {
    for (const scenario of SCENARIOS) {
      const nodeIds = new Set(scenario.nodes.map((node) => node.id));
      expect(nodeIds.size).toBe(scenario.nodes.length);
      const edgeIds = new Set(scenario.edges.map((edge) => edge.id));
      expect(edgeIds.size).toBe(scenario.edges.length);
      for (const node of scenario.nodes) expect(ZONE_ORDER).toContain(node.zone);
      for (const edge of scenario.edges) {
        expect(nodeIds.has(edge.from)).toBe(true);
        expect(nodeIds.has(edge.to)).toBe(true);
      }
    }
  });

  it('日英どちらの文面も空ではない', () => {
    for (const scenario of SCENARIOS) {
      for (const item of [scenario.title, scenario.summary, scenario.change.summary, scenario.limits]) {
        expect(item.ja.trim().length).toBeGreaterThan(0);
        expect(item.en.trim().length).toBeGreaterThan(0);
      }
      for (const node of scenario.nodes) {
        expect(node.label.ja.trim().length).toBeGreaterThan(0);
        expect(node.label.en.trim().length).toBeGreaterThan(0);
        expect(node.detail.ja.trim().length).toBeGreaterThan(0);
        expect(node.detail.en.trim().length).toBeGreaterThan(0);
      }
      for (const edge of scenario.edges) {
        expect(edge.label.ja.trim().length).toBeGreaterThan(0);
        expect(edge.label.en.trim().length).toBeGreaterThan(0);
      }
      for (const line of scenario.constraints) {
        expect(line.ja.trim().length).toBeGreaterThan(0);
        expect(line.en.trim().length).toBeGreaterThan(0);
      }
      for (const finding of scenario.findings) {
        expect(finding.title.en.trim().length).toBeGreaterThan(0);
        expect(finding.detail.en.trim().length).toBeGreaterThan(0);
      }
      for (const log of scenario.logs) {
        expect(log.text.ja.trim().length).toBeGreaterThan(0);
        expect(log.text.en.trim().length).toBeGreaterThan(0);
      }
    }
  });
});

describe('scenario steps', () => {
  it('各シナリオで 4 つの判断が作られ、正解は選択肢の中にある', () => {
    for (const scenario of SCENARIOS) {
      for (const lang of ['ja', 'en'] as const) {
        const steps = buildScenarioSteps(scenario, lang);
        expect(steps.map((step) => step.id)).toEqual(SCENARIO_STEP_IDS);
        for (const step of steps) {
          expect(step.title.trim().length).toBeGreaterThan(0);
          expect(step.prompt.trim().length).toBeGreaterThan(0);
          expect(step.choices.length).toBeGreaterThan(0);
          expect(step.expected.length).toBeGreaterThan(0);
          const choiceIds = new Set(step.choices.map((choice) => choice.id));
          for (const id of step.expected) expect(choiceIds.has(id)).toBe(true);
        }
      }
    }
  });

  it('信頼境界は「外から内」へ入る経路だけを正解にする', () => {
    const ec = scenarioById('ec-checkout')!;
    expect(boundaryEdges(ec).map((edge) => edge.id)).toEqual([
      'e-browser-proxy',
      'e-proxy-api',
      'e-api-db',
      'e-payment-api',
    ]);
  });

  it('リスク判断の選択肢は必須 6 件までと、その他の確認事項を混ぜる', () => {
    for (const scenario of SCENARIOS) {
      const { shown, must } = riskStepItems(scenario, 'ja');
      expect(must.length).toBeGreaterThan(0);
      expect(must.length).toBeLessThanOrEqual(6);
      expect(shown.length).toBeGreaterThanOrEqual(must.length);
      for (const item of must) expect(item.severity).toBe('must');
      const step = buildScenarioSteps(scenario, 'ja').find((entry) => entry.id === 'risk')!;
      expect(step.choices.length).toBe(shown.length);
      expect(new Set(shown.map((item) => item.id)).size).toBe(shown.length);
    }
  });

  it('変更案の効果は既存の比較ロジックから導き、4 種類の軸をすべて扱う', () => {
    expect(improvedAxes(scenarioById('ec-checkout')!, 'ja')).toEqual(['detection']);
    expect(improvedAxes(scenarioById('internal-api')!, 'ja')).toEqual(['impact']);
    expect(improvedAxes(scenarioById('cloud-workload')!, 'ja')).toEqual(['reachability']);
    expect(improvedAxes(scenarioById('ai-agent')!, 'ja')).toEqual(['rootCause']);
    expect(scenarioCompare(scenarioById('ai-agent')!, 'ja').residualRisks).toEqual([]);
    expect(scenarioCompare(scenarioById('ec-checkout')!, 'ja').residualRisks.length).toBeGreaterThan(0);
  });

  it('不明の条件は profile の unknown と一致し、日英で同じ ID を正解にする', () => {
    for (const scenario of SCENARIOS) {
      const keys = unknownKeys(scenario);
      expect(keys.length).toBeGreaterThan(0);
      for (const key of keys) expect(scenario.profile[key]).toBe('unknown');
      const ja = buildScenarioSteps(scenario, 'ja');
      const en = buildScenarioSteps(scenario, 'en');
      for (let i = 0; i < ja.length; i += 1) {
        expect(en[i].id).toBe(ja[i].id);
        expect([...en[i].expected].sort()).toEqual([...ja[i].expected].sort());
      }
    }
  });

  it('リスク判断の正解は reviewDesign の must と一致する', () => {
    for (const scenario of SCENARIOS) {
      const review = scenarioReview(scenario, 'ja');
      const mustIds = review.items.filter((item) => item.severity === 'must').slice(0, 6).map((item) => item.id);
      const { must } = riskStepItems(scenario, 'ja');
      expect(must.map((item) => item.id)).toEqual(mustIds);
    }
  });
});

describe('scenario grading', () => {
  it('全問正解なら 4 / 4 になり、正解ごとの理由が付く', () => {
    for (const scenario of SCENARIOS) {
      const grade = gradeScenario(scenario, correctAnswers(scenario.id), 'ja');
      expect(grade.correctCount).toBe(4);
      expect(grade.total).toBe(4);
      for (const step of grade.steps) {
        expect(step.correct).toBe(true);
        expect(step.missing).toEqual([]);
        expect(step.extra).toEqual([]);
        expect(step.details.length).toBeGreaterThan(0);
      }
    }
  });

  it('選び漏れ・選びすぎを別々に示す', () => {
    const scenario = scenarioById('ec-checkout')!;
    const answers = correctAnswers('ec-checkout');
    const boundary = buildScenarioSteps(scenario, 'ja').find((step) => step.id === 'boundary')!;
    answers.boundary = [boundary.expected[0], 'e-admin-api'];
    const priority = buildScenarioSteps(scenario, 'ja').find((step) => step.id === 'priority')!;
    answers.priority = [...priority.expected, 'reachability'];
    const grade = gradeScenario(scenario, answers, 'ja');
    const boundaryGrade = grade.steps.find((step) => step.id === 'boundary')!;
    expect(boundaryGrade.correct).toBe(false);
    expect(boundaryGrade.missing).toHaveLength(boundary.expected.length - 1);
    expect(boundaryGrade.extra).toHaveLength(1);
    const priorityGrade = grade.steps.find((step) => step.id === 'priority')!;
    expect(priorityGrade.correct).toBe(false);
    expect(priorityGrade.extra).toHaveLength(1);
    expect(grade.correctCount).toBe(2);
  });

  it('未回答の判断は不正解として扱い、総数を 4 のまま保つ', () => {
    const scenario = scenarioById('ai-agent')!;
    const grade = gradeScenario(scenario, {}, 'ja');
    expect(grade.correctCount).toBe(0);
    expect(grade.total).toBe(4);
    for (const step of grade.steps) {
      expect(step.correct).toBe(false);
      expect(step.missing.length).toBe(step.expected.length);
    }
  });

  it('重複した選択は 1 つとして扱う', () => {
    const scenario = scenarioById('internal-api')!;
    const answers = correctAnswers('internal-api');
    const boundary = buildScenarioSteps(scenario, 'ja').find((step) => step.id === 'boundary')!;
    answers.boundary = [...boundary.expected, boundary.expected[0]];
    const grade = gradeScenario(scenario, answers, 'ja');
    expect(grade.steps.find((step) => step.id === 'boundary')!.correct).toBe(true);
  });
});

describe('scenario progress storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('シナリオごとに回答と採点状態を保存し、再読込で復元する', () => {
    let map = loadScenarioProgress();
    expect(getScenarioProgress(map, 'ec-checkout')).toEqual({ answers: {}, graded: false });
    map = saveScenarioProgress(map, 'ec-checkout', { answers: { boundary: ['e-browser-proxy'] }, graded: false });
    map = saveScenarioProgress(map, 'ai-agent', { answers: { priority: ['rootCause'] }, graded: true });
    const loaded = loadScenarioProgress();
    expect(getScenarioProgress(loaded, 'ec-checkout').answers.boundary).toEqual(['e-browser-proxy']);
    expect(getScenarioProgress(loaded, 'ai-agent').graded).toBe(true);
    expect(getScenarioProgress(loaded, 'internal-api')).toEqual({ answers: {}, graded: false });
  });

  it('回答を消しても他のシナリオの進捗は残る', () => {
    let map = saveScenarioProgress({}, 'ec-checkout', { answers: { risk: ['x'] }, graded: false });
    map = saveScenarioProgress(map, 'ai-agent', { answers: { boundary: ['e-user-app'] }, graded: true });
    map = clearScenarioProgress(map, 'ec-checkout');
    expect(map['ec-checkout']).toBeUndefined();
    expect(map['ai-agent'].graded).toBe(true);
    expect(loadScenarioProgress()['ec-checkout']).toBeUndefined();
  });

  it('壊れた保存値や未知のステップ ID を無視する', () => {
    window.localStorage.setItem(
      'sv-scenario-progress-v1',
      JSON.stringify({
        broken: { answers: { boundary: 'not-array', unknown: ['x'], risk: ['a', 3] }, graded: 'yes' },
        worse: 'string',
      }),
    );
    const loaded = loadScenarioProgress();
    expect(loaded.broken).toEqual({ answers: { risk: ['a'] }, graded: false });
    expect(loaded.worse).toEqual({ answers: {}, graded: false });
    window.localStorage.setItem('sv-scenario-progress-v1', '{not json');
    expect(loadScenarioProgress()).toEqual({});
  });

  it('回答済みステップ数を数える', () => {
    const progress = { answers: { boundary: ['a'], priority: ['impact'] }, graded: false };
    expect(answeredStepCount(progress)).toBe(2);
    expect(answeredStepCount({ answers: {}, graded: false })).toBe(0);
  });

  it('ステップ順は 4 つの定義と一致する', () => {
    expect(SCENARIO_STEP_ORDER).toEqual(SCENARIO_STEP_IDS);
    expect(AXIS_IDS).toHaveLength(4);
  });
});
