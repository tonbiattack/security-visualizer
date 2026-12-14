import type { ComponentType } from 'react';

export type CategoryId = 'network' | 'crypto' | 'browser' | 'cookie' | 'appsec' | 'auth';

export interface Category {
  id: CategoryId;
  label: string;
  short: string;
  description: string;
}

export type Actor = 'user' | 'client' | 'network' | 'server' | 'attacker';

export interface LessonStep {
  from: Actor;
  /** 宛先。null の場合は端末内の処理を表す。 */
  to: Actor | null;
  label: string;
  detail: string;
  tone?: 'ok' | 'bad' | 'info';
}

export interface CodeSample {
  title: string;
  lang: string;
  code: string;
  note?: string;
}

export interface Reference {
  title: string;
  /** 英語表示用のタイトル。未指定なら title を使う。 */
  titleEn?: string;
  url: string;
  source: 'MDN' | 'OWASP' | 'RFC' | 'WHATWG' | 'W3C' | 'NIST' | 'その他';
}

/** 読み始める難易度。一覧・教材ページ・ロードマップで共通に使う。 */
export type Difficulty = 'intro' | 'standard' | 'advanced';

export interface Lesson {
  slug: string;
  title: string;
  /** 難易度。未指定の教材は `data/lessonLevels.ts` の対応表を使う。 */
  difficulty?: Difficulty;
  category: CategoryId;
  /** 一覧カードに出す 1 行説明。 */
  summary: string;
  tags: string[];
  /** 概要。段落ごとの配列。 */
  overview: string[];
  /** 発生条件。 */
  conditions: string[];
  /** 被害。 */
  impact: string[];
  mechanism: {
    caption: string;
    steps: LessonStep[];
  };
  demo: {
    title: string;
    intro: string;
    Component: ComponentType;
  };
  badCode: CodeSample;
  goodCode: CodeSample;
  /** この教材で説明しきれない点・誤解しやすい点。 */
  limits: string[];
  references: Reference[];
  related?: string[];
  /** 対応する GitHub Issue 番号。 */
  issue: number;
  /** 読了目安（分）。 */
  minutes: number;
}
