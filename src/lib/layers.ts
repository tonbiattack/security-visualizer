import type {
  Architecture,
  ArchitectureId,
  ArchitectureLayer,
  LayerControlKind,
  LayerVulnerability,
} from '../data/layers';
import type { LocalText } from '../data/scenarios';

export type LayerLang = 'ja' | 'en';

export interface LayerQuestionChoice {
  id: string;
  label: LocalText;
  /** 正解の選択肢か。日英で同じ id により判定する。 */
  correct: boolean;
  detail: LocalText;
}

export interface LayerQuestion {
  id: string;
  title: LocalText;
  prompt: LocalText;
  choices: LayerQuestionChoice[];
  explanation: LocalText;
}

export interface ArchitectureQuestions {
  architectureId: string;
  questions: LayerQuestion[];
}

function text(value: LocalText, lang: LayerLang): string {
  return lang === 'en' ? value.en : value.ja;
}

/** 層の脆弱性ごとに、根本原因へ向き合う対策を 1 つ選ぶ問題を作る。 */
export function layerQuestionFor(architecture: Architecture, layer: ArchitectureLayer, index: number): LayerQuestion {
  const vulnerability = layer.vulnerabilities[index % layer.vulnerabilities.length]!;
  const fixIds = new Set(vulnerability.fixes);
  const fixControls = layer.controls.filter((control) => fixIds.has(control.id));
  const rootFixes = fixControls.filter((control) => control.kind === 'root');
  const otherControls = layer.controls.filter((control) => !fixIds.has(control.id));

  const choices: LayerQuestionChoice[] = [];
  for (const control of fixControls) {
    // 緩和策が fixes に含まれる場合、根本対策があるなら緩和策は不正解にする。
    const correct = control.kind === 'root' && (rootFixes.length === 0 || control === rootFixes[0]);
    choices.push({
      id: `control:${control.id}`,
      label: control.label,
      correct,
      detail: control.detail,
    });
  }
  for (const control of otherControls) {
    choices.push({
      id: `control:${control.id}`,
      label: control.label,
      correct: false,
      detail: control.detail,
    });
  }
  choices.push({
    id: 'confirm-unknown',
    label: {
      ja: '前提が不明なまま、この層の安全性について判断を保留する',
      en: 'Leave the judgement about this layer open while the assumption is unknown',
    },
    correct: false,
    detail: {
      ja: '前提が確認できるまでは安全とも危険とも断定せず、確認事項として残す。',
      en: 'Until the assumption is confirmed, record it as a check instead of treating it as safe or unsafe.',
    },
  });

  const choicesShuffled = dedupeChoices(choices);
  return {
    id: `${architecture.id}:${layer.id}:${vulnerability.id}`,
    title: layer.name,
    prompt: {
      ja: `「${text(layer.name, 'ja')}」の層で「${text(vulnerability.label, 'ja')}」が起きる可能性があるとき、根本原因に向き合う対策として最も適切なものはどれか（1 つ選ぶ）。`,
      en: `If “${text(vulnerability.label, 'en')}” can occur in the “${text(layer.name, 'en')}” layer, which choice addresses the root cause? Pick one.`,
    },
    choices: choicesShuffled,
    explanation: {
      ja: `${text(vulnerability.detail, 'ja')} ${rootFixes[0] ? text(rootFixes[0].detail, 'ja') : ''}`,
      en: `${text(vulnerability.detail, 'en')} ${rootFixes[0] ? text(rootFixes[0].detail, 'en') : ''}`,
    },
  };
}

function dedupeChoices(choices: LayerQuestionChoice[]): LayerQuestionChoice[] {
  const seen = new Set<string>();
  return choices.filter((choice) => {
    if (seen.has(choice.id)) return false;
    seen.add(choice.id);
    return true;
  });
}

export function architectureQuestions(architecture: Architecture): ArchitectureQuestions {
  const questions: LayerQuestion[] = [];
  for (const layer of architecture.layers) {
    layer.vulnerabilities.forEach((_vulnerability, index) => {
      questions.push(layerQuestionFor(architecture, layer, index));
    });
  }
  return { architectureId: architecture.id, questions };
}

export interface LayerAnswerMap {
  [questionId: string]: string;
}

export interface LayerGradeDetail {
  questionId: string;
  layerId: string;
  answeredId?: string;
  correct: boolean;
  unanswered: boolean;
  explanation: LocalText;
}

export interface LayerGrade {
  correctCount: number;
  total: number;
  graded: boolean;
  details: LayerGradeDetail[];
}

export function gradeLayerQuestions(
  architecture: Architecture,
  answers: LayerAnswerMap,
  _lang: LayerLang = 'ja',
): LayerGrade {
  const built = architectureQuestions(architecture);
  const details: LayerGradeDetail[] = built.questions.map((question) => {
    const answeredId = answers[question.id];
    const correctChoice = question.choices.find((choice) => choice.correct);
    const answered = question.choices.find((choice) => choice.id === answeredId);
    return {
      questionId: question.id,
      layerId: question.id.split(':')[1] ?? '',
      answeredId,
      correct: Boolean(answered && correctChoice && answered.id === correctChoice.id),
      unanswered: answeredId === undefined,
      explanation: question.explanation,
    };
  });
  return {
    correctCount: details.filter((detail) => detail.correct).length,
    total: details.length,
    graded: details.every((detail) => !detail.unanswered),
    details,
  };
}

export function answeredLayerCount(answers: LayerAnswerMap): number {
  return Object.values(answers).filter((value) => typeof value === 'string' && value.length > 0).length;
}

export function layerControlKindLabel(kind: LayerControlKind): LocalText {
  return kind === 'root'
    ? { ja: '根本対策', en: 'Root-cause fix' }
    : { ja: '緩和策（原因は残る）', en: 'Mitigation (cause remains)' };
}

export function layerVulnerabilityKindLabel(kind: LayerVulnerability['kind']): LocalText {
  return kind === 'misconfiguration'
    ? { ja: '設定・手順の誤り', en: 'Configuration or process mistake' }
    : { ja: '境界・確認の不足', en: 'Boundary or checking gap' };
}

/** 構成図の各層を、信頼境界を意識した順で返す。 */
export function layerFlow(architecture: Architecture): ArchitectureLayer[] {
  const order: Record<string, number> = { internet: 0, edge: 1, service: 2, store: 3 };
  return [...architecture.layers].sort((a, b) => (order[a.zone] ?? 9) - (order[b.zone] ?? 9));
}

export function architectureLessons(architecture: Architecture, layer?: ArchitectureLayer): string[] {
  const base = layer ? layer.lessons : architecture.lessons;
  return [...new Set(base)];
}

export function isArchitectureId(value: string | null | undefined): value is ArchitectureId {
  return value === 'web-api' || value === 'cloud' || value === 'ai';
}
