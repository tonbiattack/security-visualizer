import type { ScenarioStepId } from './scenarios';

const STORAGE_KEY = 'sv-scenario-progress-v1';

export interface ScenarioProgress {
  answers: Partial<Record<ScenarioStepId, string[]>>;
  graded: boolean;
}

export type ScenarioProgressMap = Record<string, ScenarioProgress>;

const STEP_IDS: ScenarioStepId[] = ['boundary', 'risk', 'priority', 'follow-up'];

function sanitize(raw: unknown): ScenarioProgress {
  const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const answersInput = record.answers && typeof record.answers === 'object' ? (record.answers as Record<string, unknown>) : {};
  const answers: Partial<Record<ScenarioStepId, string[]>> = {};
  for (const id of STEP_IDS) {
    const value = answersInput[id];
    if (Array.isArray(value)) {
      answers[id] = value.filter((item): item is string => typeof item === 'string');
    }
  }
  return { answers, graded: record.graded === true };
}

export function loadScenarioProgress(): ScenarioProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const map: ScenarioProgressMap = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      map[id] = sanitize(value);
    }
    return map;
  } catch {
    return {};
  }
}

export function getScenarioProgress(map: ScenarioProgressMap, scenarioId: string): ScenarioProgress {
  return map[scenarioId] ?? { answers: {}, graded: false };
}

export function saveScenarioProgress(map: ScenarioProgressMap, scenarioId: string, progress: ScenarioProgress): ScenarioProgressMap {
  const next = { ...map, [scenarioId]: progress };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 保存できない環境でも学習は続けられるようにする。
    }
  }
  return next;
}

export function clearScenarioProgress(map: ScenarioProgressMap, scenarioId: string): ScenarioProgressMap {
  const next = { ...map };
  delete next[scenarioId];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 同上。
    }
  }
  return next;
}

/** 回答済みのステップ数。 */
export function answeredStepCount(progress: ScenarioProgress): number {
  return STEP_IDS.filter((id) => (progress.answers[id]?.length ?? 0) > 0).length;
}

export { STEP_IDS as SCENARIO_STEP_ORDER };
