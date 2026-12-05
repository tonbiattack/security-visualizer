import type { RiskAssessment, RiskAnswers, RiskQuestion, RiskTopicId } from '../../lib/risk';

export interface RiskTopic {
  id: RiskTopicId;
  title: string;
  subtitle: string;
  lessonSlug: string;
  lessonTitle: string;
  questions: RiskQuestion[];
  decide: (answers: RiskAnswers) => RiskAssessment;
}

export type { RiskTopicId };

export const EXPOSURE: RiskQuestion = {
  id: 'exposure',
  label: 'この機能の公開範囲',
  hint: '「社内だけ」は安全の根拠になりません。端末侵害や内部不正からの到達も想定します。',
  kind: 'exposure',
};

export function yes(value: unknown): boolean {
  return value === 'yes';
}

export function no(value: unknown): boolean {
  return value === 'no';
}

export const BASIS = 'OWASP Risk Rating Methodology と CVSS v4.0 の考え方を参考にした簡易評価です。';
