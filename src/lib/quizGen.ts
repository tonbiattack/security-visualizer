/**
 * 条件・システム構成を自動生成するランダムセキュリティクイズ。
 *
 * 原則:
 * - 出題条件（出力先、クエリの組み立て、権限、構成など）を seed から生成する。
 * - 正解は既存の判定ロジック（xss / sql / authz / tls / architecture / defenses）で計算する。
 * - 正解 ID は言語に依存しない。日本語と英語で同じ seed は同じ採点になる。
 * - 実環境への通信・攻撃・診断は行わない（すべて固定データのシミュレーション）。
 */
import { sinkContexts, type SinkContext } from './xss';
import { runQuery } from './sql';
import { RECORDS, RECORD_TITLES_EN, USERS, authorizeDocument } from './authz';
import { evaluateTransport } from './tls';
import { ARCH_STATUS_META, ARCH_STATUS_META_EN, simulateArchitecture } from '../data/practice/architecture';
import { DEFENSE_EN, DEFENSES, effectOf } from '../data/practice/defenses';
import { RISK_TOPICS } from '../data/risk';
import type { ArchInput, DefenseId, DefenseKind } from './practice';
import type { RiskTopicId } from './risk';
import type { Lang } from './i18n';

export const QUIZ_GEN_VERSION = '1.0.0';

export type QuizCategory = 'xss' | 'sql' | 'authz' | 'tls' | 'design' | 'defenses';
export type QuizDifficulty = 'basic' | 'standard' | 'advanced';
export type QuizFilters = {
  categories: QuizCategory[];
  difficulty: QuizDifficulty | 'all';
};

export const QUIZ_CATEGORIES: QuizCategory[] = ['xss', 'sql', 'authz', 'tls', 'design', 'defenses'];

export const CATEGORY_META: Record<
  QuizCategory,
  { label: string; labelEn: string; difficulty: QuizDifficulty; lessonSlug: string }
> = {
  xss: { label: 'XSS', labelEn: 'XSS', difficulty: 'standard', lessonSlug: 'xss' },
  sql: { label: 'SQL インジェクション', labelEn: 'SQL injection', difficulty: 'standard', lessonSlug: 'sql-injection' },
  authz: { label: '認証・認可', labelEn: 'Auth and authorization', difficulty: 'standard', lessonSlug: 'session-idor' },
  tls: { label: 'HTTPS / TLS', labelEn: 'HTTPS / TLS', difficulty: 'basic', lessonSlug: 'http-tls' },
  design: { label: '設計レビュー', labelEn: 'Design review', difficulty: 'advanced', lessonSlug: 'defense-in-depth' },
  defenses: { label: '脆弱性の識別・対策選択', labelEn: 'Identifying flaws and choosing controls', difficulty: 'basic', lessonSlug: 'defense-in-depth' },
};

export interface Bilingual {
  ja: string;
  en: string;
}

export interface GeneratedChoice {
  /** 言語に依存しない選択肢 ID。 */
  id: string;
  text: Bilingual;
}

export interface GeneratedQuestion {
  /** 言語に依存しない問題 ID。同じ seed と同じ条件なら同じ値になる。 */
  id: string;
  category: QuizCategory;
  generator: string;
  difficulty: QuizDifficulty;
  scenario: Bilingual;
  /** 生成された条件（設定・構成・コード断片）。 */
  condition: Bilingual;
  choices: GeneratedChoice[];
  correctId: string;
  explanation: Bilingual;
  rootFix: Bilingual;
  mitigation: Bilingual;
  residualRisk: Bilingual;
  lessonSlug: string;
  references: string[];
  /** 条件が足りず「追加確認が必要」が正解になる問題。 */
  needsMoreInfo?: boolean;
}

export interface QuizSession {
  seed: string;
  version: string;
  filters: QuizFilters;
  /** 苦手分野の優先出題に使うカテゴリ。共有 URL と履歴にも残す。 */
  focus: QuizCategory[];
  questions: GeneratedQuestion[];
}

/* ------------------------------------------------------------------ *
 * 乱数
 * ------------------------------------------------------------------ */

/** FNV-1a で文字列を 32bit に落とす。 */
export function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32。同じ seed から同じ列を返す。 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function formatSeed(seed: number): string {
  return (seed >>> 0).toString(36);
}

export function parseSeed(input: string): number {
  const trimmed = input.trim();
  if (!trimmed) return hashSeed('default');
  if (/^[0-9a-z]{1,7}$/i.test(trimmed)) {
    const value = parseInt(trimmed, 36);
    if (Number.isFinite(value) && value >= 0 && value <= 0xffffffff) return value >>> 0;
  }
  return hashSeed(trimmed);
}

function pick<T>(rng: () => number, values: readonly T[]): T {
  return values[Math.floor(rng() * values.length) % values.length];
}

function pickBool(rng: () => number): boolean {
  return rng() < 0.5;
}

/* ------------------------------------------------------------------ *
 * 生成器
 * ------------------------------------------------------------------ */

type Generator = (rng: () => number) => GeneratedQuestion;

const XSS_ESCAPES: { id: string; text: Bilingual }[] = [
  {
    id: 'html-escape',
    text: {
      ja: 'HTML の文字参照（&lt; など）へ変換してから挿入する',
      en: 'Convert to HTML character references (such as &lt;) before inserting',
    },
  },
  {
    id: 'attribute-escape',
    text: {
      ja: '引用符を含めて HTML 属性として正しくエスケープする',
      en: 'Escape for an HTML attribute, including the surrounding quotes',
    },
  },
  {
    id: 'js-escape',
    text: {
      ja: 'JavaScript の文字列リテラルとして安全に埋め込む',
      en: 'Embed as a safe JavaScript string literal',
    },
  },
  {
    id: 'url-encode',
    text: {
      ja: 'URL のパラメータとしてパーセントエンコードする',
      en: 'Percent-encode it as a URL parameter',
    },
  },
];

const CONTEXT_TO_ESCAPE: Record<SinkContext, string> = {
  'html-text': 'html-escape',
  attribute: 'attribute-escape',
  'js-string': 'js-escape',
  url: 'url-encode',
};

const xss: Generator = (rng) => {
  const context = pick(rng, ['html-text', 'attribute', 'js-string', 'url'] as const);
  const current = pick(rng, ['none', 'html', 'correct'] as const);
  const sink = sinkContexts('ja').find((item) => item.id === context)!;
  const sinkEn = sinkContexts('en').find((item) => item.id === context)!;
  const correctId = CONTEXT_TO_ESCAPE[context];
  const currentText =
    current === 'none'
      ? { ja: '現在はエスケープせずそのまま出力している。', en: 'The value is currently inserted without escaping.' }
      : current === 'html'
        ? {
            ja: '現在はすべての出力先で HTML エスケープだけを行っている。',
            en: 'The value is currently HTML-escaped only, for every output position.',
          }
        : { ja: '現在は出力先に合わせた処理を行っている。', en: 'The current handling matches the output position.' };

  return {
    id: `xss:${context}:${current}`,
    category: 'xss',
    generator: 'xss-output-context',
    difficulty: 'standard',
    scenario: {
      ja: '利用者が入力した文字列を、次の位置へそのまま出力する画面がある。この出力先に対して正しい扱いはどれか。',
      en: 'A screen outputs a user-supplied string at the position below. Which handling is correct for this output position?',
    },
    condition: {
      ja: `出力位置: ${sink.where}\n${currentText.ja}`,
      en: `Output position: ${sinkEn.where}\n${currentText.en}`,
    },
    choices: XSS_ESCAPES,
    correctId,
    explanation: {
      ja: `${sink.label}として解釈される位置です。${sink.guidance}`,
      en: `This position is interpreted as ${sinkEn.label.toLowerCase()}. ${sinkEn.guidance}`,
    },
    rootFix: {
      ja: '出力先の文脈に合ったエスケープを行い、可能ならテキストとして挿入する API を使う。',
      en: 'Escape for the output context, and prefer APIs that insert the value as text where possible.',
    },
    mitigation: {
      ja: 'CSP は被害を減らす助けになるが、出力時のエスケープの代わりにはならない。',
      en: 'A CSP can reduce impact, but it does not replace escaping at output time.',
    },
    residualRisk: {
      ja: 'エスケープ漏れの箇所が残ると成立する。テンプレートの自動エスケープとレビューで補う。',
      en: 'A single missed escape still allows execution. Rely on auto-escaping templates and review.',
    },
    lessonSlug: 'xss',
    references: [
      'https://owasp.org/www-community/attacks/xss/',
      'https://developer.mozilla.org/en-US/docs/Web/Security/Types_of_attacks',
    ],
  };
};

const SQL_PAYLOADS = ["' OR '1'='1", "1' --", "1' OR 1=1 --"] as const;

const sql: Generator = (rng) => {
  const mode = pick(rng, ['concat', 'param'] as const);
  const payload = pick(rng, SQL_PAYLOADS);
  const waf = pickBool(rng);
  const privilege = pick(rng, ['shared', 'least'] as const);
  const outcome = runQuery(mode, payload, 'ja');
  const vulnerable = mode === 'concat' && outcome.leaked;
  const correctId = vulnerable ? 'vulnerable' : 'parameterised';

  const choices: GeneratedChoice[] = [
    {
      id: 'vulnerable',
      text: {
        ja: '入力が SQL の構文として解釈され、本来見えない行が返る可能性がある',
        en: 'The input can be interpreted as SQL syntax and return rows that should stay hidden',
      },
    },
    {
      id: 'parameterised',
      text: {
        ja: 'プレースホルダを使っているため、入力は値として扱われ構文は変わらない',
        en: 'Placeholders keep the input as a value, so the syntax cannot change',
      },
    },
    {
      id: 'waf-safe',
      text: {
        ja: 'WAF があるため、この入力でクエリは変わらない',
        en: 'The WAF is present, so this input cannot change the query',
      },
    },
    {
      id: 'need-schema',
      text: {
        ja: 'スキーマを見ないと判断できない',
        en: 'This cannot be judged without the schema',
      },
    },
  ];

  const privilegeNote =
    privilege === 'shared'
      ? {
          ja: 'DB ユーザーが共有権限のため、1 行でも抜けると影響が広い。',
          en: 'The database user has shared privileges, so a single leaked row has wide impact.',
        }
      : {
          ja: 'DB ユーザーは最小権限のため、抜けても読める範囲は限られる。',
          en: 'The database user has least privilege, so the readable range is limited even if a row leaks.',
        };

  return {
    id: `sql:${mode}:${waf ? 'waf' : 'nowaf'}:${privilege}`,
    category: 'sql',
    generator: 'sql-query-assembly',
    difficulty: 'standard',
    scenario: {
      ja: '次の条件で検索 API がクエリを組み立てている。入力に引用符を含む値が渡されたとき、何が起きるか。',
      en: 'A search API assembles its query under the conditions below. What happens when the input contains a quote?',
    },
    condition: {
      ja: `組み立て: ${mode === 'concat' ? '文字列連結' : 'プレースホルダ'}\nWAF: ${waf ? 'あり' : 'なし'}\nDB 権限: ${privilege === 'shared' ? '共有（広い）' : '最小権限'}\n入力例: ${payload}`,
      en: `Assembly: ${mode === 'concat' ? 'string concatenation' : 'placeholders'}\nWAF: ${waf ? 'present' : 'absent'}\nDatabase privileges: ${privilege === 'shared' ? 'shared (broad)' : 'least privilege'}\nSample input: ${payload}`,
    },
    choices,
    correctId,
    explanation: {
      ja: `${vulnerable ? '連結した SQL では入力が構文の一部になる。' : 'プレースホルダでは入力は値として渡され、構文は変わらない。'}${waf ? ' WAF は検知・低減の層で、原因は消えない。' : ''}${privilegeNote.ja}`,
      en: `${vulnerable ? 'With concatenation the input becomes part of the syntax.' : 'With placeholders the input is passed as a value and the syntax cannot change.'}${waf ? ' A WAF is a detection and reduction layer; it does not remove the cause.' : ''}${privilegeNote.en}`,
    },
    rootFix: {
      ja: 'プレースホルダ（パラメータ化）で値を渡し、SQL の組み立てをやめる。',
      en: 'Pass values through placeholders (parameterised queries) and stop assembling SQL by hand.',
    },
    mitigation: {
      ja: 'WAF と入力の許可リストは補助。根本対策の代わりにしない。',
      en: 'A WAF and input allowlists are supporting controls, not a substitute for the root fix.',
    },
    residualRisk: {
      ja: privilegeNote.ja,
      en: privilegeNote.en,
    },
    lessonSlug: 'sql-injection',
    references: ['https://owasp.org/www-community/attacks/SQL_Injection'],
  };
};

const authz: Generator = (rng) => {
  const user = pick(rng, USERS);
  const record = pick(rng, RECORDS);
  const objectLevelCheck = pickBool(rng);
  const resultJa = authorizeDocument(user.id, record.id, { objectLevelCheck }, 'ja');
  const resultEn = authorizeDocument(user.id, record.id, { objectLevelCheck }, 'en');

  let correctId: string;
  if (resultJa.leaked) correctId = 'leaked';
  else if (resultJa.status === 403) correctId = 'denied';
  else if (record.visibility === 'public') correctId = 'public';
  else correctId = 'owner';

  const choices: GeneratedChoice[] = [
    {
      id: 'owner',
      text: {
        ja: '所有者本人として本文が返る',
        en: 'The owner gets the document body',
      },
    },
    {
      id: 'public',
      text: {
        ja: '公開文書なので、ログインしていれば本文が返る',
        en: 'The document is public, so any signed-in user gets the body',
      },
    },
    {
      id: 'denied',
      text: {
        ja: '所有者ではないため拒否される',
        en: 'The request is rejected because the user is not the owner',
      },
    },
    {
      id: 'leaked',
      text: {
        ja: '所有者ではないのに本文が返ってしまう',
        en: 'The body is returned even though the user is not the owner',
      },
    },
  ];

  return {
    id: `authz:${user.id}:${record.id}:${objectLevelCheck ? 'check' : 'nocheck'}`,
    category: 'authz',
    generator: 'authz-object-level',
    difficulty: 'standard',
    scenario: {
      ja: 'ログイン済みの利用者が URL の ID を書き換えて、他人の文書を開こうとしている。何が起きるか。',
      en: 'A signed-in user rewrites the ID in the URL to open someone else’s document. What happens?',
    },
    condition: {
      ja: `利用者: ${user.name}（${user.role === 'admin' ? '管理者' : '一般'}）\n対象: ${record.title}（${record.visibility === 'public' ? '公開' : '非公開'}、所有者 ${USERS.find((item) => item.id === record.ownerId)?.name}）\n所有者・共有範囲の確認: ${objectLevelCheck ? 'あり' : 'なし'}`,
      en: `User: ${user.name} (${user.role === 'admin' ? 'admin' : 'member'})\nTarget: ${RECORD_TITLES_EN[record.id] ?? record.title} (${record.visibility === 'public' ? 'public' : 'private'}, owner ${USERS.find((item) => item.id === record.ownerId)?.name})\nOwner and sharing check: ${objectLevelCheck ? 'present' : 'absent'}`,
    },
    choices,
    correctId,
    explanation: {
      ja: `${resultJa.reason}${objectLevelCheck ? '' : ' ログイン済みかどうかだけでは、資源ごとの権限は分からない。'}`,
      en: `${resultEn.reason}${objectLevelCheck ? '' : ' Being signed in says nothing about permission for this specific resource.'}`,
    },
    rootFix: {
      ja: '資源ごとに所有者・共有範囲を確認し、許可されない場合は 403（または存在を隠す 404）を返す。',
      en: 'Check the owner and sharing scope for each resource, and return 403 (or 404 to hide existence) when not allowed.',
    },
    mitigation: {
      ja: '推測しにくい ID は総当たりを難しくするが、認可の代わりにはならない。',
      en: 'Unguessable IDs make enumeration harder, but they are not an authorization check.',
    },
    residualRisk: {
      ja: '確認を追加しても、共有機能や管理画面など別の入口が同じ確認をしているか別途確かめる。',
      en: 'Even after adding the check, verify that sharing features and admin screens apply the same rule.',
    },
    lessonSlug: 'session-idor',
    references: ['https://owasp.org/www-project-top-ten/2017/A5_2017-Broken_Access_Control'],
  };
};

const tls: Generator = (rng) => {
  const https = pickBool(rng);
  const verifyCert = pickBool(rng);
  const internalPlaintext = pickBool(rng);
  const result = evaluateTransport({ https, verifyCert });
  const resultEn = evaluateTransport({ https, verifyCert, lang: 'en' });

  let correctId: string;
  if (!https) correctId = 'plaintext';
  else if (!verifyCert) correctId = 'unverified';
  else if (internalPlaintext) correctId = 'internal';
  else correctId = 'protected';

  const choices: GeneratedChoice[] = [
    {
      id: 'plaintext',
      text: {
        ja: '経路上が平文で、内容を読まれる',
        en: 'The traffic is plaintext on the path and can be read',
      },
    },
    {
      id: 'unverified',
      text: {
        ja: '暗号化はされるが、相手が本物か確かめていない',
        en: 'Traffic is encrypted, but the peer is not verified',
      },
    },
    {
      id: 'internal',
      text: {
        ja: '利用者までは暗号化されるが、内部区間に平文がある',
        en: 'The user segment is encrypted, but a plaintext hop remains internally',
      },
    },
    {
      id: 'protected',
      text: {
        ja: '経路全体が TLS で保護され、相手も検証されている',
        en: 'The whole path is protected by TLS and the peer is verified',
      },
    },
  ];

  return {
    id: `tls:${https ? 'https' : 'http'}:${verifyCert ? 'verify' : 'noverify'}:${internalPlaintext ? 'plain' : 'tls'}`,
    category: 'tls',
    generator: 'tls-path',
    difficulty: 'basic',
    scenario: {
      ja: '次の構成で通信している。経路上の攻撃者から見て、どこまで守られているか。',
      en: 'Traffic uses the setup below. How much is protected from an on-path attacker?',
    },
    condition: {
      ja: `利用者との接続: ${https ? 'HTTPS' : 'HTTP'}\n証明書の検証: ${verifyCert ? 'する' : 'しない'}\nリバースプロキシより内側: ${internalPlaintext ? 'HTTP（平文）' : 'HTTPS（再暗号化）'}`,
      en: `Client connection: ${https ? 'HTTPS' : 'HTTP'}\nCertificate verification: ${verifyCert ? 'enabled' : 'disabled'}\nBehind the reverse proxy: ${internalPlaintext ? 'HTTP (plaintext)' : 'HTTPS (re-encrypted)'}`,
    },
    choices,
    correctId,
    explanation: {
      ja: `${result.title}。${result.detail}`,
      en: `${resultEn.title}. ${resultEn.detail}`,
    },
    rootFix: {
      ja: '利用者との接続は HTTPS にし、証明書の検証を切らない。内部区間も TLS にするか、信頼境界を明示する。',
      en: 'Use HTTPS for clients and never disable certificate verification. Encrypt internal hops or state the trust boundary explicitly.',
    },
    mitigation: {
      ja: 'HSTS は最初の接続後のダウングレードを防ぐが、最初の 1 回は別の対策が要る。',
      en: 'HSTS prevents downgrades after the first visit, but the first request needs another control.',
    },
    residualRisk: {
      ja: 'TLS でも SNI や IP、通信量は見える。内部区間の信頼は構成図と運用で確認する。',
      en: 'TLS still exposes SNI, IPs and traffic volume. Verify internal trust from the diagram and operations.',
    },
    lessonSlug: 'http-tls',
    references: ['https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security'],
  };
};

const design: Generator = (rng) => {
  const input: ArchInput = {
    exposure: pick(rng, ['internet', 'vpn', 'office'] as const),
    auth: pick(rng, ['none', 'password', 'mfa', 'oauth'] as const),
    edge: pick(rng, ['none', 'waf', 'apigw'] as const),
    backend: pick(rng, ['public', 'private'] as const),
    isolation: pick(rng, ['shared', 'segmented', 'isolated'] as const),
    fetchesUrls: pickBool(rng),
  };
  const findings = simulateArchitecture(input, 'ja');
  const findingsEn = simulateArchitecture(input, 'en');
  const finding = pick(rng, findings);
  const findingEn = findingsEn.find((item) => item.topicId === finding.topicId)!;

  const choices: GeneratedChoice[] = (['reachable', 'conditional', 'hard', 'unknown'] as const).map((status) => ({
    id: status,
    text: {
      ja: ARCH_STATUS_META[status].label,
      en: ARCH_STATUS_META_EN[status].label,
    },
  }));

  const exposure = { internet: 'インターネット公開', vpn: 'VPN 経由', office: '社内のみ' } as const;
  const exposureEn = { internet: 'Public internet', vpn: 'VPN', office: 'Office only' } as const;
  const authJa = { none: 'なし', password: 'パスワード', mfa: 'MFA', oauth: 'OAuth' } as const;
  const authEn = { none: 'none', password: 'password', mfa: 'MFA', oauth: 'OAuth' } as const;
  const edgeJa = { none: 'なし', waf: 'WAF', apigw: 'API ゲートウェイ' } as const;
  const edgeEn = { none: 'none', waf: 'WAF', apigw: 'API gateway' } as const;
  const backendJa = { public: '公開サブネット', private: 'プライベート' } as const;
  const backendEn = { public: 'public subnet', private: 'private' } as const;
  const isolationJa = { shared: '共有', segmented: 'セグメント分離', isolated: '分離' } as const;
  const isolationEn = { shared: 'shared', segmented: 'segmented', isolated: 'isolated' } as const;

  return {
    id: `design:${finding.topicId}:${input.exposure}:${input.auth}:${input.edge}:${input.backend}:${input.isolation}:${input.fetchesUrls ? 'fetch' : 'nofetch'}`,
    category: 'design',
    generator: 'design-architecture',
    difficulty: 'advanced',
    scenario: {
      ja: '次の構成で、対象の機能がどこまで到達され得るかを判定する。状態として最も適切なのはどれか。',
      en: 'For the architecture below, judge how reachable the feature is. Which status is most appropriate?',
    },
    condition: {
      ja: `対象: ${finding.title}\n公開範囲: ${exposure[input.exposure]}\n認証: ${authJa[input.auth]}\n境界: ${edgeJa[input.edge]}\nバックエンド: ${backendJa[input.backend]}\n分離: ${isolationJa[input.isolation]}\n外部 URL の取得: ${input.fetchesUrls ? 'あり' : 'なし'}`,
      en: `Target: ${findingEn.title}\nExposure: ${exposureEn[input.exposure]}\nAuthentication: ${authEn[input.auth]}\nEdge: ${edgeEn[input.edge]}\nBackend: ${backendEn[input.backend]}\nIsolation: ${isolationEn[input.isolation]}\nFetches external URLs: ${input.fetchesUrls ? 'yes' : 'no'}`,
    },
    choices,
    correctId: finding.status,
    explanation: {
      ja: `${finding.reason}\n追加で確認すること: ${finding.checks.join(' / ')}`,
      en: `${findingEn.reason}\nChecks to add: ${findingEn.checks.join(' / ')}`,
    },
    rootFix: {
      ja: '到達経路を前提に、認証・境界・分離のどこで断つかを決め、構成図に反映する。',
      en: 'Decide where to break the path (auth, edge, isolation) based on the diagram and record it.',
    },
    mitigation: {
      ja: 'WAF や監視は到達後の影響を減らすが、到達可能性そのものは構成で決まる。',
      en: 'A WAF or monitoring reduces impact after reachability, but reachability is set by the architecture.',
    },
    residualRisk: {
      ja: '図に無い経路（管理画面、バッチ、別サービス）が残っていないか確認する。',
      en: 'Check for paths not on the diagram: admin screens, batch jobs and other services.',
    },
    lessonSlug: finding.lessonSlug,
    references: ['https://owasp.org/www-project-top-ten/'],
  };
};

const KIND_LABEL: Record<DefenseKind, Bilingual> = {
  root: { ja: '根本対策（原因を断つ）', en: 'Root fix (removes the cause)' },
  mitigation: { ja: '緩和（影響を減らす）', en: 'Mitigation (reduces impact)' },
  partial: { ja: '部分的（条件付きで効く）', en: 'Partial (works under conditions)' },
  none: { ja: '効果なし（この弱点には効かない）', en: 'No effect (does not address this weakness)' },
};

const defenses: Generator = (rng) => {
  const topic = pick(rng, RISK_TOPICS);
  const defense = pick(rng, DEFENSES);
  const effect = effectOf(topic.id, defense.id, 'ja');
  const effectEn = effectOf(topic.id, defense.id, 'en');
  const defenseEn = DEFENSE_EN[defense.id];

  const choices: GeneratedChoice[] = (['root', 'mitigation', 'partial', 'none'] as const).map((kind) => ({
    id: kind,
    text: KIND_LABEL[kind],
  }));

  return {
    id: `defenses:${topic.id}:${defense.id}`,
    category: 'defenses',
    generator: 'defense-effect',
    difficulty: 'basic',
    scenario: {
      ja: 'ある弱点に対して、次の対策を入れた。この対策はどの種類の効果を持つか。',
      en: 'A control is added for a weakness. What kind of effect does it have?',
    },
    condition: {
      ja: `弱点: ${topic.title}\n対策: ${defense.label}\n対策の説明: ${defense.summary}`,
      en: `Weakness: ${topic.titleEn ?? topic.title}\nControl: ${defenseEn.label}\nWhat it does: ${defenseEn.summary}`,
    },
    choices,
    correctId: effect.kind,
    explanation: {
      ja: effect.note,
      en: effectEn.note,
    },
    rootFix: {
      ja: '根本対策は、原因そのものを消す変更（入力の扱い、権限、構成など）。',
      en: 'A root fix removes the cause itself: how input is handled, privileges, architecture.',
    },
    mitigation: {
      ja: `${defenseEn.label} の限界: ${defenseEn.limits}`,
      en: `Limits of ${defenseEn.label}: ${defenseEn.limits}`,
    },
    residualRisk: {
      ja: '緩和だけを入れた場合、原因は残る。残存リスクを記録し、根本対策の計画を持つ。',
      en: 'With mitigation only, the cause remains. Record the residual risk and plan the root fix.',
    },
    lessonSlug: topic.lessonSlug,
    references: ['https://owasp.org/www-project-top-ten/'],
  };
};

const GENERATORS: Record<QuizCategory, Generator> = { xss, sql, authz, tls, design, defenses };

/* ------------------------------------------------------------------ *
 * セッション
 * ------------------------------------------------------------------ */

export const DEFAULT_FILTERS: QuizFilters = {
  categories: [...QUIZ_CATEGORIES],
  difficulty: 'all',
};

function categoryAllowed(category: QuizCategory, filters: QuizFilters): boolean {
  if (!filters.categories.includes(category)) return false;
  if (filters.difficulty === 'all') return true;
  return CATEGORY_META[category].difficulty === filters.difficulty;
}

export function generateSession(
  seedInput: string | number,
  filters: QuizFilters = DEFAULT_FILTERS,
  count = 10,
  focus: QuizCategory[] = [],
): QuizSession {
  const seed = typeof seedInput === 'number' ? seedInput >>> 0 : parseSeed(String(seedInput));
  const rng = createRng(seed);
  const allowed = QUIZ_CATEGORIES.filter((category) => categoryAllowed(category, filters));
  const pool = allowed.length > 0 ? allowed : [...QUIZ_CATEGORIES];
  const focusPool = focus.filter((category) => pool.includes(category));
  const questions: GeneratedQuestion[] = [];
  const seen = new Set<string>();

  let guard = 0;
  while (questions.length < count && guard < count * 60) {
    guard += 1;
    // 苦手分野を指定したときは 3/4 をその分野から出し、残りで周辺も確認する。
    const category =
      focusPool.length > 0 && rng() < 0.75 ? pick(rng, focusPool) : pick(rng, pool);
    const question = GENERATORS[category](rng);
    if (seen.has(question.id)) continue;
    seen.add(question.id);
    questions.push(question);
  }

  return {
    seed: formatSeed(seed),
    version: QUIZ_GEN_VERSION,
    filters: { ...filters, categories: [...filters.categories] },
    focus: [...focusPool],
    questions,
  };
}

export function generateQuestion(category: QuizCategory, seed: string | number): GeneratedQuestion {
  return GENERATORS[category](createRng(parseSeed(String(seed))));
}

export interface QuizGrade {
  total: number;
  correct: number;
  byCategory: Record<string, { total: number; correct: number }>;
}

export function gradeSession(
  questions: GeneratedQuestion[],
  answers: Record<string, string | null>,
): QuizGrade {
  const byCategory: QuizGrade['byCategory'] = {};
  let correct = 0;
  for (const question of questions) {
    const stat = (byCategory[question.category] ??= { total: 0, correct: 0 });
    stat.total += 1;
    if (answers[question.id] === question.correctId) {
      correct += 1;
      stat.correct += 1;
    }
  }
  return { total: questions.length, correct, byCategory };
}

/** 苦手分野（正答率 70% 未満）を履歴から求める。 */
export function weakCategories(
  history: { byCategory: Record<string, { total: number; correct: number }> }[],
): QuizCategory[] {
  const totals: Record<string, { total: number; correct: number }> = {};
  for (const entry of history.slice(0, 10)) {
    for (const [category, stat] of Object.entries(entry.byCategory)) {
      const bucket = (totals[category] ??= { total: 0, correct: 0 });
      bucket.total += stat.total;
      bucket.correct += stat.correct;
    }
  }
  return QUIZ_CATEGORIES.filter((category) => {
    const stat = totals[category];
    return stat && stat.total >= 2 && stat.correct / stat.total < 0.7;
  });
}

export function shareQuery(session: QuizSession): string {
  const params = new URLSearchParams();
  params.set('seed', session.seed);
  params.set('v', session.version);
  params.set('cat', session.filters.categories.join(','));
  params.set('diff', session.filters.difficulty);
  if (session.focus.length > 0) params.set('focus', session.focus.join(','));
  return params.toString();
}

export function filtersFromQuery(search: URLSearchParams): { filters: QuizFilters; seed?: string; focus: QuizCategory[] } {
  const cat = search.get('cat');
  const categories = cat
    ? (cat.split(',').filter((item): item is QuizCategory => QUIZ_CATEGORIES.includes(item as QuizCategory)))
    : [];
  const diff = search.get('diff');
  const difficulty = diff === 'basic' || diff === 'standard' || diff === 'advanced' ? diff : 'all';
  const focusParam = search.get('focus');
  const focus = focusParam
    ? focusParam.split(',').filter((item): item is QuizCategory => QUIZ_CATEGORIES.includes(item as QuizCategory))
    : [];
  return {
    filters: {
      categories: categories.length > 0 ? categories : [...QUIZ_CATEGORIES],
      difficulty,
    },
    focus,
    seed: search.get('seed') ?? undefined,
  };
}

export function categoryLabel(category: QuizCategory, lang: Lang): string {
  return lang === 'en' ? CATEGORY_META[category].labelEn : CATEGORY_META[category].label;
}

export function kindLabel(kind: DefenseKind, lang: Lang): string {
  return KIND_LABEL[kind][lang];
}

export type { DefenseId, RiskTopicId };
