import { LESSONS } from '../data/lessons';
import { LESSON_EN } from '../data/lessonsI18n';
import { OWNERSHIP_MAP } from '../data/practice/roles';
import { simulateArchitecture } from '../data/practice/architecture';
import { RISK_TOPICS } from '../data/risk';
import { ROLE_ORDER, type ArchFinding, type ArchInput, type RoleId } from './practice';
import { MITIGATION_PRINCIPLE, STANDARD_MITIGATION_NOTE } from './risk';

/**
 * 設計レビュー用の判定エンジン。
 * ブラウザ（チェックリスト・比較画面）と CLI が同じ関数を使う。
 * 外部通信・実環境の走査は行わず、入力された前提だけで判定する。
 */
export const RULES_VERSION = '2026-12-11.1';

export type Tri = 'yes' | 'no' | 'unknown';
export type AuthLevel = 'none' | 'password' | 'mfa' | 'oauth' | 'unknown';
export type ExposureLevel = 'internet' | 'intranet' | 'local' | 'unknown';
export type NetworkLevel = 'flat' | 'segmented' | 'isolated' | 'unknown';
export type DbPrivilege = 'shared' | 'least-privilege' | 'unknown';

export const AUTH_VALUES: AuthLevel[] = ['none', 'password', 'mfa', 'oauth', 'unknown'];
export const EXPOSURE_VALUES: ExposureLevel[] = ['internet', 'intranet', 'local', 'unknown'];
export const NETWORK_VALUES: NetworkLevel[] = ['flat', 'segmented', 'isolated', 'unknown'];
export const DB_VALUES: DbPrivilege[] = ['shared', 'least-privilege', 'unknown'];

export interface DesignProfile {
  exposure: ExposureLevel;
  auth: AuthLevel;
  /** 個人情報を扱うか */
  personalData: Tri;
  /** 外部 URL・外部 API に接続するか */
  externalCalls: Tri;
  /** 管理機能・強い権限の操作があるか */
  adminPath: Tri;
  /** ネットワーク分離 */
  network: NetworkLevel;
  /** WAF の有無（補助的な対策として扱う） */
  waf: Tri;
  /** DB の権限 */
  dbPrivilege: DbPrivilege;
  /** 通信の TLS */
  tls: Tri;
}

export const PM_LABELS: Record<keyof DesignProfile, string> = {
  exposure: '公開範囲',
  auth: '認証',
  personalData: '個人情報',
  externalCalls: '外部通信',
  adminPath: '管理機能・強い権限',
  network: 'ネットワーク分離',
  waf: 'WAF',
  dbPrivilege: 'DB の権限',
  tls: 'TLS',
};

export const TRI_LABEL: Record<Tri, string> = { yes: 'はい', no: 'いいえ', unknown: '不明' };
export const AUTH_LABEL: Record<AuthLevel, string> = {
  none: '認証なし',
  password: 'パスワードのみ',
  mfa: '多要素認証',
  oauth: '外部 ID（OAuth/OIDC）',
  unknown: '不明',
};
export const EXPOSURE_LABEL: Record<ExposureLevel, string> = {
  internet: 'インターネット公開',
  intranet: '社内網のみ',
  local: 'ローカルのみ',
  unknown: '不明',
};
export const NETWORK_LABEL: Record<NetworkLevel, string> = {
  flat: 'フラット（分離なし）',
  segmented: 'セグメント分割',
  isolated: '強く分離（踏み台なし）',
  unknown: '不明',
};
export const DB_LABEL: Record<DbPrivilege, string> = {
  shared: 'アプリ共通の強い権限',
  'least-privilege': '最小権限（用途別）',
  unknown: '不明',
};

export const PM_LABELS_EN: Record<keyof DesignProfile, string> = {
  exposure: 'Exposure',
  auth: 'Authentication',
  personalData: 'Personal data',
  externalCalls: 'Outbound requests',
  adminPath: 'Admin features',
  network: 'Network separation',
  waf: 'WAF',
  dbPrivilege: 'DB privileges',
  tls: 'TLS',
};
export const TRI_LABEL_EN: Record<Tri, string> = { yes: 'Yes', no: 'No', unknown: 'Unknown' };
export const AUTH_LABEL_EN: Record<AuthLevel, string> = {
  none: 'No authentication',
  password: 'Password only',
  mfa: 'Multi-factor authentication',
  oauth: 'External ID (OAuth/OIDC)',
  unknown: 'Unknown',
};
export const EXPOSURE_LABEL_EN: Record<ExposureLevel, string> = {
  internet: 'Internet-facing',
  intranet: 'Intranet only',
  local: 'Local only',
  unknown: 'Unknown',
};
export const NETWORK_LABEL_EN: Record<NetworkLevel, string> = {
  flat: 'Flat (no separation)',
  segmented: 'Segmented',
  isolated: 'Strongly isolated (no pivot)',
  unknown: 'Unknown',
};
export const DB_LABEL_EN: Record<DbPrivilege, string> = {
  shared: 'Shared app-wide privileges',
  'least-privilege': 'Least privilege per use',
  unknown: 'Unknown',
};
export const REVIEW_CATEGORY_LABEL_EN: Record<ReviewItem['category'], string> = {
  exposure: 'Exposure',
  auth: 'Authentication and authorization',
  data: 'Data',
  network: 'Network',
  application: 'Application',
  operations: 'Operations and detection',
};
export const PROFILE_DEFAULT: DesignProfile = {
  exposure: 'internet',
  auth: 'password',
  personalData: 'unknown',
  externalCalls: 'unknown',
  adminPath: 'unknown',
  network: 'flat',
  waf: 'unknown',
  dbPrivilege: 'unknown',
  tls: 'unknown',
};

export interface ReviewSource {
  label: string;
  url: string;
}

export interface ReviewItem {
  id: string;
  category: 'exposure' | 'auth' | 'data' | 'network' | 'application' | 'operations';
  title: string;
  /** なぜ確認が必要か */
  reason: string;
  /** 見落とした場合に何が起きるか */
  impact: string;
  role: RoleId;
  howToCheck: string;
  sources: ReviewSource[];
  lessons: string[];
  severity: 'must' | 'should' | 'consider';
}

export interface ReviewResult {
  rulesVersion: string;
  items: ReviewItem[];
  assumptions: string[];
  /** 入力が不明な項目の表示名 */
  unknowns: string[];
  limits: string;
}

const SOURCES = {
  asvs: { label: 'OWASP ASVS 5.0', url: 'https://owasp.org/www-project-application-security-verification-standard/' },
  wstg: { label: 'OWASP WSTG', url: 'https://owasp.org/www-project-web-security-testing-guide/' },
  cheatsheets: { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/' },
  sqli: { label: 'SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
  xss: { label: 'XSS Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
  csrf: { label: 'CSRF Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html' },
  authz: { label: 'Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
  tls: { label: 'MDN: Transport Layer Security', url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security' },
  privacy: { label: '個人情報保護委員会「個人情報の保護に関する法律についてのガイドライン」', url: 'https://www.ppc.go.jp/personalinfo/legal/' },
  ssrf: { label: 'Server Side Request Forgery Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html' },
  logging: { label: 'Logging Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
  errors: { label: 'Error Handling Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html' },
} satisfies Record<string, ReviewSource>;

const LESSON_TITLE = new Map(LESSONS.map((lesson) => [lesson.slug, lesson.title]));

function lessonTitle(slug: string): string {
  return LESSON_TITLE.get(slug) ?? slug;
}

function roleForLesson(slug: string): RoleId {
  const ownership = OWNERSHIP_MAP.get(slug);
  if (!ownership) return 'security';
  const roles = new Set<RoleId>();
  for (const item of ownership.items) {
    for (const role of item.roles) roles.add(role);
  }
  return ROLE_ORDER.find((role) => roles.has(role)) ?? 'security';
}

/** 公開範囲・認証・分離から構成シミュレーター用の入力へ変換する。 */
export function toArchInput(profile: DesignProfile): ArchInput {
  const exposure = profile.exposure === 'intranet' ? 'vpn' : profile.exposure === 'local' ? 'office' : 'internet';
  const isolation = profile.network === 'segmented' ? 'segmented' : profile.network === 'isolated' ? 'isolated' : 'shared';
  return {
    exposure,
    auth: profile.auth === 'unknown' ? 'password' : profile.auth,
    edge: profile.waf === 'yes' ? 'waf' : 'none',
    backend: profile.network === 'isolated' ? 'private' : 'public',
    isolation,
    fetchesUrls: profile.externalCalls !== 'no',
  };
}

export function normalizeProfile(input: Partial<DesignProfile> | undefined): DesignProfile {
  const value = input ?? {};
  const pick = <T extends string>(candidate: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(candidate as T) ? (candidate as T) : fallback;
  return {
    exposure: pick(value.exposure, EXPOSURE_VALUES, 'unknown'),
    auth: pick(value.auth, AUTH_VALUES, 'unknown'),
    personalData: pick(value.personalData, ['yes', 'no', 'unknown'] as const, 'unknown'),
    externalCalls: pick(value.externalCalls, ['yes', 'no', 'unknown'] as const, 'unknown'),
    adminPath: pick(value.adminPath, ['yes', 'no', 'unknown'] as const, 'unknown'),
    network: pick(value.network, NETWORK_VALUES, 'unknown'),
    waf: pick(value.waf, ['yes', 'no', 'unknown'] as const, 'unknown'),
    dbPrivilege: pick(value.dbPrivilege, DB_VALUES, 'unknown'),
    tls: pick(value.tls, ['yes', 'no', 'unknown'] as const, 'unknown'),
  };
}

export interface ProfileValidation {
  ok: boolean;
  errors: string[];
  profile: DesignProfile;
}

/** JSON 入力の検証。スキーマ（schemas/design-profile.schema.json）と同じ制約を保つ。 */
export function validateProfile(value: unknown): ProfileValidation {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, errors: ['入力はオブジェクトである必要があります。'], profile: PROFILE_DEFAULT };
  }
  const record = value as Record<string, unknown>;
  const known = new Set(Object.keys(PM_LABELS));
  const errors: string[] = [];
  for (const key of Object.keys(record)) {
    if (!known.has(key)) errors.push(`未知の項目です: ${key}`);
  }
  const profile = normalizeProfile(record as Partial<DesignProfile>);
  const check = (key: keyof DesignProfile, allowed: readonly string[]) => {
    const raw = record[key];
    if (raw === undefined) {
      errors.push(`${PM_LABELS[key]} がありません。`);
      return;
    }
    if (typeof raw !== 'string' || !allowed.includes(raw)) {
      errors.push(`${PM_LABELS[key]} の値が不正です: ${String(raw)}`);
    }
  };
  check('exposure', EXPOSURE_VALUES);
  check('auth', AUTH_VALUES);
  check('network', NETWORK_VALUES);
  check('dbPrivilege', DB_VALUES);
  for (const key of ['personalData', 'externalCalls', 'adminPath', 'waf', 'tls'] as const) {
    check(key, ['yes', 'no', 'unknown']);
  }
  return { ok: errors.length === 0, errors, profile };
}

export function unknownsOf(profile: DesignProfile, lang: 'ja' | 'en' = 'ja'): string[] {
  const labels = lang === 'en' ? PM_LABELS_EN : PM_LABELS;
  const unknowns: string[] = [];
  for (const key of Object.keys(labels) as (keyof DesignProfile)[]) {
    if (profile[key] === 'unknown') unknowns.push(labels[key]);
  }
  return unknowns;
}

interface DraftItem extends Omit<ReviewItem, 'role'> {
  role?: RoleId;
}

function item(draft: DraftItem): ReviewItem {
  return { ...draft, role: draft.role ?? roleForLesson(draft.lessons[0] ?? '') };
}

interface EnItemText {
  title: string;
  reason: string;
  impact: string;
  howToCheck: string;
}

const EN_ITEM_TEXT: Record<string, EnItemText> = {
  'exposure-intranet': {
    title: 'Reachability from the intranet or local machine',
    reason:
      'An intranet or a local machine is not a safe place: compromised devices, insiders, and BYOD devices can still reach the service.',
    impact: 'Underestimating the exposure leaves missing authentication or authorization directly exploitable.',
    howToCheck: 'List devices on the same network, developer tools, and VPN paths that can reach the service.',
  },
  'auth-none': {
    title: 'Operations without authentication and their exposure',
    reason: 'Without authentication, anyone who can reach the service can operate it.',
    impact: 'Mistaking how much reading, updating, or deleting is allowed leads to data leaks or tampering.',
    howToCheck: 'List the operations callable without authentication and confirm each one is truly necessary.',
  },
  'data-personal': {
    title: 'Storing, displaying, and logging personal data',
    reason:
      'When personal data is handled, decide during design what is stored and where it appears in screens and logs.',
    impact: 'Unnecessary storage and log output amplify the impact of a breach.',
    howToCheck:
      'Inventory stored fields, displayed fields, and logged fields; define masking and retention periods.',
  },
  'external-calls': {
    title: 'Destinations of outbound requests and how input is handled',
    reason:
      'When external URLs or APIs are used, letting input become the destination directly opens the door to SSRF.',
    impact: 'Reaching internal networks or cloud metadata can leak credentials.',
    howToCheck:
      'Check whether destinations can be fixed with an allowlist, and whether redirects and internal IPs are rejected.',
  },
  'authz-admin': {
    title: 'Authorization for admin features and powerful operations',
    reason: 'Admin features and powerful operations need per-operation authorization, not just authentication.',
    impact: 'Missing authorization checks let regular users perform admin actions or reach other users’ data.',
    howToCheck:
      'List who may do what on which resource for every operation, and enforce it on the server side.',
  },
  'network-flat': {
    title: 'Network separation and lateral movement after compromise',
    reason: 'On a flat network, one compromise spreads easily to other services and databases.',
    impact: 'The blast radius grows, and shared credentials chain the damage further.',
    howToCheck: 'Check whether paths to the DB and admin systems can be narrowed, and service credentials separated.',
  },
  tls: {
    title: 'Encryption in transit (TLS)',
    reason: 'Traffic without TLS is exposed to interception and tampering on the path.',
    impact: 'Credentials and personal data may travel in plain text.',
    howToCheck: 'Confirm every path uses HTTPS and that plain HTTP listeners are closed.',
  },
  'db-privilege': {
    title: 'Least privilege for the database',
    reason:
      'When the application connects with shared, powerful credentials, a single flaw can reach every table.',
    impact: 'If SQL injection or an authorization flaw exists, the readable and writable scope grows.',
    howToCheck: 'Split into roles by use, and minimize read, update, and delete privileges.',
  },
  'waf-only': {
    title: 'Root-cause fixes that do not depend on the WAF',
    reason: 'A WAF helps detect and reduce damage, but it does not remove the cause itself.',
    impact: 'Inputs or configuration that slip past the WAF leave the underlying vulnerability in place.',
    howToCheck:
      'Check whether root-cause measures such as input validation, output escaping, and authorization exist separately.',
  },
};

const EN_ARCH_IMPACT =
  'Publishing without checking whether the defense is in place can leave the intended protection ineffective and widen the damage.';
const EN_ARCH_FALLBACK_CHECK = 'Review input validation and how output is handled.';

function localizeItems(items: ReviewItem[], archEn: ArchFinding[]): ReviewItem[] {
  const byTopic = new Map(archEn.map((finding) => [finding.topicId, finding]));
  return items.map((item) => {
    if (item.id.startsWith('arch-')) {
      const finding = byTopic.get(item.id.slice('arch-'.length));
      if (!finding) return item;
      const checks = finding.checks.slice(0, 2);
      return {
        ...item,
        title: `${finding.title} — what to check`,
        reason: finding.reason,
        impact: EN_ARCH_IMPACT,
        howToCheck: checks.join(' / ') || EN_ARCH_FALLBACK_CHECK,
      };
    }
    const text = EN_ITEM_TEXT[item.id];
    return text ? { ...item, ...text } : item;
  });
}

/** 教材の idea を借りて、入力に応じた確認事項を組み立てる。 */
export function reviewDesign(profileInput: DesignProfile, lang: 'ja' | 'en' = 'ja'): ReviewResult {
  const profile = normalizeProfile(profileInput);
  const arch = simulateArchitecture(toArchInput(profile), lang);
  const items: ReviewItem[] = [];
  const seen = new Set<string>();
  const push = (draft: DraftItem) => {
    if (seen.has(draft.id)) return;
    seen.add(draft.id);
    items.push(item(draft));
  };

  // 1) 構成シミュレーターの到達可能性を確認事項へ変換する。
  arch.forEach((finding) => {
    if (finding.status === 'hard') return;
    const topic = RISK_TOPICS.find((entry) => entry.id === finding.topicId);
    const checks = finding.checks.slice(0, 2);
    push({
      id: `arch-${finding.topicId}`,
      category: 'application',
      title: `${finding.title}の確認`,
      reason: finding.reason,
      impact: '対策の有無を確認しないまま公開すると、想定した防御が効かず被害が広がる可能性があります。',
      howToCheck: checks.join(' / ') || topic?.questions[0]?.label || '入力の検証と出力の扱いを確認する。',
      sources: [SOURCES.asvs, SOURCES.wstg],
      lessons: [finding.lessonSlug],
      severity: finding.status === 'reachable' ? 'must' : 'should',
    });
  });

  // 2) 入力の前提に関する確認事項。
  if (profile.exposure === 'intranet' || profile.exposure === 'local') {
    push({
      id: 'exposure-intranet',
      category: 'exposure',
      title: '内部網・ローカルからの到達経路',
      reason: '内部網やローカルは安全な場所ではなく、端末侵害・内部不正・持ち込み端末からの到達があり得ます。',
      impact: '公開範囲を過小に見積もると、認可や認証の不足がそのまま悪用されます。',
      howToCheck: '同じネットワークにいる端末、開発ツール、VPN 経由の到達を洗い出す。',
      sources: [SOURCES.asvs],
      lessons: ['http-tls'],
      severity: 'must',
    });
  }
  if (profile.auth === 'none') {
    push({
      id: 'auth-none',
      category: 'auth',
      title: '認証なしの操作と公開範囲',
      reason: '認証がない入力は、到達できた誰でも操作できます。',
      impact: '読み取り・更新・削除のどこまで許すかを誤ると、情報漏えいや改ざんにつながります。',
      howToCheck: '認証なしで呼べる操作を列挙し、必要最小限か確認する。',
      sources: [SOURCES.authz, SOURCES.asvs],
      lessons: ['session-idor'],
      severity: 'must',
    });
  }
  if (profile.personalData === 'yes') {
    push({
      id: 'data-personal',
      category: 'data',
      title: '個人情報の保存・表示・ログ',
      reason: '個人情報を扱う場合、保存範囲と表示・ログへの露出を設計時に決める必要があります。',
      impact: '不要な保存やログ出力は、漏えい時の影響を大きくします。',
      howToCheck: '保存する項目、表示する画面、ログに出す項目を棚卸しし、マスキングと保存期間を決める。',
      sources: [SOURCES.privacy, SOURCES.logging],
      lessons: ['error-leak'],
      severity: 'must',
    });
  }
  if (profile.externalCalls !== 'no') {
    push({
      id: 'external-calls',
      category: 'network',
      title: '外部通信の宛先と入力の扱い',
      reason: '外部 URL や外部 API を扱う場合、入力がそのまま宛先になると SSRF の入口になります。',
      impact: '内部ネットワークやクラウドのメタデータへ到達されると、資格情報が漏れる可能性があります。',
      howToCheck: '宛先を許可リストで固定できるか、リダイレクトと内部 IP を拒否しているかを確認する。',
      sources: [SOURCES.ssrf, SOURCES.asvs],
      lessons: ['ssrf'],
      severity: profile.externalCalls === 'yes' ? 'must' : 'should',
    });
  }
  if (profile.adminPath !== 'no') {
    push({
      id: 'authz-admin',
      category: 'auth',
      title: '管理機能・強い権限の認可',
      reason: '管理機能や強い権限の操作は、認証だけでなく操作ごとの認可が必要です。',
      impact: '権限確認の漏れは、一般利用者による管理者操作や他者データへのアクセスにつながります。',
      howToCheck: '操作ごとに「誰が・どのリソースに・何をしてよいか」を一覧にし、サーバー側で確認する。',
      sources: [SOURCES.authz, SOURCES.asvs],
      lessons: ['session-idor', 'oauth-pkce'],
      severity: profile.adminPath === 'yes' ? 'must' : 'should',
    });
  }
  if (profile.network === 'flat') {
    push({
      id: 'network-flat',
      category: 'network',
      title: 'ネットワーク分離と侵害時の横移動',
      reason: 'フラットなネットワークでは、1 か所の侵害が他のサービスや DB へ広がりやすくなります。',
      impact: '被害範囲が広がり、資格情報の使い回しがあると影響が連鎖します。',
      howToCheck: 'DB や管理系への経路を絞れるか、サービス間の認証を分けられるかを確認する。',
      sources: [SOURCES.asvs],
      lessons: ['csrf'],
      severity: 'should',
    });
  }
  if (profile.tls === 'no') {
    push({
      id: 'tls',
      category: 'network',
      title: '通信の暗号化（TLS）',
      reason: 'TLS がない通信は、経路上での盗聴・改ざんの影響を受けます。',
      impact: '資格情報や個人情報が平文で流れる可能性があります。',
      howToCheck: '全経路で HTTPS になっているか、HTTP の待受が閉じているかを確認する。',
      sources: [SOURCES.tls],
      lessons: ['http-tls'],
      severity: 'must',
    });
  }
  if (profile.dbPrivilege === 'shared') {
    push({
      id: 'db-privilege',
      category: 'application',
      title: 'DB の最小権限',
      reason: 'アプリが共通の強い権限で DB に接続していると、1 つの不備が全テーブルの操作につながります。',
      impact: 'SQL 注入や認可の不備があった場合に、読み書きできる範囲が広がります。',
      howToCheck: '用途別のロールに分け、参照・更新・削除の権限を最小化する。',
      sources: [SOURCES.sqli, SOURCES.asvs],
      lessons: ['sql-injection'],
      severity: 'should',
    });
  }
  if (profile.waf === 'yes') {
    push({
      id: 'waf-only',
      category: 'operations',
      title: 'WAF に依存しない根本対策',
      reason: 'WAF は検知と被害の低減には役立ちますが、原因そのものを取り除くものではありません。',
      impact: 'WAF を通過する入力や設定の抜けがあると、根本的な脆弱性は残ります。',
      howToCheck: '入力の検証・出力のエスケープ・認可など、原因を断つ対策が別に存在するか確認する。',
      sources: [SOURCES.cheatsheets],
      lessons: ['sql-injection', 'xss'],
      severity: 'should',
    });
  }

  const en = lang === 'en';
  const severityOrder: Record<ReviewItem['severity'], number> = { must: 0, should: 1, consider: 2 };
  const sorted = items.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  const unknowns = unknownsOf(profile, lang);

  return {
    rulesVersion: RULES_VERSION,
    items: en ? localizeItems(sorted, simulateArchitecture(toArchInput(profile), 'en')) : sorted,
    assumptions: en
      ? [
          `Exposure: ${EXPOSURE_LABEL_EN[profile.exposure]}, authentication: ${AUTH_LABEL_EN[profile.auth]}, separation: ${NETWORK_LABEL_EN[profile.network]}.`,
          '“Unknown” is treated as pending confirmation, never as a reason to lower risk.',
          'Mitigations are effective only when they address the cause; a control that only detects or monitors does not make a risk disappear.',
          'Standard mitigations listed by OWASP or the vendor are not a waiver for your specific design.',
        ]
      : [
          `公開範囲: ${EXPOSURE_LABEL[profile.exposure]}、認証: ${AUTH_LABEL[profile.auth]}、分離: ${NETWORK_LABEL[profile.network]}。`,
          '「不明」はリスクを下げる根拠にせず、確認待ちとして扱っています。',
          MITIGATION_PRINCIPLE,
          STANDARD_MITIGATION_NOTE,
        ],
    unknowns,
    limits: en
      ? 'A learning checklist that uses only the assumptions you entered. It is not the result of checking real configuration, code, or traffic, and it is not a formal assessment or a waiver.'
      : '入力された前提だけを使う学習用のチェックリストです。実際の設定・コード・通信を確認した結果ではなく、正式な診断や対応免除の代わりではありません。',
  };
}

export function lessonLabel(slug: string, lang: 'ja' | 'en' = 'ja'): string {
  if (lang === 'en') return LESSON_EN[slug]?.title ?? lessonTitle(slug);
  return lessonTitle(slug);
}

export const REVIEW_CATEGORY_LABEL: Record<ReviewItem['category'], string> = {
  exposure: '公開範囲',
  auth: '認証・権限',
  data: 'データ',
  network: 'ネットワーク',
  application: 'アプリケーション',
  operations: '運用・検知',
};

/** チェックリストを共有・保存しやすい Markdown にする。 */
export function reviewToMarkdown(result: ReviewResult, lang: 'ja' | 'en' = 'ja'): string {
  const en = lang === 'en';
  const lines: string[] = [];
  lines.push(en ? '# Design review checklist' : '# 設計レビューチェックリスト');
  lines.push('');
  lines.push(`${en ? 'Rules version' : 'ルール版'}: ${result.rulesVersion}`);
  lines.push('');
  const labels = en ? REVIEW_CATEGORY_LABEL_EN : REVIEW_CATEGORY_LABEL;
  const categories = Object.keys(labels) as ReviewItem['category'][];
  for (const category of categories) {
    const items = result.items.filter((item) => item.category === category);
    if (!items.length) continue;
    lines.push(`## ${labels[category]}`);
    for (const item of items) {
      const mark = en
        ? item.severity === 'must'
          ? '[Must]'
          : item.severity === 'should'
            ? '[Should]'
            : '[Consider]'
        : item.severity === 'must'
          ? '[必須]'
          : item.severity === 'should'
            ? '[推奨]'
            : '[検討]';
      lines.push(`- ${mark} **${item.title}**: ${item.reason}`);
      lines.push(`  - ${en ? 'Check' : '確認'}: ${item.howToCheck}`);
    }
    lines.push('');
  }
  lines.push(en ? '## Assumptions' : '## 前提');
  result.assumptions.forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  if (result.unknowns.length) {
    lines.push(en ? `Unconfirmed inputs: ${result.unknowns.join(', ')}` : `未確認の入力: ${result.unknowns.join('、')}`);
  }
  lines.push('');
  lines.push(result.limits);
  return lines.join('\n');
}

