import type { Defense, DefenseEffect, DefenseId } from '../../lib/practice';
import type { RiskTopicId } from '../../lib/risk';

type Lang = 'ja' | 'en';

export const DEFENSES: Defense[] = [
  {
    id: 'code-fix',
    label: 'アプリ・設定の修正',
    kind: 'root',
    summary: '入力の解釈、出力、認可、属性付与など、原因そのものを断つ変更。',
    limits: '修正の内容が原因に届いているかは、検証項目で確かめる必要がある。',
  },
  {
    id: 'waf',
    label: 'WAF',
    kind: 'mitigation',
    summary: '既知のパターンを検知・遮断し、被害を減らす。',
    limits: '原因は残る。回避可能な表現や、通信の意味に踏み込む攻撃には限界がある。',
  },
  {
    id: 'auth',
    label: '認証の必須化',
    kind: 'mitigation',
    summary: '到達できる利用者を限定し、悪用までの手間を増やす。',
    limits: '認証済みの利用者による悪用（IDOR など）は防げない。',
  },
  {
    id: 'segmentation',
    label: 'ネットワーク分離',
    kind: 'root',
    summary: 'サーバーから内部資産への到達経路を減らす。',
    limits: '分離の範囲外（同一セグメント内）の影響は残る。設定のずれで迂回され得る。',
  },
  {
    id: 'rate-limit',
    label: 'レート制限',
    kind: 'mitigation',
    summary: '自動化された試行の速度を落とし、時間あたりの試行回数を抑える。',
    limits: '1 回の試行で成立する攻撃や、分散した試行には効きにくい。',
  },
  {
    id: 'monitoring',
    label: '監視・アラート',
    kind: 'mitigation',
    summary: '悪用の兆候を検知し、影響の拡大を早く止める。',
    limits: '検知は予防ではない。ログの欠落やアラート未整備があると機能しない。',
  },
];

export const DEFENSE_EN: Record<DefenseId, { label: string; summary: string; limits: string }> = {
  'code-fix': {
    label: 'Application and configuration fix',
    summary: 'A change that removes the cause itself: input parsing, output, authorization, attributes.',
    limits: 'Whether the fix reaches the cause still has to be confirmed with the checks.',
  },
  waf: {
    label: 'WAF',
    summary: 'Detects and blocks known patterns to reduce impact.',
    limits: 'The cause remains. Bypassable encodings and semantic attacks are out of reach.',
  },
  auth: {
    label: 'Require authentication',
    summary: 'Limits who can reach the feature and raises the effort to abuse it.',
    limits: 'Abuse by authenticated users (such as IDOR) is not prevented.',
  },
  segmentation: {
    label: 'Network segmentation',
    summary: 'Reduces the paths from the server to internal assets.',
    limits: 'Impact within the same segment remains. Configuration drift can bypass it.',
  },
  'rate-limit': {
    label: 'Rate limiting',
    summary: 'Slows automated attempts and caps how many are possible per period.',
    limits: 'Weak against attacks that succeed in one request or that are distributed.',
  },
  monitoring: {
    label: 'Monitoring and alerts',
    summary: 'Detects signs of abuse and shortens the time to contain it.',
    limits: 'Detection is not prevention. Missing logs or alerts make it ineffective.',
  },
};

export const DEFENSE_MAP = new Map(DEFENSES.map((defense) => [defense.id, defense]));

const ROOT_NOTES: Record<RiskTopicId, string> = {
  'cookie-flags': 'Cookie の属性と HTTP の待受を直し、送信経路そのものを変える。',
  csrf: '状態変更の検証（トークン・Origin・SameSite）を実装する。',
  cors: '許可オリジンを完全一致にし、credentials の扱いを固定する。',
  hsts: 'HTTPS へ集約し、HSTS を応答ヘッダで返す。',
  csp: 'CSP と frame-ancestors を実応答に付与する。',
  idor: '資源ごとの認可をサーバー側で判定する。',
  'sql-injection': 'プレースホルダで値を渡し、DB 権限を最小にする。',
  traversal: '解決後のパスを許可ディレクトリと照合する。',
  command: 'シェルを介さず引数配列で渡す。',
  'error-leak': '利用者向け応答と内部ログを分離する。',
  'session-fixation': '認証成功時にセッション ID を再生成し、旧 ID を失効させる。',
  'open-redirect': '遷移先を固定パス・許可リストに限定する。',
};

const ROOT_NOTES_EN: Record<RiskTopicId, string> = {
  'cookie-flags': 'Fix the cookie attributes and plain-HTTP serving, changing the delivery path itself.',
  csrf: 'Implement verification of state changes (token, Origin, SameSite).',
  cors: 'Make allowed origins exact and fix how credentials are handled.',
  hsts: 'Serve only over HTTPS and return HSTS in the response header.',
  csp: 'Attach CSP and frame-ancestors to real responses.',
  idor: 'Enforce authorization per resource on the server.',
  'sql-injection': 'Pass values as placeholders and keep database privileges minimal.',
  traversal: 'Validate the resolved path against an allowed directory.',
  command: 'Pass arguments as an array without going through a shell.',
  'error-leak': 'Separate user-facing responses from internal logs.',
  'session-fixation': 'Regenerate the session ID on successful login and invalidate the old one.',
  'open-redirect': 'Restrict redirect destinations to fixed paths and an allowlist.',
};

const INJECTION_LIKE: RiskTopicId[] = ['sql-injection', 'traversal', 'command'];

function wafEffect(topic: RiskTopicId, en: boolean): DefenseEffect {
  if (INJECTION_LIKE.includes(topic)) {
    return {
      defense: 'waf',
      kind: 'mitigation',
      note: en
        ? 'Known patterns are blocked, but syntax variants and semantic attacks remain.'
        : '既知のパターンは止められるが、構文の揺れや意味的な攻撃は残る。',
    };
  }

  return {
    defense: 'waf',
    kind: 'none',
    note: en
      ? 'The cause for this topic (attributes, headers, authorization) is outside WAF inspection.'
      : 'このテーマの原因（属性・ヘッダ・認可）は WAF の検査対象外。',
  };
}

function authEffect(topic: RiskTopicId, en: boolean): DefenseEffect {
  if (topic === 'idor' || topic === 'session-fixation' || topic === 'csrf') {
    return {
      defense: 'auth',
      kind: 'partial',
      note: en
        ? 'Unauthenticated reach is reduced, but abuse by signed-in users and session handling remain.'
        : '未認証の到達は減るが、認証済み利用者の悪用やセッションの扱いは残る。',
    };
  }
  return {
    defense: 'auth',
    kind: 'none',
    note: en ? 'Authentication does not change whether this topic can occur.' : '認証の有無は、このテーマの成立条件そのものを変えない。',
  };
}

function segmentationEffect(topic: RiskTopicId, en: boolean): DefenseEffect {
  if (['idor', 'sql-injection', 'traversal', 'command'].includes(topic)) {
    return {
      defense: 'segmentation',
      kind: 'partial',
      note: en
        ? 'The reachable range narrows, but abuse inside the app remains.'
        : '到達できる範囲は狭がるが、アプリ内の悪用は残る。',
    };
  }
  return {
    defense: 'segmentation',
    kind: 'none',
    note: en
      ? 'Network segmentation does not change browser or response-header settings.'
      : 'ブラウザや応答ヘッダの設定は、ネットワーク分離では変わらない。',
  };
}

function rateLimitEffect(topic: RiskTopicId, en: boolean): DefenseEffect {
  if (topic === 'sql-injection' || topic === 'traversal') {
    return {
      defense: 'rate-limit',
      kind: 'mitigation',
      note: en
        ? 'Brute-force extraction slows down, but attacks that succeed in one request do not.'
        : '総当たりによる抽出は遅くなるが、1 回で成立する攻撃には効かない。',
    };
  }
  return {
    defense: 'rate-limit',
    kind: 'none',
    note: en
      ? 'This topic does not depend on the number of attempts; one request can be enough.'
      : 'このテーマは試行回数に依存せず、1 回の要求で成立し得る。',
  };
}

export function effectOf(topic: RiskTopicId, defense: DefenseId, lang: Lang = 'ja'): DefenseEffect {
  const en = lang === 'en';
  switch (defense) {
    case 'code-fix':
      return { defense, kind: 'root', note: (en ? ROOT_NOTES_EN : ROOT_NOTES)[topic] };
    case 'waf':
      return wafEffect(topic, en);
    case 'auth':
      return authEffect(topic, en);
    case 'segmentation':
      return segmentationEffect(topic, en);
    case 'rate-limit':
      return rateLimitEffect(topic, en);
    case 'monitoring':
      return {
        defense,
        kind: 'mitigation',
        note: en
          ? 'Useful for detection and faster response, but does not remove the cause.'
          : '検知と初動の短縮には役立つが、原因を除去するものではない。',
      };
  }
}

export interface ComboPreset {
  id: string;
  label: string;
  description: string;
  defenses: DefenseId[];
}

export const COMBO_PRESETS: ComboPreset[] = [
  {
    id: 'root',
    label: '原因を断つ',
    description: 'アプリ・設定の修正のみ。',
    defenses: ['code-fix'],
  },
  {
    id: 'root-detect',
    label: '修正 + 検知',
    description: '原因の修正に、WAF と監視を足す。',
    defenses: ['code-fix', 'waf', 'monitoring'],
  },
  {
    id: 'detect-only',
    label: '検知・低減のみ',
    description: 'WAF・認証・監視で時間を稼ぐ。原因は残る。',
    defenses: ['waf', 'auth', 'monitoring'],
  },
  {
    id: 'network',
    label: '分離 + 監視',
    description: 'ネットワーク分離と監視。到達範囲を狭める。',
    defenses: ['segmentation', 'monitoring'],
  },
];

export const COMBO_PRESET_EN: Record<string, { label: string; description: string }> = {
  root: { label: 'Remove the cause', description: 'Application and configuration fixes only.' },
  'root-detect': { label: 'Fix + detect', description: 'The cause fix plus WAF and monitoring.' },
  'detect-only': { label: 'Detect and mitigate only', description: 'WAF, authentication and monitoring buy time. The cause remains.' },
  network: { label: 'Segment + monitor', description: 'Network segmentation and monitoring. Narrows the reach.' },
};

export interface ComboEvaluation {
  preset: ComboPreset;
  effects: DefenseEffect[];
  hasRoot: boolean;
  summary: string;
}

export function evaluateCombo(topic: RiskTopicId, preset: ComboPreset, lang: Lang = 'ja'): ComboEvaluation {
  const effects = preset.defenses.map((defense) => effectOf(topic, defense, lang));
  const hasRoot = effects.some((effect) => effect.kind === 'root');
  const partial = effects.some((effect) => effect.kind === 'partial');
  const summary =
    lang === 'en'
      ? hasRoot
        ? 'Includes a fix that reaches the cause. Still verify the change and the remaining assumptions.'
        : partial
          ? 'The conditions for reach narrow, but the cause remains. Add a root fix separately.'
          : 'Detection and mitigation only; the cause remains.'
      : hasRoot
        ? '原因に届く対策が含まれる。ただし修正内容の検証と、残る前提の確認が必要。'
        : partial
          ? '到達条件は狭がるが、原因は残る。根本対策を別に立てる必要がある。'
          : '検知・低減のみで、原因は残る。';
  return { preset, effects, hasRoot, summary };
}
