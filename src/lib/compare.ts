import { DEFENSE_EN, DEFENSE_MAP, effectOf } from '../data/practice/defenses';
import { simulateArchitecture } from '../data/practice/architecture';
import { RISK_TOPICS } from '../data/risk';
import type { ArchStatus, DefenseId } from './practice';
import type { RiskTopicId } from './risk';
import {
  AUTH_LABEL,
  AUTH_LABEL_EN,
  EXPOSURE_LABEL,
  EXPOSURE_LABEL_EN,
  NETWORK_LABEL,
  NETWORK_LABEL_EN,
  DB_LABEL,
  DB_LABEL_EN,
  RULES_VERSION,
  normalizeProfile,
  toArchInput,
  unknownsOf,
  type DesignProfile,
} from './review';

export const COMPARE_VERSION = 'security-visualizer/design-compare@1';
type Lang = 'ja' | 'en';

export type ChangeKind = 'fixed' | 'reduced-reach' | 'limited-impact' | 'detection-only' | 'unchanged' | 'worsened' | 'unknown';

export const CHANGE_META: Record<ChangeKind, { label: string; tone: 'ok' | 'warn' | 'info' | 'bad' }> = {
  fixed: { label: '根本原因を解消', tone: 'ok' },
  'reduced-reach': { label: '到達可能性を低減', tone: 'ok' },
  'limited-impact': { label: '被害範囲を制限', tone: 'ok' },
  'detection-only': { label: '検知のみ（原因は残る）', tone: 'warn' },
  unchanged: { label: '変化なし', tone: 'info' },
  worsened: { label: '悪化', tone: 'bad' },
  unknown: { label: '判定できない', tone: 'info' },
};

export const CHANGE_META_EN: Record<ChangeKind, { label: string; tone: 'ok' | 'warn' | 'info' | 'bad' }> = {
  fixed: { label: 'Root cause removed', tone: 'ok' },
  'reduced-reach': { label: 'Reachability reduced', tone: 'ok' },
  'limited-impact': { label: 'Impact limited', tone: 'ok' },
  'detection-only': { label: 'Detection only (cause remains)', tone: 'warn' },
  unchanged: { label: 'No change', tone: 'info' },
  worsened: { label: 'Worsened', tone: 'bad' },
  unknown: { label: 'Cannot tell', tone: 'info' },
};

export interface DesignSnapshot extends DesignProfile {
  defenses: DefenseId[];
}

export const SNAPSHOT_DEFAULT: DesignSnapshot = {
  exposure: 'internet',
  auth: 'password',
  personalData: 'unknown',
  externalCalls: 'unknown',
  adminPath: 'unknown',
  network: 'flat',
  waf: 'no',
  dbPrivilege: 'shared',
  tls: 'unknown',
  defenses: [],
};

export interface TopicComparison {
  topicId: RiskTopicId;
  title: string;
  lessonSlug: string;
  beforeStatus: ArchStatus;
  afterStatus: ArchStatus;
  beforeDefenses: string[];
  afterDefenses: string[];
  change: ChangeKind;
  reasons: string[];
}

export interface CompareResult {
  version: string;
  rulesVersion: string;
  before: DesignSnapshot;
  after: DesignSnapshot;
  topics: TopicComparison[];
  axes: {
    rootCause: string[];
    reachability: string[];
    impact: string[];
    detection: string[];
  };
  residualRisks: string[];
  nextChecks: string[];
  unknowns: string[];
  limits: string;
}

function normalizeSnapshot(input: Partial<DesignSnapshot> | undefined): DesignSnapshot {
  const record = input ?? {};
  const defenses = Array.isArray(record.defenses)
    ? record.defenses.filter((id): id is DefenseId => typeof id === 'string' && DEFENSE_MAP.has(id as DefenseId))
    : [];
  return { ...normalizeProfile(record), defenses: [...new Set(defenses)] };
}

function defenseLabel(id: DefenseId, lang: Lang): string {
  if (lang === 'en') return DEFENSE_EN[id]?.label ?? DEFENSE_MAP.get(id)?.label ?? id;
  return DEFENSE_MAP.get(id)?.label ?? id;
}

function rank(profile: DesignSnapshot): { exposure: number; auth: number; network: number; db: number } {
  const exposure = { internet: 3, intranet: 2, local: 1, unknown: 3 }[profile.exposure];
  const auth = { none: 0, password: 1, mfa: 2, oauth: 2, unknown: 1 }[profile.auth];
  const network = { flat: 0, segmented: 1, isolated: 2, unknown: 0 }[profile.network];
  const db = { shared: 0, 'least-privilege': 1, unknown: 0 }[profile.dbPrivilege];
  return { exposure, auth, network, db };
}

/** Before/After の構成と対策を比較し、変化の種類と理由を返す。 */
export function compareDesign(
  beforeInput: Partial<DesignSnapshot>,
  afterInput: Partial<DesignSnapshot>,
  lang: Lang = 'ja',
): CompareResult {
  const en = lang === 'en';
  const before = normalizeSnapshot(beforeInput);
  const after = normalizeSnapshot(afterInput);
  const beforeArch = new Map(simulateArchitecture(toArchInput(before), lang).map((finding) => [finding.topicId, finding]));
  const afterArch = new Map(simulateArchitecture(toArchInput(after), lang).map((finding) => [finding.topicId, finding]));
  const beforeRank = rank(before);
  const afterRank = rank(after);

  const topics: TopicComparison[] = RISK_TOPICS.map((topic) => {
    const title = en ? ((topic as { titleEn?: string }).titleEn ?? topic.title) : topic.title;
    const beforeStatus = beforeArch.get(topic.id)?.status ?? 'unknown';
    const afterStatus = afterArch.get(topic.id)?.status ?? 'unknown';
    const beforeEffects = before.defenses.map((defense) => effectOf(topic.id, defense, lang));
    const afterEffects = after.defenses.map((defense) => effectOf(topic.id, defense, lang));
    const beforeRoot = beforeEffects.some((effect) => effect.kind === 'root');
    const afterRoot = afterEffects.some((effect) => effect.kind === 'root');
    const reasons: string[] = [];
    let change: ChangeKind = 'unchanged';

    const newlyAdded = after.defenses.filter((defense) => !before.defenses.includes(defense));
    const removed = before.defenses.filter((defense) => !after.defenses.includes(defense));
    const reachImproved = afterRank.exposure < beforeRank.exposure || afterRank.network > beforeRank.network || afterRank.auth > beforeRank.auth;
    const impactImproved = afterRank.db > beforeRank.db || afterRank.network > beforeRank.network;
    const detectionAdded = newlyAdded.some((defense) => ['waf', 'monitoring', 'rate-limit'].includes(defense));
    const loosened =
      afterRank.exposure > beforeRank.exposure ||
      afterRank.auth < beforeRank.auth ||
      afterRank.network < beforeRank.network ||
      afterRank.db < beforeRank.db ||
      (beforeRoot && !afterRoot);

    if (loosened) {
      change = 'worsened';
      if (beforeRoot && !afterRoot) reasons.push(en ? 'A root-cause fix was removed.' : '原因を断つ対策が外れています。');
      if (afterRank.exposure > beforeRank.exposure) reasons.push(en ? 'The exposure widened.' : '公開範囲が広がっています。');
      if (afterRank.auth < beforeRank.auth) reasons.push(en ? 'Authentication became weaker.' : '認証が弱くなっています。');
      if (afterRank.network < beforeRank.network) reasons.push(en ? 'Network separation became weaker.' : 'ネットワーク分離が弱くなっています。');
      if (afterRank.db < beforeRank.db) reasons.push(en ? 'Database privileges widened.' : 'DB の権限が広がっています。');
    } else if (!beforeRoot && afterRoot) {
      change = 'fixed';
      const effect = afterEffects.find((entry) => entry.kind === 'root');
      reasons.push(effect?.note ?? (en ? 'A root-cause fix was added.' : '原因を断つ対策が追加されました。'));
    } else if (reachImproved) {
      change = 'reduced-reach';
      reasons.push(
        en
          ? 'It is harder to reach. Whether the cause itself is gone still needs a separate check.'
          : '到達しやすさが下がっています。ただし原因そのものが消えたかは別に確認が必要です。',
      );
    } else if (impactImproved) {
      change = 'limited-impact';
      reasons.push(en ? 'The impact is narrower, but the cause remains.' : '被害の範囲は狭まりますが、原因は残っています。');
    } else if (detectionAdded) {
      change = 'detection-only';
      const labels = newlyAdded
        .filter((defense) => ['waf', 'monitoring', 'rate-limit'].includes(defense))
        .map((defense) => defenseLabel(defense, lang));
      reasons.push(
        en
          ? `${labels.join(', ')} help detect and reduce damage, but the cause remains.`
          : `${labels.join('・')} は検知・低減には役立ちますが、原因は残ります。`,
      );
    } else if (newlyAdded.length === 0 && removed.length === 0 && before.defenses.join() === after.defenses.join() && unknownsOf(after, lang).length > 0) {
      change = 'unknown';
      reasons.push(
        en
          ? '“Unknown” inputs remain, so the two sides cannot be confirmed to have the same conditions.'
          : '入力に「不明」が残っており、同じ条件かどうかを確かめられません。',
      );
    } else {
      change = 'unchanged';
      reasons.push(en ? 'No change affects this topic’s result.' : 'このテーマの判定に影響する変更はありません。');
    }

    const effectText = (effects: typeof beforeEffects) =>
      effects.map((effect) => `${defenseLabel(effect.defense, lang)} (${effect.kind})`);

    return {
      topicId: topic.id,
      title,
      lessonSlug: topic.lessonSlug,
      beforeStatus,
      afterStatus,
      beforeDefenses: effectText(beforeEffects),
      afterDefenses: effectText(afterEffects),
      change,
      reasons,
    };
  });

  const axes = {
    rootCause: topics
      .filter((topic) => topic.change === 'fixed')
      .map((topic) => (en ? `${topic.title}: a root-cause fix was added.` : `${topic.title}: 原因を断つ対策が追加されました。`)),
    reachability: topics
      .filter((topic) => topic.change === 'reduced-reach')
      .map((topic) => (en ? `${topic.title}: it became harder to reach.` : `${topic.title}: 到達しにくくなりました。`)),
    impact: topics
      .filter((topic) => topic.change === 'limited-impact')
      .map((topic) =>
        en ? `${topic.title}: impact is narrower but the cause remains.` : `${topic.title}: 被害範囲は狭まりますが原因は残ります。`,
      ),
    detection: topics
      .filter((topic) => topic.change === 'detection-only')
      .map((topic) => (en ? `${topic.title}: detection and reduction only.` : `${topic.title}: 検知・低減のみです。`)),
  };

  const residualRisks = topics
    .filter((topic) => topic.change === 'detection-only' || topic.change === 'limited-impact' || topic.change === 'unchanged')
    .map((topic) =>
      `${topic.title}: ${topic.reasons[0] ?? (en ? 'The cause may remain.' : '原因が残る可能性があります。')}`,
    );

  return {
    version: COMPARE_VERSION,
    rulesVersion: RULES_VERSION,
    before,
    after,
    topics,
    axes,
    residualRisks,
    nextChecks: en
      ? [
          'Confirm that the root-cause fix is actually present in the code and configuration.',
          'Confirm that the added detection actually catches the relevant path and log.',
          'Fill in the unconfirmed (“unknown”) inputs and run the same comparison again.',
        ]
      : [
          '原因を断つ対策が、実際のコード・設定に入っているかを確認する。',
          '追加した検知が、対象の経路とログを実際に拾えるかを確認する。',
          '未確認の入力（不明）を埋めてから、同じ比較をやり直す。',
        ],
    unknowns: [...new Set([...unknownsOf(before, lang), ...unknownsOf(after, lang)])],
    limits: en
      ? 'A learning comparison that uses only the assumptions you entered. It performs no real attack or assessment and does not show percentages or guarantees. It is not a formal risk assessment or a waiver.'
      : '入力された前提だけを使う学習用の比較です。実際の攻撃・診断は行わず、百分率や安全保証を示すものではありません。正式なリスク評価や対応免除の代わりではありません。',
  };
}

function triLabel(value: string, lang: Lang): string {
  if (lang === 'en') return value === 'yes' ? 'Yes' : value === 'no' ? 'No' : 'Unknown';
  return value === 'yes' ? 'あり' : value === 'no' ? 'なし' : '不明';
}

function snapshotLines(snapshot: DesignSnapshot, lang: Lang): string[] {
  const en = lang === 'en';
  return [
    `${en ? 'Exposure' : '公開範囲'}: ${en ? EXPOSURE_LABEL_EN[snapshot.exposure] : EXPOSURE_LABEL[snapshot.exposure]}`,
    `${en ? 'Authentication' : '認証'}: ${en ? AUTH_LABEL_EN[snapshot.auth] : AUTH_LABEL[snapshot.auth]}`,
    `${en ? 'Network separation' : 'ネットワーク分離'}: ${en ? NETWORK_LABEL_EN[snapshot.network] : NETWORK_LABEL[snapshot.network]}`,
    `${en ? 'DB privileges' : 'DB の権限'}: ${en ? DB_LABEL_EN[snapshot.dbPrivilege] : DB_LABEL[snapshot.dbPrivilege]}`,
    `WAF: ${triLabel(snapshot.waf, lang)}`,
    `TLS: ${triLabel(snapshot.tls, lang)}`,
    `${en ? 'Defenses' : '対策'}: ${
      snapshot.defenses.length ? snapshot.defenses.map((defense) => defenseLabel(defense, lang)).join(en ? ', ' : '・') : en ? 'None' : 'なし'
    }`,
  ];
}

export function compareToMarkdown(result: CompareResult, lang: Lang = 'ja'): string {
  const en = lang === 'en';
  const meta = en ? CHANGE_META_EN : CHANGE_META;
  const lines: string[] = [];
  lines.push(en ? '# Design before / after comparison' : '# 設計の Before / After 比較');
  lines.push('');
  lines.push(`${en ? 'Rules version' : 'ルール版'}: ${result.rulesVersion}`);
  lines.push('');
  lines.push('## Before');
  snapshotLines(result.before, lang).forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  lines.push('## After');
  snapshotLines(result.after, lang).forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  lines.push(en ? '## Changes' : '## 変化');
  result.topics
    .filter((topic) => topic.change !== 'unchanged')
    .forEach((topic) => {
      lines.push(`- **${topic.title}**: ${meta[topic.change].label} — ${topic.reasons.join(' ')}`);
    });
  lines.push('');
  lines.push(en ? '## Axes of change' : '## 変化の軸');
  for (const [key, label] of (en
    ? [
        ['rootCause', 'Root cause removed'],
        ['reachability', 'Reachability reduced'],
        ['impact', 'Impact limited'],
        ['detection', 'Detection'],
      ]
    : [
        ['rootCause', '根本原因の解消'],
        ['reachability', '到達可能性の低減'],
        ['impact', '被害範囲の制限'],
        ['detection', '検知'],
      ]) as ReadonlyArray<[keyof CompareResult['axes'], string]>) {
    lines.push(`### ${label}`);
    lines.push(result.axes[key].length ? result.axes[key].map((line) => `- ${line}`).join('\n') : en ? '- None' : '- 該当なし');
    lines.push('');
  }
  lines.push(en ? '## Remaining risk and next checks' : '## 残るリスクと次に確認すること');
  result.residualRisks.forEach((line) => lines.push(`- ${line}`));
  result.nextChecks.forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  if (result.unknowns.length) {
    lines.push(en ? `Unconfirmed inputs: ${result.unknowns.join(', ')}` : `未確認の入力: ${result.unknowns.join('、')}`);
  }
  lines.push('');
  lines.push(result.limits);
  return lines.join('\n');
}

export function compareToJson(result: CompareResult): string {
  return JSON.stringify(result, null, 2);
}
