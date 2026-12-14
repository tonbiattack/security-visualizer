import type { Difficulty } from '../types';

export interface RoadmapRoute {
  id: string;
  title: { ja: string; en: string };
  summary: { ja: string; en: string };
  /** ルート全体の目安。教材ごとの難易度とは別に、読み進める順の性格を表す。 */
  level: 'intro' | 'mixed' | 'advanced';
  steps: string[];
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
];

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
