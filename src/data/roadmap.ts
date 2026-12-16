import type { Difficulty } from '../types';

export interface RoadmapRoute {
  id: string;
  title: { ja: string; en: string };
  summary: { ja: string; en: string };
  /** ルート全体の目安。教材ごとの難易度とは別に、読み進める順の性格を表す。 */
  level: 'intro' | 'mixed' | 'advanced';
  steps: string[];
  /** 職種別ルートの発展教材。steps は必須教材として扱う。 */
  advanced?: string[];
  /** 職種別ルートで関連する実務ツール・クイズへの導線。 */
  links?: { to: string; label: { ja: string; en: string } }[];
}

/**
 * 読み進める順の候補。どれも任意で、強制しない。
 * `basics` は全教材を含む（新しい教材はここに必ず足す）。
 */
export const ROADMAP_ROUTES: RoadmapRoute[] = [
  {
    id: 'basics',
    title: { ja: '基礎から順に', en: 'From the basics' },
    summary: {
      ja: '入門教材から始め、通信・ブラウザ・認証・暗号・AI の順に全体を通します。',
      en: 'Start with the intro lessons, then work through network, browser, auth, crypto and AI.',
    },
    level: 'intro',
    steps: [
      'xss',
      'csrf',
      'sql-injection',
      'cookie-attributes',
      'directory-traversal',
      'open-redirect',
      'error-information-leak',
      'secrets-management',
      'http-tls',
      'same-origin-cors',
      'session-fixation',
      'csp-clickjacking',
      'command-injection',
      'ssrf',
      'session-idor',
      'jwt',
      'api-rate-limiting',
      'defense-in-depth',
      'reverse-proxy-tls',
      'crypto-signature-hash',
      'crypto-encryption',
      'oauth-pkce',
      'dependency-risk',
      'prompt-injection',
      'ai-data-handling',
      'ai-agency',
      'mcp-tool-security',
      'agent-sandbox',
      'rag-security',
      'cloud-iam',
      'container-kubernetes-security',
      'software-supply-chain',
      'zero-trust',
      'mfa-passkeys',
      'dns-security',
      'email-security',
      'phishing-human',
      'devsecops-ci',
      'ransomware-backup',
      'toctou-race',
      'unsafe-deserialization',
      'logging-monitoring',
      'physical-security',
    ],
  },
  {
    id: 'attacker',
    title: { ja: '攻撃の流れで', en: 'Follow the attack' },
    summary: {
      ja: '入力から侵入し、権限を広げ、最後に人を騙すまでの流れで読みます。',
      en: 'Read in the order an attacker moves: get input in, widen access, then trick people.',
    },
    level: 'mixed',
    steps: [
      'xss',
      'csrf',
      'sql-injection',
      'directory-traversal',
      'command-injection',
      'ssrf',
      'error-information-leak',
      'session-fixation',
      'session-idor',
      'open-redirect',
      'jwt',
      'oauth-pkce',
      'prompt-injection',
    ],
  },
  {
    id: 'defender',
    title: { ja: '守る側の設計から', en: 'Start from defenses' },
    summary: {
      ja: '通信・Cookie・ヘッダー・多層防御・運用の順に、守る判断を組み立てます。',
      en: 'Build defensive decisions: transport, cookies, headers, layers, then operations.',
    },
    level: 'mixed',
    steps: [
      'http-tls',
      'cookie-attributes',
      'same-origin-cors',
      'csp-clickjacking',
      'defense-in-depth',
      'reverse-proxy-tls',
      'secrets-management',
      'api-rate-limiting',
      'dependency-risk',
      'ai-data-handling',
      'ai-agency',
      'mcp-tool-security',
      'agent-sandbox',
    ],
  },
  {
    id: 'crypto-auth',
    title: { ja: '暗号と認証', en: 'Crypto and auth' },
    summary: {
      ja: '暗号の基本から、TLS・トークン・認可・セッションの設計へ進みます。',
      en: 'Go from crypto basics to TLS, tokens, authorisation and session design.',
    },
    level: 'advanced',
    steps: [
      'crypto-encryption',
      'crypto-signature-hash',
      'http-tls',
      'cookie-attributes',
      'jwt',
      'oauth-pkce',
      'session-fixation',
      'session-idor',
    ],
  },
  {
    id: 'ai',
    title: { ja: 'AI・エージェント', en: 'AI and agents' },
    summary: {
      ja: 'AI への入力・データ・権限の扱いを、既存の Web 攻撃とつなげて読みます。',
      en: 'Read AI input, data and agency together with familiar web attacks.',
    },
    level: 'mixed',
    steps: ['prompt-injection', 'ai-data-handling', 'ai-agency', 'mcp-tool-security', 'agent-sandbox', 'xss', 'ssrf'],
  },
  {
    id: 'role-frontend',
    title: { ja: 'フロントエンド開発', en: 'Frontend development' },
    summary: {
      ja: '画面とブラウザ側の処理に関わる、入力の扱い・Cookie・通信・依存関係を優先して読みます。',
      en: 'Focus on what frontend code touches: input handling, cookies, transport and dependencies.',
    },
    level: 'mixed',
    steps: [
      'xss',
      'cookie-attributes',
      'csp-clickjacking',
      'csrf',
      'same-origin-cors',
      'http-tls',
      'open-redirect',
      'dependency-risk',
    ],
    advanced: [
      'session-fixation',
      'jwt',
      'oauth-pkce',
      'error-information-leak',
      'secrets-management',
      'prompt-injection',
      'ai-data-handling',
    ],
    links: [
      { to: '/practice/architecture', label: { ja: '構成シミュレーター', en: 'Architecture simulator' } },
      { to: '/practice/triage', label: { ja: '指摘の整理', en: 'Findings triage' } },
      { to: '/quiz', label: { ja: '実務クイズ', en: 'Practice quiz' } },
    ],
  },
  {
    id: 'role-backend',
    title: { ja: 'バックエンド開発', en: 'Backend development' },
    summary: {
      ja: 'リクエストを受け取る API 側が守るべき、入力・認可・認証・秘密情報・運用作業を読みます。',
      en: 'For API-side engineers: input, authorisation, authentication, secrets and operational work.',
    },
    level: 'mixed',
    steps: [
      'sql-injection',
      'command-injection',
      'ssrf',
      'session-idor',
      'error-information-leak',
      'secrets-management',
      'http-tls',
      'jwt',
      'api-rate-limiting',
      'logging-monitoring',
    ],
    advanced: [
      'xss',
      'csrf',
      'same-origin-cors',
      'crypto-signature-hash',
      'oauth-pkce',
      'unsafe-deserialization',
      'toctou-race',
      'dependency-risk',
      'container-kubernetes-security',
      'defense-in-depth',
      'devsecops-ci',
    ],
    links: [
      { to: '/practice/architecture', label: { ja: '構成シミュレーター', en: 'Architecture simulator' } },
      { to: '/practice/layers', label: { ja: 'レイヤー別セキュリティ構成', en: 'Layered security architecture' } },
      { to: '/practice/defenses', label: { ja: '防御策の組合せ', en: 'Defenses comparison' } },
      { to: '/review', label: { ja: '設計レビュー', en: 'Design review' } },
      { to: '/compare', label: { ja: 'Before / After 比較', en: 'Before / After comparison' } },
      { to: '/quiz', label: { ja: '実務クイズ', en: 'Practice quiz' } },
    ],
  },
  {
    id: 'role-cloud',
    title: { ja: 'クラウド・インフラ担当', en: 'Cloud and infrastructure' },
    summary: {
      ja: '境界・権限・監視・復旧・サプライチェーンの順に、クラウドとインフラの設計判断を読みます。',
      en: 'Read cloud and infrastructure design in the order of boundaries, permissions, monitoring, recovery and supply chain.',
    },
    level: 'advanced',
    steps: [
      'cloud-iam',
      'container-kubernetes-security',
      'zero-trust',
      'secrets-management',
      'http-tls',
      'reverse-proxy-tls',
      'dns-security',
      'logging-monitoring',
      'ransomware-backup',
      'software-supply-chain',
    ],
    advanced: [
      'mfa-passkeys',
      'email-security',
      'physical-security',
      'defense-in-depth',
      'devsecops-ci',
      'dependency-risk',
      'jwt',
      'oauth-pkce',
      'session-idor',
      'api-rate-limiting',
    ],
    links: [
      { to: '/practice/architecture', label: { ja: '構成シミュレーター', en: 'Architecture simulator' } },
      { to: '/practice/layers', label: { ja: 'レイヤー別セキュリティ構成', en: 'Layered security architecture' } },
      { to: '/review', label: { ja: '設計レビュー', en: 'Design review' } },
      { to: '/compare', label: { ja: 'Before / After 比較', en: 'Before / After comparison' } },
      { to: '/practice/owners', label: { ja: '対策の持ち主', en: 'Control owners' } },
      { to: '/quiz', label: { ja: '実務クイズ', en: 'Practice quiz' } },
    ],
  },
  {
    id: 'role-ai',
    title: { ja: 'AI エージェント開発', en: 'AI agent development' },
    summary: {
      ja: 'プロンプト・データ・ツール権限・サンドボックス・RAG の順に、AI 特有の境界と既存の Web 攻撃を読みます。',
      en: 'Read prompt, data, tool permissions, sandbox and RAG together with familiar web attacks.',
    },
    level: 'mixed',
    steps: [
      'prompt-injection',
      'ai-data-handling',
      'ai-agency',
      'mcp-tool-security',
      'agent-sandbox',
      'rag-security',
      'ssrf',
      'xss',
      'secrets-management',
    ],
    advanced: [
      'jwt',
      'oauth-pkce',
      'cloud-iam',
      'dependency-risk',
      'software-supply-chain',
      'logging-monitoring',
      'container-kubernetes-security',
      'api-rate-limiting',
    ],
    links: [
      { to: '/practice/scenarios', label: { ja: '総合シナリオ演習', en: 'Scenario exercises' } },
      { to: '/review', label: { ja: '設計レビュー', en: 'Design review' } },
      { to: '/compare', label: { ja: 'Before / After 比較', en: 'Before / After comparison' } },
      { to: '/practice/architecture', label: { ja: '構成シミュレーター', en: 'Architecture simulator' } },
      { to: '/practice/layers', label: { ja: 'レイヤー別セキュリティ構成', en: 'Layered security architecture' } },
      { to: '/quiz', label: { ja: '実務クイズ', en: 'Practice quiz' } },
    ],
  },
  {
    id: 'role-security',
    title: { ja: 'セキュリティ担当', en: 'Security practitioner' },
    summary: {
      ja: '設計・運用・組織の対策を横断し、実務ツールと総合シナリオで確認する流れを読みます。',
      en: 'Cover design, operations and organisational controls, then apply them with practice tools and scenarios.',
    },
    level: 'advanced',
    steps: [
      'defense-in-depth',
      'logging-monitoring',
      'phishing-human',
      'devsecops-ci',
      'dependency-risk',
      'software-supply-chain',
      'zero-trust',
      'mfa-passkeys',
      'cloud-iam',
      'container-kubernetes-security',
      'ransomware-backup',
      'physical-security',
    ],
    advanced: [
      'email-security',
      'dns-security',
      'toctou-race',
      'unsafe-deserialization',
      'ai-agency',
      'mcp-tool-security',
      'prompt-injection',
      'rag-security',
      'agent-sandbox',
      'oauth-pkce',
      'jwt',
      'ssrf',
      'command-injection',
    ],
    links: [
      { to: '/practice/triage', label: { ja: '指摘の整理', en: 'Findings triage' } },
      { to: '/review', label: { ja: '設計レビュー', en: 'Design review' } },
      { to: '/compare', label: { ja: 'Before / After 比較', en: 'Before / After comparison' } },
      { to: '/practice/owners', label: { ja: '対策の持ち主', en: 'Control owners' } },
      { to: '/practice/owasp', label: { ja: 'OWASP 対応表', en: 'OWASP coverage' } },
      { to: '/practice/scenarios', label: { ja: '総合シナリオ演習', en: 'Scenario exercises' } },
      { to: '/quiz', label: { ja: '実務クイズ', en: 'Practice quiz' } },
    ],
  },
];

/** 職種別ルートかどうか（発展教材または関連リンクを持つ）。 */
export function isRoleRoute(route: RoadmapRoute): boolean {
  return Boolean(route.advanced && route.advanced.length > 0) || Boolean(route.links && route.links.length > 0);
}

/**
 * 前提知識。「先に読むと分かりやすい」教材で、読む順を強制するものではない。
 * 空配列は前提なし（入門）。
 */
export const PREREQUISITES: Record<string, string[]> = {
  xss: [],
  csrf: ['cookie-attributes'],
  'sql-injection': [],
  'cookie-attributes': [],
  'directory-traversal': [],
  'open-redirect': [],
  'error-information-leak': [],
  'secrets-management': [],
  'http-tls': [],
  'same-origin-cors': ['http-tls'],
  'session-fixation': ['cookie-attributes', 'csrf'],
  'csp-clickjacking': ['xss'],
  'command-injection': ['sql-injection'],
  ssrf: ['http-tls'],
  'session-idor': ['cookie-attributes'],
  jwt: ['http-tls', 'crypto-signature-hash'],
  'api-rate-limiting': ['session-fixation'],
  'defense-in-depth': ['xss', 'csp-clickjacking'],
  'reverse-proxy-tls': ['http-tls'],
  'crypto-signature-hash': [],
  'crypto-encryption': [],
  'oauth-pkce': ['jwt', 'open-redirect'],
  'dependency-risk': [],
  'prompt-injection': ['xss'],
  'ai-data-handling': ['secrets-management'],
  'ai-agency': ['prompt-injection', 'ssrf'],
};

export function routeById(id: string | null | undefined): RoadmapRoute {
  return ROADMAP_ROUTES.find((route) => route.id === id) ?? ROADMAP_ROUTES[0]!;
}

export function prerequisitesOf(slug: string): string[] {
  return PREREQUISITES[slug] ?? [];
}

export const ROUTE_LEVEL_LABEL: Record<RoadmapRoute['level'], { ja: string; en: string }> = {
  intro: { ja: '入門から', en: 'From intro' },
  mixed: { ja: '初級〜中級', en: 'Intro to standard' },
  advanced: { ja: '中級〜上級', en: 'Standard to advanced' },
};

export type RouteLevel = Difficulty | 'mixed';
