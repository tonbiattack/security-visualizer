import { describe, expect, it } from 'vitest';
import { getLesson } from './lessons';
import {
  ARCHITECTURE_ORDER,
  ARCHITECTURES,
  LAYER_CHECKED_ON,
  getArchitecture,
  getDefaultLayer,
  getLayer,
  getLayerControl,
  referenceLabel,
  type Architecture,
} from './layers';
import {
  architectureQuestions,
  gradeLayerQuestions,
  isArchitectureId,
  layerFlow,
  type LayerAnswerMap,
} from '../lib/layers';

const localizedNonEmpty = (value: { ja: string; en: string }) => value.ja.trim() !== '' && value.en.trim() !== '';

function allCorrectAnswers(architecture: Architecture): LayerAnswerMap {
  const answers: LayerAnswerMap = {};
  for (const question of architectureQuestions(architecture).questions) {
    const correct = question.choices.find((choice) => choice.correct);
    if (!correct) throw new Error(`no correct choice: ${question.id}`);
    answers[question.id] = correct.id;
  }
  return answers;
}

function allWrongAnswers(architecture: Architecture): LayerAnswerMap {
  const answers: LayerAnswerMap = {};
  for (const question of architectureQuestions(architecture).questions) {
    const wrong = question.choices.find((choice) => !choice.correct);
    if (!wrong) throw new Error(`no wrong choice: ${question.id}`);
    answers[question.id] = wrong.id;
  }
  return answers;
}

describe('layers', () => {
  it('defines three architectures with unique layer, edge and vulnerability ids', () => {
    expect(ARCHITECTURES.map((architecture) => architecture.id)).toEqual(ARCHITECTURE_ORDER);
    expect(ARCHITECTURES.length).toBe(3);
    for (const architecture of ARCHITECTURES) {
      expect(architecture.layers.length).toBeGreaterThanOrEqual(3);
      expect(new Set(architecture.layers.map((layer) => layer.id)).size).toBe(architecture.layers.length);
      expect(new Set(architecture.edges.map((edge) => edge.id)).size).toBe(architecture.edges.length);
      const layerIds = new Set(architecture.layers.map((layer) => layer.id));
      for (const edge of architecture.edges) {
        expect(layerIds.has(edge.from), `${architecture.id}:${edge.from}`).toBe(true);
        expect(layerIds.has(edge.to), `${architecture.id}:${edge.to}`).toBe(true);
      }
      for (const layer of architecture.layers) {
        expect(new Set(layer.vulnerabilities.map((item) => item.id)).size).toBe(layer.vulnerabilities.length);
        expect(new Set(layer.controls.map((item) => item.id)).size).toBe(layer.controls.length);
        expect(layer.vulnerabilities.length).toBeGreaterThan(0);
        expect(layer.controls.length).toBeGreaterThan(0);
      }
    }
  });

  it('provides localized metadata, layers and checked dates', () => {
    for (const architecture of ARCHITECTURES) {
      expect(localizedNonEmpty(architecture.title)).toBe(true);
      expect(localizedNonEmpty(architecture.summary)).toBe(true);
      expect(localizedNonEmpty(architecture.goal)).toBe(true);
      expect(localizedNonEmpty(architecture.limits)).toBe(true);
      expect(architecture.checkedOn).toBe(LAYER_CHECKED_ON);
      expect(architecture.limits.ja).toContain('架空');
      for (const layer of architecture.layers) {
        expect(localizedNonEmpty(layer.name)).toBe(true);
        expect(localizedNonEmpty(layer.responsibility)).toBe(true);
        expect(localizedNonEmpty(layer.boundary)).toBe(true);
        expect(localizedNonEmpty(layer.flow)).toBe(true);
        expect(localizedNonEmpty(layer.notEnough)).toBe(true);
        expect(layer.checkedOn).toBe(LAYER_CHECKED_ON);
        for (const item of layer.vulnerabilities) {
          expect(localizedNonEmpty(item.label)).toBe(true);
          expect(localizedNonEmpty(item.detail)).toBe(true);
        }
        for (const item of layer.controls) {
          expect(localizedNonEmpty(item.label)).toBe(true);
          expect(localizedNonEmpty(item.detail)).toBe(true);
        }
      }
    }
  });

  it('links every vulnerability to existing controls and provides a root fix', () => {
    for (const architecture of ARCHITECTURES) {
      for (const layer of architecture.layers) {
        const controls = new Map(layer.controls.map((control) => [control.id, control]));
        for (const vulnerability of layer.vulnerabilities) {
          expect(vulnerability.fixes.length, `${layer.id}:${vulnerability.id}`).toBeGreaterThan(0);
          for (const fixId of vulnerability.fixes) {
            expect(controls.has(fixId), `${layer.id}:${vulnerability.id}:${fixId}`).toBe(true);
          }
          const hasRoot = vulnerability.fixes.some((fixId) => controls.get(fixId)?.kind === 'root');
          expect(hasRoot, `${layer.id}:${vulnerability.id}`).toBe(true);
        }
      }
    }
  });

  it('references only existing lessons and official https sources with scope and limits', () => {
    for (const architecture of ARCHITECTURES) {
      for (const layer of architecture.layers) {
        for (const slug of layer.lessons) expect(getLesson(slug), `${architecture.id}:${slug}`).toBeDefined();
        expect(layer.lessons).toEqual([...new Set(layer.lessons)]);
        expect(layer.references.length).toBeGreaterThan(0);
        for (const reference of layer.references) {
          expect(reference.url.startsWith('https://'), reference.url).toBe(true);
          expect(reference.version.trim()).not.toBe('');
          expect(localizedNonEmpty(reference.scope)).toBe(true);
          expect(localizedNonEmpty(reference.limit)).toBe(true);
          expect(referenceLabel(reference, 'ja').trim()).not.toBe('');
          expect(referenceLabel(reference, 'en').trim()).not.toBe('');
        }
      }
      for (const slug of architecture.lessons) expect(getLesson(slug), `${architecture.id}:${slug}`).toBeDefined();
    }
  });

  it('has helper lookups and architecture ids', () => {
    const architecture = getArchitecture('cloud')!;
    expect(architecture).toBeDefined();
    expect(getArchitecture('missing')).toBeUndefined();
    expect(getDefaultLayer(architecture)).toBe(architecture.layers[0]);
    const layer = getLayer(architecture, 'cloud-iam')!;
    expect(layer).toBeDefined();
    expect(getLayerControl('iam-least', layer)?.kind).toBe('root');
    expect(isArchitectureId('ai')).toBe(true);
    expect(isArchitectureId('other')).toBe(false);
    // flow ordering puts internet first and store last
    const zones = layerFlow(architecture).map((item) => item.zone);
    expect(zones[0]).toBe('internet');
    expect(zones[zones.length - 1]).toBe('store');
  });
});

describe('architecture questions', () => {
  it('builds unique questions with exactly one correct choice and matching English ids', () => {
    for (const architecture of ARCHITECTURES) {
      const { questions } = architectureQuestions(architecture);
      expect(questions.length).toBe(architecture.layers.reduce((sum, layer) => sum + layer.vulnerabilities.length, 0));
      expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length);
      for (const question of questions) {
        const correct = question.choices.filter((choice) => choice.correct);
        expect(correct.length, question.id).toBe(1);
        expect(question.choices.length, question.id).toBeGreaterThanOrEqual(2);
        expect(new Set(question.choices.map((choice) => choice.id)).size).toBe(question.choices.length);
        expect(localizedNonEmpty(question.prompt)).toBe(true);
        expect(localizedNonEmpty(question.explanation)).toBe(true);
        for (const choice of question.choices) expect(localizedNonEmpty(choice.label)).toBe(true);
      }
      expect(questions).toEqual(architectureQuestions(getArchitecture(architecture.id)!).questions);
    }
  });

  it('grades all-correct, all-wrong and unanswered answers', () => {
    for (const architecture of ARCHITECTURES) {
      const correct = gradeLayerQuestions(architecture, allCorrectAnswers(architecture));
      expect(correct.correctCount).toBe(correct.total);
      expect(correct.graded).toBe(true);

      const wrong = gradeLayerQuestions(architecture, allWrongAnswers(architecture));
      expect(wrong.correctCount).toBe(0);
      expect(wrong.graded).toBe(true);

      const empty = gradeLayerQuestions(architecture, {});
      expect(empty.correctCount).toBe(0);
      expect(empty.graded).toBe(false);
      expect(empty.details.every((detail) => detail.unanswered)).toBe(true);

      const partial = allCorrectAnswers(architecture);
      const lastQuestion = architectureQuestions(architecture).questions.at(-1)!;
      delete partial[lastQuestion.id];
      const partialGrade = gradeLayerQuestions(architecture, partial);
      expect(partialGrade.graded).toBe(false);
      expect(partialGrade.correctCount).toBe(partialGrade.total - 1);
    }
  });
});
