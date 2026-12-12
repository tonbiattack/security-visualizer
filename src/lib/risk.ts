export type RiskAnswer = 'yes' | 'no' | 'unknown';
export type Exposure = 'internet' | 'intranet' | 'local' | 'unknown';
export type RiskLevel = 'fix-now' | 'recommended' | 'review' | 'investigate' | 'likely-na';
export type RiskTopicId =
  | 'cookie-flags'
  | 'csrf'
  | 'cors'
  | 'hsts'
  | 'csp'
  | 'idor'
  | 'sql-injection'
  | 'traversal'
  | 'command'
  | 'error-leak'
  | 'session-fixation'
  | 'open-redirect';
export type RiskAnswers = Record<string, string>;
export type UiLang = 'ja' | 'en';

export interface RiskQuestion {
  id: string;
  label: string;
  hint?: string;
  kind: 'yes-no-unknown' | 'exposure' | 'choice';
  options?: { value: string; label: string }[];
}

export interface RiskAssessment {
  level: RiskLevel;
  title: string;
  reasons: string[];
  assumptions: string[];
  nextChecks: string[];
  mitigations: string[];
  residualRisk: string;
  /** 参考にした考え方（正式なスコアではないことの明示に使う） */
  basis: string;
}

export const LEVEL_META: Record<RiskLevel, { label: string; labelEn: string; tone: 'bad' | 'warn' | 'info' | 'ok' }> = {
  'fix-now': { label: '優先的に修正', labelEn: 'Fix first', tone: 'bad' },
  recommended: { label: '修正を推奨', labelEn: 'Recommended fix', tone: 'warn' },
  review: { label: '影響範囲を確認', labelEn: 'Check the impact', tone: 'info' },
  investigate: { label: '要追加調査', labelEn: 'Needs investigation', tone: 'warn' },
  'likely-na': { label: '条件上は非該当の可能性', labelEn: 'Possibly not applicable', tone: 'ok' },
};

/** 表示言語に応じた判定ラベル。判定 ID は言語で変わらない。 */
export function levelLabel(level: RiskLevel, lang: UiLang = 'ja'): string {
  return lang === 'en' ? LEVEL_META[level].labelEn : LEVEL_META[level].label;
}

/** 未回答は「不明」として扱う（リスクを下げる根拠にしない）。 */
export function answerOf(answers: RiskAnswers, id: string): string {
  return answers[id] ?? 'unknown';
}

export function isUnknown(answers: RiskAnswers, id: string): boolean {
  return answerOf(answers, id) === 'unknown';
}

export function hasUnknown(answers: RiskAnswers, ids: string[]): boolean {
  return ids.some((id) => isUnknown(answers, id));
}

const EXPOSURE_NOTE: Record<UiLang, Record<string, string>> = {
  ja: {
    intranet: '社内網は安全な場所とみなさず、端末侵害・内部不正・持ち込み端末からの到達を想定しています。',
    local: 'ローカル環境でも、同一端末の他プロセスや開発用ツールから到達し得る前提で評価しています。',
    unknown: '公開範囲が不明なため、インターネット公開を想定した保守的な評価にしています。',
    internet: 'インターネット公開を前提に、認証の有無だけで安全と判断せず評価しています。',
  },
  en: {
    intranet: 'An intranet is not treated as safe: we assume attacker-controlled or compromised devices can reach it.',
    local: 'Even a local service is evaluated as reachable from other processes and developer tools on the same machine.',
    unknown: 'The exposure is unknown, so we evaluate conservatively as if the service were on the internet.',
    internet: 'We assume the service is on the internet and never treat authentication alone as proof of safety.',
  },
};

/** 公開範囲の回答から、前提として明示する注意書きを作る。 */
export function exposureAssumption(answers: RiskAnswers, lang: UiLang = 'ja'): string {
  const exposure = answerOf(answers, 'exposure');
  const notes = EXPOSURE_NOTE[lang];
  if (exposure === 'intranet') return notes.intranet;
  if (exposure === 'local') return notes.local;
  if (exposure === 'unknown') return notes.unknown;
  return notes.internet;
}

export function commonAssumptions(answers: RiskAnswers, lang: UiLang = 'ja'): string[] {
  return [
    exposureAssumption(answers, lang),
    lang === 'en'
      ? '"Unknown" never lowers the risk; it is treated as pending confirmation.'
      : '「不明」はリスクを下げる根拠にせず、確認待ちとして扱っています。',
    lang === 'en'
      ? 'This is a learning aid, not a formal CVSS or risk score.'
      : 'この判定は学習用の簡易評価であり、CVSS などの正式なスコアではありません。',
  ];
}

export function unknownNote(
  answers: RiskAnswers,
  ids: string[],
  labels: string[],
  lang: UiLang = 'ja',
): string[] {
  const pending = ids
    .filter((id) => isUnknown(answers, id))
    .map((id) => labels[ids.indexOf(id)] ?? id);
  if (pending.length === 0) return [];
  return [
    lang === 'en'
      ? `These items are not confirmed yet: ${pending.join(', ')}. The evaluation stays conservative until they are.`
      : `未確認の項目があります: ${pending.join('、')}。確認できるまで保守的に評価しています。`,
  ];
}

export const MITIGATION_PRINCIPLE =
  'WAF・監視・レート制限などの補助的な対策は、検知と被害の低減には役立ちますが、根本原因を除去するものではありません。この判定では、原因を直接断つ対策（属性の付与・検証・権限の確認など）が確認できた場合だけ評価を下げます。';

export const MITIGATION_PRINCIPLE_EN =
  'WAFs, monitoring and rate limits help detect and limit damage, but they do not remove the root cause. This assessment lowers the rating only when a fix that removes the cause (setting an attribute, validating input, checking authorization) is confirmed.';

export const STANDARD_MITIGATION_NOTE =
  '修正の要否は組織のリスク受容の基準と承認に従ってください。この画面は判断の材料を示すもので、対応免除を自動的に決めるものではありません。';

export const STANDARD_MITIGATION_NOTE_EN =
  'Whether to fix is still an organizational risk-acceptance decision. This screen only shows the material for that decision; it never grants an automatic exemption.';