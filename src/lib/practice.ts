export type RoleId = 'app' | 'infra' | 'network' | 'ops' | 'security' | 'idp';

export interface Role {
  id: RoleId;
  label: string;
  scope: string;
}

export interface OwnershipItem {
  /** 対策の一行要約。教材の根本対策と対応させる。 */
  measure: string;
  /** 主担当の候補 */
  roles: RoleId[];
  /** 共同で確認する相手 */
  joint?: RoleId[];
  /** 確認・相談先（役割ベース。組織名は書かない） */
  confirm: string;
  /** 実施後に確かめること */
  verify: string;
}

export interface LessonOwnership {
  slug: string;
  items: OwnershipItem[];
}

export type OwaspId = 'A01' | 'A02' | 'A03' | 'A04' | 'A05' | 'A06' | 'A07' | 'A08' | 'A09' | 'A10';

export type Coverage = 'direct' | 'partial';

export interface OwaspMapping {
  lessonSlug: string;
  level: Coverage;
  note?: string;
}

export interface OwaspCategory {
  id: OwaspId;
  name: string;
  nameJa: string;
  summary: string;
  officialUrl: string;
  cwes: string[];
  mappings: OwaspMapping[];
  /** このカテゴリで教材が扱っていない範囲（過大評価を避けるため必ず書く） */
  gaps: string;
}

export interface LessonTaxonomy {
  slug: string;
  /** 検索用の別名・英語表記・略語 */
  aliases: string[];
  /** 確証のある CWE だけを載せる */
  cwes: string[];
  /** 関連する技術・用語（教材タグより広い） */
  techniques: string[];
  /** 修正後に確認すること（教材の範囲で） */
  verify: string;
  owasp: { category: OwaspId; level: Coverage; note?: string }[];
}

export type DefenseId = 'code-fix' | 'waf' | 'auth' | 'segmentation' | 'rate-limit' | 'monitoring';

export interface Defense {
  id: DefenseId;
  label: string;
  kind: 'root' | 'mitigation';
  summary: string;
  limits: string;
}

export type DefenseKind = 'root' | 'mitigation' | 'partial' | 'none';

export interface DefenseEffect {
  defense: DefenseId;
  kind: DefenseKind;
  note: string;
}

export type ArchExposure = 'internet' | 'vpn' | 'office';
export type ArchAuth = 'none' | 'password' | 'mfa' | 'oauth';
export type ArchEdge = 'none' | 'waf' | 'apigw';
export type ArchBackend = 'public' | 'private';
export type ArchIsolation = 'shared' | 'segmented' | 'isolated';

export interface ArchInput {
  exposure: ArchExposure;
  auth: ArchAuth;
  edge: ArchEdge;
  backend: ArchBackend;
  isolation: ArchIsolation;
  fetchesUrls: boolean;
}

export type ArchStatus = 'reachable' | 'conditional' | 'hard' | 'unknown';

export interface ArchFinding {
  topicId: string;
  title: string;
  status: ArchStatus;
  reason: string;
  /** 追加で確かめること */
  checks: string[];
  lessonSlug: string;
}

export interface ChainNode {
  id: string;
  label: string;
  detail: string;
}

export interface ChainBreak {
  defense: string;
  effect: 'breaks' | 'reduces';
  note: string;
}

export interface ChainStep {
  id: string;
  from: string;
  to: string;
  title: string;
  condition: string;
  impact: string;
  breaks: ChainBreak[];
}

export interface ChainScenario {
  id: string;
  title: string;
  premise: string;
  nodes: ChainNode[];
  steps: ChainStep[];
  /** この図で扱わないこと */
  limits: string;
  lessons: string[];
}

export const ROLE_ORDER: RoleId[] = ['app', 'infra', 'network', 'ops', 'security', 'idp'];
