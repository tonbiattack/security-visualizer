import type { RiskAnswers, RiskAssessment, RiskQuestion, RiskTopicId, UiLang } from '../../lib/risk';

export interface RiskTopic {
  id: RiskTopicId;
  title: string;
  subtitle: string;
  lessonSlug: string;
  lessonTitle: string;
  /** 英語表示用の見出し（未指定なら日本語を使う） */
  titleEn?: string;
  subtitleEn?: string;
  lessonTitleEn?: string;
  questions: RiskQuestion[];
  /** 英語表示用の設問（未指定なら日本語を使う） */
  questionsEn?: RiskQuestion[];
  decide: (answers: RiskAnswers, lang?: UiLang) => RiskAssessment;
}

export type { RiskTopicId, UiLang };

export const EXPOSURE: RiskQuestion = {
  id: 'exposure',
  label: 'この機能の公開範囲',
  hint: '「社内だけ」は安全の根拠になりません。端末侵害や内部不正からの到達も想定します。',
  kind: 'exposure',
};

export const EXPOSURE_EN: RiskQuestion = {
  id: 'exposure',
  label: 'Where is this feature exposed?',
  hint: 'An intranet is not proof of safety: assume compromised devices and insiders can reach it.',
  kind: 'exposure',
};

export function yes(value: unknown): boolean {
  return value === 'yes';
}

export function no(value: unknown): boolean {
  return value === 'no';
}

export const BASIS = 'OWASP Risk Rating Methodology と CVSS v4.0 の考え方を参考にした簡易評価です。';
export const BASIS_EN = 'A simplified assessment informed by the OWASP Risk Rating Methodology and CVSS v4.0.';

/** 日本語と英語の文字列を言語で切り替える。 */
export function pick(lang: UiLang | undefined, ja: string, en: string): string {
  return lang === 'en' ? en : ja;
}