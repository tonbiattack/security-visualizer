import type { Reference } from '../types';
import type { LocalText, ZoneId } from './scenarios';

/** 架空のシステム構成。実在の組織・システムは含まない。 */
export type ArchitectureId = 'web-api' | 'cloud' | 'ai';

export type LayerControlKind = 'root' | 'mitigation';

export interface LayerVulnerability {
  id: string;
  label: LocalText;
  /** 根本原因に向き合う LayerControl の id（各層の controls に存在すること）。 */
  fixes: string[];
  /** 入力ミスか、前提・確認不足か。 */
  kind: 'misconfiguration' | 'gap';
  detail: LocalText;
}

export interface LayerControl {
  id: string;
  label: LocalText;
  kind: LayerControlKind;
  detail: LocalText;
}

export interface LayerReference extends Reference {
  /** 参照した版・日付 */
  version: string;
  /** この資料が前提とする範囲 */
  scope: LocalText;
  /** 資料だけでは扱えない残余 */
  limit: LocalText;
}

export interface ArchitectureLayer {
  id: string;
  zone: ZoneId;
  name: LocalText;
  responsibility: LocalText;
  /** 信頼境界のどこに位置するか */
  boundary: LocalText;
  /** この層から次へ渡す通信・データ */
  flow: LocalText;
  /** この層の前提と、内側の層だけに頼らない理由 */
  notEnough: LocalText;
  vulnerabilities: LayerVulnerability[];
  controls: LayerControl[];
  lessons: string[];
  references: LayerReference[];
  checkedOn: string;
}

export interface ArchitectureEdge {
  id: string;
  from: string;
  to: string;
  boundary: LocalText;
  data: LocalText;
}

export interface Architecture {
  id: ArchitectureId;
  title: LocalText;
  summary: LocalText;
  /** この構成で学ぶ判断の狙い */
  goal: LocalText;
  lessons: string[];
  layers: ArchitectureLayer[];
  edges: ArchitectureEdge[];
  /** 全体を横断する前提と限界 */
  limits: LocalText;
  checkedOn: string;
}

export const ARCHITECTURE_ORDER: ArchitectureId[] = ['web-api', 'cloud', 'ai'];

export const ARCHITECTURE_LABELS: Record<ArchitectureId, LocalText> = {
  'web-api': { ja: 'Web / API', en: 'Web / API' },
  cloud: { ja: 'クラウド', en: 'Cloud' },
  ai: { ja: 'AI', en: 'AI' },
};

export const LAYER_CHECKED_ON = '2026-12-17';

const OWASP_SQL: LayerReference = {
  title: 'OWASP: SQL Injection Prevention Cheat Sheet',
  titleEn: 'OWASP: SQL Injection Prevention Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
  source: 'OWASP',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: 'SQL 文やクエリの組み立て方', en: 'How SQL statements and queries are constructed' },
  limit: { ja: 'アプリ全体の安全性や、WAF だけでの防御は保証しない。', en: 'Does not guarantee the safety of an application or defence by a WAF alone.' },
};

const OWASP_CSP: LayerReference = {
  title: 'OWASP: Content Security Policy Cheat Sheet',
  titleEn: 'OWASP: Content Security Policy Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html',
  source: 'OWASP',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: 'ブラウザ側の出力制御の補助', en: 'Defence in depth for output handling in the browser' },
  limit: { ja: '入力の解釈やサーバー側の認可は代替しない。', en: 'Does not replace input handling or server-side authorization.' },
};

const OWASP_INPUT: LayerReference = {
  title: 'OWASP: Input Validation Cheat Sheet',
  titleEn: 'OWASP: Input Validation Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html',
  source: 'OWASP',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: '境界で受ける入力の型・範囲・許可リスト', en: 'Type, range and allowlist checks at the boundary' },
  limit: { ja: '入力検証だけで認可や出力エスケープを代替しない。', en: 'Input validation alone does not replace authorization or output encoding.' },
};

const OWASP_AUTHZ: LayerReference = {
  title: 'OWASP: Authorization Cheat Sheet',
  titleEn: 'OWASP: Authorization Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html',
  source: 'OWASP',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: '操作対象の単位で行う認可確認', en: 'Object-level authorization checks' },
  limit: { ja: '認証方式の選定やセッション管理そのものは別途確認が要る。', en: 'Does not cover choosing authentication methods or session management itself.' },
};

const OWASP_SECRETS: LayerReference = {
  title: 'OWASP: Secrets Management Cheat Sheet',
  titleEn: 'OWASP: Secrets Management Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html',
  source: 'OWASP',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: '秘密情報の保管・配布・ローテーション', en: 'Storage, distribution and rotation of secrets' },
  limit: { ja: '権限設計やログ管理の全体は別の資料で確認する。', en: 'Confirm overall authorization and logging separately.' },
};

const OWASP_LOGGING: LayerReference = {
  title: 'OWASP: Logging Cheat Sheet',
  titleEn: 'OWASP: Logging Cheat Sheet',
  url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html',
  source: 'OWASP',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: 'セキュリティ上重要なイベントの記録', en: 'Recording security-relevant events' },
  limit: { ja: '記録するだけでは侵入や誤操作を防がない。', en: 'Logging alone does not prevent intrusion or mistakes.' },
};

const ASVS: LayerReference = {
  title: 'OWASP Application Security Verification Standard (ASVS) 5.0.0',
  titleEn: 'OWASP Application Security Verification Standard (ASVS) 5.0.0',
  url: 'https://owasp.org/www-project-application-security-verification-standard/',
  source: 'OWASP',
  version: '5.0.0（2025-05-30 公開、2026-12-17 確認）',
  scope: { ja: 'アプリケーションの検証要件の整理', en: 'Requirements for verifying an application' },
  limit: { ja: '達成を示すもので、この教材の構成図が実際に検証されたわけではない。', en: 'A verification standard; it does not mean this learning architecture was assessed.' },
};

const NIST_ZT: LayerReference = {
  title: 'NIST SP 800-207 Zero Trust Architecture',
  titleEn: 'NIST SP 800-207 Zero Trust Architecture',
  url: 'https://csrc.nist.gov/pubs/sp/800/207/final',
  source: 'NIST',
  version: '2020-08（2026-12-17 確認）',
  scope: { ja: '内部網を含めて毎回検証する考え方', en: 'Verifying every request, including traffic inside the network' },
  limit: { ja: '製品選定や具体的な構成を規定したものではない。', en: 'Does not prescribe a product or a concrete architecture.' },
};

const CISA_ZTMM: LayerReference = {
  title: 'CISA Zero Trust Maturity Model',
  titleEn: 'CISA Zero Trust Maturity Model',
  url: 'https://www.cisa.gov/zero-trust-maturity-model',
  source: 'その他',
  version: 'Version 2.0（2026-12-17 確認）',
  scope: { ja: '段階的な成熟度の観点', en: 'Stages of maturity across zero-trust pillars' },
  limit: { ja: '特定の実装や製品の評価ではない。', en: 'Not an evaluation of a specific implementation or product.' },
};

const NIST_SSDF: LayerReference = {
  title: 'NIST SP 800-218 Secure Software Development Framework 1.1',
  titleEn: 'NIST SP 800-218 Secure Software Development Framework 1.1',
  url: 'https://csrc.nist.gov/pubs/sp/800/218/final',
  source: 'NIST',
  version: '1.1（2022-02、2026-12-17 確認）',
  scope: { ja: '開発・調達での脆弱性抑制', en: 'Reducing vulnerabilities in development and acquisition' },
  limit: { ja: '運用時の設定や権限管理を網羅するものではない。', en: 'Does not cover runtime configuration or authorization in full.' },
};

const AWS_IAM: LayerReference = {
  title: 'AWS IAM User Guide: Policy evaluation logic',
  titleEn: 'AWS IAM User Guide: Policy evaluation logic',
  url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html',
  source: 'その他',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: 'AWS における許可と拒否の評価順序', en: 'Evaluation order of allow and deny rules in AWS' },
  limit: { ja: '最小権限の設計そのものは業務ごとに決める必要がある。', en: 'Least-privilege design must still be decided per workload.' },
};

const AWS_ELB: LayerReference = {
  title: 'AWS Application Load Balancer: Listeners',
  titleEn: 'AWS Application Load Balancer: Listeners',
  url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html',
  source: 'その他',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: '入口での TLS 終端と振り分け', en: 'TLS termination and routing at the entry point' },
  limit: { ja: '背後のアプリの認可・入力処理は代替しない。', en: 'Does not replace authorization or input handling in the application behind it.' },
};

const AWS_VPC: LayerReference = {
  title: 'Amazon VPC User Guide: What is Amazon VPC?',
  titleEn: 'Amazon VPC User Guide: What is Amazon VPC?',
  url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
  source: 'その他',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: '仮想ネットワークの分離の考え方', en: 'Isolating networks with virtual private clouds' },
  limit: { ja: '分離しただけで内部の認可や権限が正しいとは限らない。', en: 'Separation alone does not make internal authorization and permissions correct.' },
};

const K8S_PSA: LayerReference = {
  title: 'Kubernetes: Pod Security Standards',
  titleEn: 'Kubernetes: Pod Security Standards',
  url: 'https://kubernetes.io/docs/concepts/security/pod-security-standards/',
  source: 'その他',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: 'Pod の権限と実行条件の制限', en: 'Restricting Pod privileges and execution settings' },
  limit: { ja: 'クラウド側の IAM やネットワーク分離は別途確認する。', en: 'Cloud IAM and network separation must be checked separately.' },
};

const MCP_SECURITY: LayerReference = {
  title: 'Model Context Protocol: Security Best Practices',
  titleEn: 'Model Context Protocol: Security Best Practices',
  url: 'https://modelcontextprotocol.io/docs/2025-11-25/tutorials/security/security_best_practices',
  source: 'その他',
  version: '2025-11-25 版（2026-12-17 確認）',
  scope: { ja: 'MCP 実装の混乱した代理人・トークン・同意の扱い', en: 'Confused deputy, token handling and consent in MCP implementations' },
  limit: { ja: 'アプリ固有の業務権限やデータ区分は別に設計する。', en: 'Application-specific duties and data classification still need their own design.' },
};

const LLM01: LayerReference = {
  title: 'OWASP GenAI: LLM01 Prompt Injection 2025',
  titleEn: 'OWASP GenAI: LLM01 Prompt Injection 2025',
  url: 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/',
  source: 'OWASP',
  version: '2025 版（2026-12-17 確認）',
  scope: { ja: '入力に混ざる指示の影響', en: 'Influence of instructions embedded in input' },
  limit: { ja: '特定の防御製品や完全な防止を保証するものではない。', en: 'Does not guarantee a specific control or complete prevention.' },
};

const LLM06: LayerReference = {
  title: 'OWASP GenAI: LLM06 Excessive Agency 2025',
  titleEn: 'OWASP GenAI: LLM06 Excessive Agency 2025',
  url: 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/',
  source: 'OWASP',
  version: '2025 版（2026-12-17 確認）',
  scope: { ja: 'ツール・権限・自律性が広すぎる場合の影響', en: 'Impact when tools, permissions or autonomy are too broad' },
  limit: { ja: '人間の承認や権限設計をどう組み合わせるかは実装ごとに決める。', en: 'How to combine human approval and permissions is implementation-specific.' },
};

const LLM08: LayerReference = {
  title: 'OWASP GenAI: LLM08 Vector and Embedding Weaknesses 2025',
  titleEn: 'OWASP GenAI: LLM08 Vector and Embedding Weaknesses 2025',
  url: 'https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/',
  source: 'OWASP',
  version: '2025 版（2026-12-17 確認）',
  scope: { ja: 'RAG の参照データとベクトル検索の弱点', en: 'Weaknesses in retrieval data and vector search' },
  limit: { ja: '検索結果の権限確認やデータ区分はアプリ側で設計する。', en: 'Authorization of retrieved data and classification must be designed in the application.' },
};

const MDN_TLS: LayerReference = {
  title: 'MDN: Transport Layer Security',
  titleEn: 'MDN: Transport Layer Security',
  url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Transport_Layer_Security',
  source: 'MDN',
  version: '2026-12-17 確認（版の明示なし）',
  scope: { ja: '通信経路の暗号化と証明書の確認', en: 'Encrypting traffic and checking certificates' },
  limit: { ja: 'TLS だけでアプリの認可や入力の安全は確保できない。', en: 'TLS alone does not make application authorization or input safe.' },
};

function refs(...items: LayerReference[]): LayerReference[] {
  return items;
}

export const ARCHITECTURES: Architecture[] = [
  {
    id: 'web-api',
    title: { ja: 'Web / API の多層構成', en: 'Layered web and API system' },
    summary: {
      ja: '利用者のブラウザから CDN・WAF・API Gateway を通ってアプリ、キャッシュ、DB に届くまでを、層ごとに追いかける架空の EC API です。',
      en: 'A fictional shop API that follows a request from the shopper’s browser through CDN, WAF and API Gateway to the app, cache and database.',
    },
    goal: {
      ja: '入口の防御（CDN・WAF）と内側の認可・入力処理を分けて考え、内側の層の検証を飛ばさないことを確かめます。',
      en: 'Separate edge defence from inner authorization and input handling, and verify that inner layers are not skipped.',
    },
    lessons: ['defense-in-depth', 'reverse-proxy-tls', 'sql-injection', 'session-idor', 'api-rate-limiting'],
    checkedOn: LAYER_CHECKED_ON,
    limits: {
      ja: '架空の EC API の学習用モデルです。実際の CDN・WAF・API Gateway の設定や製品の評価ではなく、攻撃手順も扱いません。',
      en: 'A learning model of a fictional shop API. It is not an assessment of real CDN, WAF or API Gateway settings or products, and contains no attack steps.',
    },
    layers: [
      {
        id: 'web-browser',
        zone: 'internet',
        name: { ja: 'ブラウザ', en: 'Browser' },
        responsibility: { ja: '画面の表示と入力の送信を担当し、利用者の操作を起こす。', en: 'Renders screens and sends input; it is where the user acts.' },
        boundary: { ja: '利用者の端末で、サーバー側の想定外の入力を作れる。', en: 'Lives on the user’s device and can produce input the server did not expect.' },
        flow: { ja: 'HTTPS で API にリクエストを送り、返ってきた JSON や HTML を表示する。', en: 'Sends HTTPS requests to the API and renders returned JSON or HTML.' },
        notEnough: { ja: 'ブラウザ側の CSP や表示エスケープは補助で、サーバー側の認可・入力検証は代替しない。', en: 'Browser CSP and output escaping help, but do not replace server-side authorization or validation.' },
        lessons: ['xss', 'csp-clickjacking', 'same-origin-cors'],
        references: refs(OWASP_CSP, OWASP_INPUT),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'browser-xss', fixes: ['browser-encode'], kind: 'gap', label: { ja: '表示時に HTML として解釈される', en: 'Output is interpreted as HTML' }, detail: { ja: '入力や API 応答をエスケープせずに画面へ入れると、利用者のブラウザで意図しないコードが動く。', en: 'Putting input or API responses into the page without escaping can run unintended code in the user’s browser.' } },
          { id: 'browser-origin', fixes: ['browser-cors'], kind: 'misconfiguration', label: { ja: 'CORS の許可範囲が広い', en: 'CORS allows too many origins' }, detail: { ja: '別オリジンのスクリプトが API を読める設定だと、ブラウザ側の境界が緩む。', en: 'If other origins can read the API, the browser-side boundary is loosened.' } },
        ],
        controls: [
          { id: 'browser-encode', kind: 'root', label: { ja: '出力をコンテキストに応じてエスケープする', en: 'Escape output for its context' }, detail: { ja: 'HTML・属性・URL など、使う場所に合わせてエスケープする。', en: 'Escape for HTML, attributes, URLs and other contexts where the value is placed.' } },
          { id: 'browser-cors', kind: 'root', label: { ja: 'CORS を許可するオリジンとメソッドを明示する', en: 'Explicitly allow origins and methods in CORS' }, detail: { ja: '許可する画面と API の組み合わせだけを列挙し、ワイルドカードで開けない。', en: 'List only the screens and APIs that should be allowed; do not open it with a wildcard.' } },
          { id: 'browser-csp', kind: 'mitigation', label: { ja: 'CSP で出力の実行範囲を狭める', en: 'Use CSP to narrow what can execute' }, detail: { ja: '原因をなくすわけではないが、影響を減らす緩和策になる。', en: 'A mitigation that limits impact rather than removing the cause.' } },
        ],
      },
      {
        id: 'cdn',
        zone: 'edge',
        name: { ja: 'CDN', en: 'CDN' },
        responsibility: { ja: '静的ファイルの配信とキャッシュで、通信を速く・安定させる。', en: 'Delivers static files and caches content to make traffic fast and stable.' },
        boundary: { ja: '利用者に近い入口の層で、キャッシュに入る内容を扱う。', en: 'An edge layer close to the user that handles what enters the cache.' },
        flow: { ja: 'HTTPS で受け取り、キャッシュ済みか判定して内側へ転送する。', en: 'Receives HTTPS requests, checks the cache and forwards misses inward.' },
        notEnough: { ja: 'CDN を置いても、アプリの応答が利用者ごとに正しく分けられるとは限らない。', en: 'A CDN does not itself make per-user application responses correct.' },
        lessons: ['same-origin-cors', 'reverse-proxy-tls'],
        references: refs(MDN_TLS, AWS_ELB),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'cdn-cache', fixes: ['cdn-key'], kind: 'misconfiguration', label: { ja: '個人向け応答をキャッシュする', en: 'Caching a personal response' }, detail: { ja: '認証済みの応答を識別子なしに共有キャッシュへ置くと、別の利用者へ見せる可能性がある。', en: 'Placing an authenticated response in a shared cache without the right key can show it to another user.' } },
        ],
        controls: [
          { id: 'cdn-key', kind: 'root', label: { ja: 'キャッシュ鍵と対象を明確にする', en: 'Define the cache key and which responses may be cached' }, detail: { ja: '利用者ごとの応答はキャッシュしない、または鍵を分ける。', en: 'Do not cache per-user responses, or separate the keys.' } },
          { id: 'cdn-purge', kind: 'mitigation', label: { ja: 'キャッシュした応答を定期的に削除する', en: 'Periodically purge cached responses' }, detail: { ja: '誤って共有された応答の露出時間は短くできるが、鍵の作りが誤ったままでは再び起きる。', en: 'Shortens exposure of a wrongly shared response, but the same mistake recurs while the key design is wrong.' } },
        ],
      },
      {
        id: 'waf',
        zone: 'edge',
        name: { ja: 'WAF', en: 'WAF' },
        responsibility: { ja: '既知の攻撃パターンを検知して遮断し、ログを残す。', en: 'Detects and blocks known attack patterns and records logs.' },
        boundary: { ja: 'インターネットから内側への入口で、通信を検査する。', en: 'At the boundary from the internet into the system, inspecting requests.' },
        flow: { ja: 'HTTP リクエストを検査し、通すか遮断するかを決める。', en: 'Inspects HTTP requests and decides whether to pass or block them.' },
        notEnough: { ja: 'WAF は既知のパターンの検知・低減で、SQL 文の組み立てや認可の誤りは内側に残る。', en: 'A WAF detects and mitigates known patterns; SQL construction and authorization mistakes remain inside.' },
        lessons: ['sql-injection', 'xss', 'logging-monitoring'],
        references: refs(OWASP_SQL, OWASP_LOGGING),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'waf-bypass', fixes: ['waf-rules'], kind: 'gap', label: { ja: 'WAF のルールが古く、既知の攻撃を見逃す', en: 'Outdated WAF rules miss known attacks' }, detail: { ja: '更新されないルールは既知の入力を見逃し、内側の処理へ届く。', en: 'Rules that are not updated miss known input and let it reach inner handling.' } },
        ],
        controls: [
          { id: 'waf-rules', kind: 'root', label: { ja: 'WAF のルールと定義を最新に保ち、検証する', en: 'Keep WAF rules and definitions current and test them' }, detail: { ja: '定期的に更新し、想定する攻撃を検知できるか試す。原因の除去はアプリ側で行う。', en: 'Update regularly and test whether expected attacks are detected. Removing the cause belongs in the application.' } },
          { id: 'waf-detect', kind: 'mitigation', label: { ja: '検知ルールとログを整える', en: 'Tune detection rules and logging' }, detail: { ja: '攻撃の試みを早く気づき、調査の手がかりにする。原因の除去はアプリ側で行う。', en: 'Notice attempts early and leave investigation clues. Removing the cause belongs in the application.' } },
        ],
      },
      {
        id: 'api-gateway',
        zone: 'service',
        name: { ja: 'API Gateway', en: 'API Gateway' },
        responsibility: { ja: '認証の入口、ルーティング、レート制限をまとめて担う。', en: 'Handles the authentication entry, routing and rate limiting together.' },
        boundary: { ja: '出口の入口側の操作をまとめる層で、背後のサービスごとに権限を分けられる。', en: 'A shared entry for routing; permissions can be separated per backend service.' },
        flow: { ja: 'トークンを確認して振り分け、呼び出し回数を制限する。', en: 'Checks tokens, routes requests and limits how often callers may call.' },
        notEnough: { ja: 'Gateway で認証しても、背後のアプリが操作対象ごとの認可を省いてよいわけではない。', en: 'Authenticating at the gateway does not let the app behind it skip object-level authorization.' },
        lessons: ['api-rate-limiting', 'oauth-pkce', 'jwt', 'session-idor'],
        references: refs(OWASP_AUTHZ, ASVS),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'gateway-authz', fixes: ['gateway-object-authz'], kind: 'gap', label: { ja: '認証だけあって認可がない', en: 'Authentication without authorization' }, detail: { ja: '誰であるかは分かっても、その操作対象を持っているかを確認しないと別の利用者のデータへ届く。', en: 'Knowing who the caller is does not check whether they own the requested object.' } },
          { id: 'gateway-limit', fixes: ['gateway-rate'], kind: 'misconfiguration', label: { ja: 'レート制限がない・広すぎる', en: 'Rate limiting missing or too broad' }, detail: { ja: '短時間の大量試行で認証や検索を妨害できる。', en: 'A burst of attempts can disrupt authentication or search.' } },
        ],
        controls: [
          { id: 'gateway-object-authz', kind: 'root', label: { ja: '操作対象ごとに認可する', en: 'Authorize each object' }, detail: { ja: 'Gateway とアプリの両方で、利用者と操作の関係を確認する。', en: 'Check the relationship between caller and action at both the gateway and the app.' } },
          { id: 'gateway-rate', kind: 'root', label: { ja: '利用者・経路ごとにレート制限する', en: 'Rate limit per user and route' }, detail: { ja: '試行と通常利用を分け、上限を設ける。', en: 'Separate attempts from normal use and set limits.' } },
        ],
      },
      {
        id: 'app',
        zone: 'service',
        name: { ja: 'アプリケーション', en: 'Application' },
        responsibility: { ja: '入力を受け取り、業務ルールと認可を判断して結果を返す。', en: 'Receives input, applies business rules and authorization, and returns results.' },
        boundary: { ja: '業務データを扱う層で、利用者とデータの境界を判断する。', en: 'Handles business data and judges the boundary between users and data.' },
        flow: { ja: '検証した値でクエリを組み立て、キャッシュや DB へ問い合わせる。', en: 'Builds queries from validated values and calls the cache or database.' },
        notEnough: { ja: 'WAF や Gateway を通っていても、アプリの認可と入力の扱いは独立して確認する。', en: 'Even behind a WAF and gateway, authorization and input handling in the app must be checked independently.' },
        lessons: ['sql-injection', 'ssrf', 'session-idor', 'error-information-leak', 'secrets-management', 'command-injection'],
        references: refs(OWASP_SQL, OWASP_INPUT, OWASP_SECRETS),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'app-sqli', fixes: ['app-placeholder'], kind: 'gap', label: { ja: '値を SQL に連結している', en: 'Concatenating values into SQL' }, detail: { ja: 'WHERE 条件が変わり、他の行や全体を読める可能性がある。', en: 'The WHERE clause can change and expose other rows or whole tables.' } },
          { id: 'app-idor', fixes: ['app-authz'], kind: 'gap', label: { ja: 'ID だけでデータを返す', en: 'Returning data by ID alone' }, detail: { ja: 'ログイン済みでも、他人の注文や会員情報を ID を変えるだけで取得できる。', en: 'Being logged in does not stop a user from changing an ID to fetch someone else’s order or account.' } },
          { id: 'app-ssrf', fixes: ['app-allow'], kind: 'gap', label: { ja: '外部 URL をそのまま取得する', en: 'Fetching arbitrary outbound URLs' }, detail: { ja: '利用者が指定した URL をサーバーから取得すると、内部の宛先へ届くことがある。', en: 'Fetching a user-supplied URL from the server can reach internal destinations.' } },
          { id: 'app-secret', fixes: ['app-secret-managed'], kind: 'misconfiguration', label: { ja: '秘密情報をコードに置く', en: 'Secrets in source code' }, detail: { ja: 'リポジトリやログに出ると、認証情報の差し替えが必要になる。', en: 'If leaked into repositories or logs, credentials must be rotated.' } },
        ],
        controls: [
          { id: 'app-placeholder', kind: 'root', label: { ja: 'プレースホルダで SQL に値を渡す', en: 'Pass values through SQL placeholders' }, detail: { ja: '値と SQL 文を分けて組み立てる。', en: 'Keep SQL text separate from values.' } },
          { id: 'app-authz', kind: 'root', label: { ja: '操作対象の権限を毎回確認する', en: 'Check object authorization on every request' }, detail: { ja: '認証の有無ではなく、その利用者がその操作対象を持つかを確かめる。', en: 'Confirm the caller owns or may access the requested object, not just that they are signed in.' } },
          { id: 'app-secret-managed', kind: 'root', label: { ja: '秘密情報を管理された保管先とローテーションで扱う', en: 'Use managed secret storage and rotation' }, detail: { ja: 'コードやリポジトリに置かず、実行環境から読み込み、漏えい時に差し替えられるようにする。', en: 'Keep secrets out of code and repositories, load them from the runtime environment, and make them rotatable after exposure.' } },
          { id: 'app-allow', kind: 'root', label: { ja: '取得先を許可リストで限定する', en: 'Restrict outbound destinations to an allowlist' }, detail: { ja: 'URL の解析だけでなく、接続先の IP やプロトコルも確かめる。', en: 'Check the resolved destination and protocol, not just how the URL is written.' } },
        ],
      },
      {
        id: 'cache',
        zone: 'store',
        name: { ja: 'キャッシュ', en: 'Cache' },
        responsibility: { ja: '頻繁に読むデータを一時的に保持し、DB の負荷を減らす。', en: 'Holds frequently read data temporarily and reduces database load.' },
        boundary: { ja: '業務サービスから DB の間に位置するデータ層。', en: 'A data layer between the services and the database.' },
        flow: { ja: 'アプリからキーで読み書きし、必要に応じて DB へ問い合わせる。', en: 'The app reads and writes by key; misses fall through to the database.' },
        notEnough: { ja: 'キャッシュを持つと、権限確認の前に値を返してしまう経路が生まれやすい。', en: 'A cache easily creates a path that returns a value before authorization is checked.' },
        lessons: ['session-idor', 'secrets-management', 'logging-monitoring'],
        references: refs(OWASP_AUTHZ, OWASP_LOGGING),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'cache-shared', fixes: ['cache-key'], kind: 'gap', label: { ja: '利用者をまたいで同じキーを使う', en: 'Using the same key across users' }, detail: { ja: '会員情報を会員 ID なしのキーで持つと、別の画面から別の利用者の値を読むことがある。', en: 'Storing account data under a key without the account can let another screen read someone else’s value.' } },
        ],
        controls: [
          { id: 'cache-key', kind: 'root', label: { ja: 'キーに利用者と権限の区分を含める', en: 'Include caller and scope in the key' }, detail: { ja: '同じ値を共有してよい範囲だけを共有する。', en: 'Share only what may be shared across callers.' } },
        ],
      },
      {
        id: 'database',
        zone: 'store',
        name: { ja: 'データベース', en: 'Database' },
        responsibility: { ja: '注文・会員・商品のデータを保存し、整合性を守る。', en: 'Stores order, account and product data and keeps it consistent.' },
        boundary: { ja: '最も内側のデータ層。到達許可と権限の両方で守る。', en: 'The innermost data layer, protected by both reachability and privileges.' },
        flow: { ja: 'アプリの接続からクエリと書き込みを受け付ける。', en: 'Accepts queries and writes from the application connection.' },
        notEnough: { ja: '内部網にあっても、共有権限や弱い認証情報で到達されると読まれる。', en: 'Being inside the network does not protect it if shared credentials or weak privileges allow reading.' },
        lessons: ['sql-injection', 'secrets-management', 'logging-monitoring'],
        references: refs(OWASP_SQL, AWS_IAM),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'db-shared', fixes: ['db-least'], kind: 'misconfiguration', label: { ja: 'アプリ全体が共有する強い権限', en: 'One shared powerful account for the whole app' }, detail: { ja: '1 つの不具合が、すべてのテーブルの読み書きにつながる。', en: 'One bug can become read and write access to every table.' } },
        ],
        controls: [
          { id: 'db-least', kind: 'root', label: { ja: '用途ごとに必要な権限だけ与える', en: 'Grant only what each workload needs' }, detail: { ja: '読み取り専用と書き込みを分け、テーブル単位で絞る。', en: 'Separate read-only from write access and narrow it per table.' } },
        ],
      },
    ],
    edges: [
      { id: 'web-cdn', from: 'web-browser', to: 'cdn', boundary: { ja: '利用者から入口へ', en: 'User to edge' }, data: { ja: 'HTTPS のリクエストと応答', en: 'HTTPS requests and responses' } },
      { id: 'cdn-waf', from: 'cdn', to: 'waf', boundary: { ja: '入口の層内', en: 'Within the edge layer' }, data: { ja: '検査対象の HTTP リクエスト', en: 'HTTP requests for inspection' } },
      { id: 'waf-gateway', from: 'waf', to: 'api-gateway', boundary: { ja: '入口から業務サービスへ', en: 'Edge to services' }, data: { ja: '認証ヘッダーとパス', en: 'Authentication headers and path' } },
      { id: 'gateway-app', from: 'api-gateway', to: 'app', boundary: { ja: '業務サービス内', en: 'Within services' }, data: { ja: '確認済みのトークンと要求', en: 'Checked token and request' } },
      { id: 'app-cache', from: 'app', to: 'cache', boundary: { ja: 'サービスからデータ層へ', en: 'Services to data' }, data: { ja: '会員・注文のキャッシュ', en: 'Cached account and order data' } },
      { id: 'app-db', from: 'app', to: 'database', boundary: { ja: 'サービスからデータ層へ', en: 'Services to data' }, data: { ja: '注文と会員のクエリ', en: 'Queries for orders and accounts' } },
    ],
  },
  {
    id: 'cloud',
    title: { ja: 'クラウドのマルチアカウント構成', en: 'Multi-account cloud system' },
    summary: {
      ja: '入口のロードバランサー、コンテナ、管理用の権限、VPC、データサービス、監視ログを、責任の境界ごとに分けた架空のクラウド構成です。',
      en: 'A fictional cloud setup that separates the entry load balancer, containers, administrative roles, VPC, data services and audit logs by responsibility.',
    },
    goal: {
      ja: 'ネットワーク分離だけに頼らず、クラウドの権限・ワークロード・データ層をそれぞれ確かめることを学びます。',
      en: 'Learn not to rely on network separation alone and to check cloud permissions, workloads and data layers separately.',
    },
    lessons: ['cloud-iam', 'container-kubernetes-security', 'zero-trust', 'logging-monitoring', 'dependency-risk'],
    checkedOn: LAYER_CHECKED_ON,
    limits: {
      ja: '架空のクラウド構成です。特定のクラウド事業者の設定を再現したものではなく、最小権限の実装形態を一つに決めるものでもありません。',
      en: 'A fictional cloud setup. It does not reproduce any provider’s configuration or prescribe a single way to implement least privilege.',
    },
    layers: [
      {
        id: 'cloud-user',
        zone: 'internet',
        name: { ja: '利用者と API クライアント', en: 'Users and API clients' },
        responsibility: { ja: '画面操作やバッチから API を呼び出す。', en: 'Call APIs from screens or batch jobs.' },
        boundary: { ja: '社外から届くリクエストの出発点。', en: 'The origin of requests that arrive from outside.' },
        flow: { ja: 'HTTPS で入口のロードバランサーに届く。', en: 'Reaches the entry load balancer over HTTPS.' },
        notEnough: { ja: '入口で認証しても、各 API の操作権限は要求ごとに確かめる。', en: 'Authentication at the edge is not a substitute for checking each API action per request.' },
        lessons: ['zero-trust', 'oauth-pkce', 'jwt'],
        references: refs(NIST_ZT, CISA_ZTMM),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'cloud-user-token', fixes: ['cloud-user-scope'], kind: 'gap', label: { ja: 'クライアントに広い権限のトークンを渡す', en: 'Issuing broad-scoped tokens to clients' }, detail: { ja: '1 つのクライアントが侵害されると、他の処理まで呼べる。', en: 'Compromising one client allows calling unrelated operations.' } },
        ],
        controls: [
          { id: 'cloud-user-scope', kind: 'root', label: { ja: 'クライアントと用途ごとに権限を絞る', en: 'Scope tokens per client and purpose' }, detail: { ja: '読む操作と管理操作を同じトークンでまとめない。', en: 'Do not combine read and admin operations in one token.' } },
        ],
      },
      {
        id: 'cloud-alb',
        zone: 'edge',
        name: { ja: '入口のロードバランサー', en: 'Entry load balancer' },
        responsibility: { ja: 'TLS を終端し、検査と振り分けを行う。', en: 'Terminates TLS, inspects and routes traffic.' },
        boundary: { ja: '社外とクラウドの境界。通信を復号できる位置にある。', en: 'The boundary between outside and cloud, where traffic can be decrypted.' },
        flow: { ja: '内側のコンテナへ HTTPS または HTTP を転送する。', en: 'Forwards HTTPS or HTTP to containers inside.' },
        notEnough: { ja: '入口で TLS を終端しても、内部の通信とアプリの認可が安全とは限らない。', en: 'Terminating TLS at the edge does not make internal traffic or application authorization safe.' },
        lessons: ['http-tls', 'reverse-proxy-tls', 'logging-monitoring'],
        references: refs(AWS_ELB, MDN_TLS),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'cloud-alb-plain', fixes: ['cloud-alb-tls'], kind: 'misconfiguration', label: { ja: '内側への転送を平文にする', en: 'Forwarding plaintext inside' }, detail: { ja: '内部網であっても、経路上で読まれる可能性を残す。', en: 'Leaves traffic readable on the path even inside the network.' } },
        ],
        controls: [
          { id: 'cloud-alb-tls', kind: 'root', label: { ja: '内側も TLS で通信する', en: 'Use TLS on internal hops too' }, detail: { ja: '入口だけでなく、サービス間の通信も暗号化する。', en: 'Encrypt service-to-service traffic, not only the client leg.' } },
        ],
      },
      {
        id: 'cloud-kubernetes',
        zone: 'service',
        name: { ja: 'コンテナ基盤', en: 'Container platform' },
        responsibility: { ja: 'アプリの Pod を動かし、サービス間の接続を管理する。', en: 'Runs application pods and manages connections between services.' },
        boundary: { ja: '1 つのクラスタ内でも、Pod や名前空間ごとに権限を分ける。', en: 'Even in one cluster, permissions differ by pod and namespace.' },
        flow: { ja: '設定と秘密情報を読み込み、内側のデータサービスへ接続する。', en: 'Loads configuration and secrets and connects to data services inside.' },
        notEnough: { ja: 'クラスタ内を信頼して、すべての Pod に同じ権限を与えると影響が広がる。', en: 'Trusting the whole cluster with one shared privilege broadens the impact of any compromised pod.' },
        lessons: ['container-kubernetes-security', 'agent-sandbox', 'secrets-management', 'zero-trust'],
        references: refs(K8S_PSA, NIST_ZT, AWS_IAM),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'k8s-root', fixes: ['k8s-psa'], kind: 'misconfiguration', label: { ja: '特権コンテナを許可する', en: 'Allowing privileged containers' }, detail: { ja: 'Pod が基盤の権限へ近づき、他のワークロードへ影響する。', en: 'A pod gains access close to host privileges and can affect other workloads.' } },
          { id: 'k8s-shared', fixes: ['k8s-workload-id'], kind: 'gap', label: { ja: '全 Pod が同じ強いサービス権限を持つ', en: 'All pods share a powerful service role' }, detail: { ja: '1 つの Pod の不具合が、データストア全体の権限になる。', en: 'A bug in one pod can become access to all data stores.' } },
        ],
        controls: [
          { id: 'k8s-psa', kind: 'root', label: { ja: 'Pod の権限を制限する', en: 'Restrict pod privileges' }, detail: { ja: '特権・ホスト権限・不要な機能を既定で許可しない。', en: 'Do not allow privileged, host-level or unneeded capabilities by default.' } },
          { id: 'k8s-workload-id', kind: 'root', label: { ja: 'ワークロードごとに IAM 権限を分ける', en: 'Separate IAM roles per workload' }, detail: { ja: 'サービスごとの役割と必要なリソースだけを許可する。', en: 'Give each service its own role and only the resources it needs.' } },
        ],
      },
      {
        id: 'cloud-iam',
        zone: 'service',
        name: { ja: 'IAM と管理アクセス', en: 'IAM and administrative access' },
        responsibility: { ja: '誰がどのリソースを読めるか・変更できるかを決める。', en: 'Decides who may read or change which resources.' },
        boundary: { ja: 'クラウド全体の横断的な境界。リソースの内側にあっても効く。', en: 'A cross-cutting boundary for the whole cloud that applies even inside resources.' },
        flow: { ja: 'API リクエストごとに、主体・操作・リソースを評価する。', en: 'Evaluates principal, action and resource for each API request.' },
        notEnough: { ja: 'VPC で分離しても、IAM の許可が広いとデータは読まれる。', en: 'VPC separation does not protect data if IAM permissions are broad.' },
        lessons: ['cloud-iam', 'mfa-passkeys', 'zero-trust', 'secrets-management'],
        references: refs(AWS_IAM, NIST_ZT, CISA_ZTMM),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'iam-star', fixes: ['iam-least'], kind: 'gap', label: { ja: 'ワイルドカードの許可を与える', en: 'Granting wildcard permissions' }, detail: { ja: '実行ロールに読み取り・削除まで許すと、侵害時に広い範囲が動く。', en: 'Allowing read and delete in a runtime role gives a compromised workload broad access.' } },
          { id: 'iam-static', fixes: ['iam-temporary'], kind: 'misconfiguration', label: { ja: '長期の固定キーを管理端末に置く', en: 'Long-lived static keys on admin hosts' }, detail: { ja: 'コピーや持ち出しができ、失効・ローテーションまで長く使える。', en: 'Keys can be copied and remain usable until revoked or rotated.' } },
        ],
        controls: [
          { id: 'iam-least', kind: 'root', label: { ja: '主体・操作・リソースで最小権限にする', en: 'Apply least privilege by principal, action and resource' }, detail: { ja: 'ワイルドカードを避け、条件で絞る。', en: 'Avoid wildcards and narrow with conditions.' } },
          { id: 'iam-temporary', kind: 'root', label: { ja: '一時的な権限を使う', en: 'Use temporary credentials' }, detail: { ja: '役割の引き受けと短期の認証情報を使い、固定キーを減らす。', en: 'Use role assumption and short-lived credentials to reduce static keys.' } },
        ],
      },
      {
        id: 'cloud-vpc',
        zone: 'service',
        name: { ja: 'VPC とネットワーク分離', en: 'VPC and network separation' },
        responsibility: { ja: 'サブネットと経路を分け、通信できる範囲を決める。', en: 'Separates subnets and routes to control what can reach what.' },
        boundary: { ja: 'ネットワークの境界。内部同士を暗黙に信頼しない。', en: 'A network boundary; do not implicitly trust traffic inside it.' },
        flow: { ja: 'コンテナからデータサービスへの接続を、許可した経路だけに限る。', en: 'Allows container-to-data-service connections only along permitted paths.' },
        notEnough: { ja: 'ネットワーク分離は到達を狭めるが、許可された経路での不正利用や権限過剰は残る。', en: 'Network separation narrows reachability but does not stop misuse over an allowed path or excessive permissions.' },
        lessons: ['zero-trust', 'container-kubernetes-security', 'cloud-iam'],
        references: refs(AWS_VPC, NIST_ZT),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'vpc-flat', fixes: ['vpc-segment'], kind: 'misconfiguration', label: { ja: 'すべての Pod が全データへ届く', en: 'Every pod can reach every data store' }, detail: { ja: '入口の 1 つの不具合から、DB へ直接届く経路ができる。', en: 'One bug at the edge creates a direct path to the database.' } },
        ],
        controls: [
          { id: 'vpc-segment', kind: 'root', label: { ja: '役割ごとにサブネットと経路を分ける', en: 'Separate subnets and routes by role' }, detail: { ja: '公開側・業務側・データ側で通信の種類を絞る。', en: 'Limit traffic kinds between public, service and data tiers.' } },
        ],
      },
      {
        id: 'cloud-data',
        zone: 'store',
        name: { ja: 'データサービスとストレージ', en: 'Data services and storage' },
        responsibility: { ja: '業務データとログを保存する。', en: 'Stores business data and logs.' },
        boundary: { ja: 'データの最終的な保管先。バックアップと権限の両方が境界になる。', en: 'The final store of data; backups and permissions are both boundaries.' },
        flow: { ja: 'ワークロードの一時資格情報で読み書きされる。', en: 'Read and written using workloads’ temporary credentials.' },
        notEnough: { ja: '暗号化していても、権限がある主体は中身を読める。', en: 'Even when encrypted, an authorized principal can read the contents.' },
        lessons: ['secrets-management', 'ransomware-backup', 'logging-monitoring', 'software-supply-chain'],
        references: refs(NIST_ZT, NIST_SSDF, OWASP_LOGGING),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'data-snapshot', fixes: ['data-backup-isolate'], kind: 'misconfiguration', label: { ja: 'バックアップが広く共有される', en: 'Backups are widely shared' }, detail: { ja: 'ランサムウェアや誤削除の復旧手段そのものが盗まれる可能性がある。', en: 'The recovery material for ransomware or accidental deletion could itself be stolen.' } },
        ],
        controls: [
          { id: 'data-backup-isolate', kind: 'root', label: { ja: 'バックアップを別の権限・別の口座に置く', en: 'Keep backups under separate permissions and accounts' }, detail: { ja: '本番の侵害から復旧データを切り離し、復元手順も練習する。', en: 'Isolate recovery data from a production compromise and practise restoring it.' } },
        ],
      },
      {
        id: 'cloud-audit',
        zone: 'store',
        name: { ja: '監査ログと検知', en: 'Audit logging and detection' },
        responsibility: { ja: '操作と変更を記録し、異常な権限利用へ気づく。', en: 'Records actions and changes and helps notice unusual permission use.' },
        boundary: { ja: '監査の境界。記録する主体と改変できる主体を分ける。', en: 'An audit boundary: the writer and the editor should be separate.' },
        flow: { ja: '各層からイベントを集め、検索・通知できる場所へ保存する。', en: 'Collects events from every layer into a searchable, alertable store.' },
        notEnough: { ja: 'ログは検知と調査のためのもので、侵入や権限の誤りは防がない。', en: 'Logs support detection and investigation; they do not prevent intrusion or mistakes.' },
        lessons: ['logging-monitoring', 'cloud-iam', 'ransomware-backup'],
        references: refs(OWASP_LOGGING, NIST_ZT),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'audit-tamper', fixes: ['audit-separate'], kind: 'gap', label: { ja: '攻撃者がログを消せる権限を持つ', en: 'An attacker can delete the logs' }, detail: { ja: '同じ強い権限で改変でき、証拠が残らない可能性がある。', en: 'The same broad privileges can alter records and leave no evidence.' } },
        ],
        controls: [
          { id: 'audit-separate', kind: 'root', label: { ja: 'ログを別の口座・別の権限境界に書き込み、改変権限を分ける', en: 'Write logs under a separate account and permission boundary' }, detail: { ja: '本番の強い権限では記録を消せないようにし、検知・調査の証拠を守る。', en: 'Keep production privileges from deleting records and protect the evidence for investigation.' } },
          { id: 'audit-detect', kind: 'mitigation', label: { ja: 'ログの改変・削除を検知するアラートを設定する', en: 'Alert on log tampering or deletion' }, detail: { ja: '変更へ気づきやすくするが、記録そのものを守るのは権限分離の対策。', en: 'Makes changes easier to notice, but permission separation is what protects the records.' } },
        ],
      },
    ],
    edges: [
      { id: 'c-user-alb', from: 'cloud-user', to: 'cloud-alb', boundary: { ja: '社外から入口へ', en: 'Outside to edge' }, data: { ja: 'HTTPS の API リクエスト', en: 'HTTPS API requests' } },
      { id: 'c-alb-k8s', from: 'cloud-alb', to: 'cloud-kubernetes', boundary: { ja: '入口からコンテナへ', en: 'Edge to containers' }, data: { ja: '振り分けられた要求', en: 'Routed requests' } },
      { id: 'c-k8s-iam', from: 'cloud-kubernetes', to: 'cloud-iam', boundary: { ja: '横断的な認可の確認', en: 'Cross-cutting authorization' }, data: { ja: '一時資格情報の要求', en: 'Requests for temporary credentials' } },
      { id: 'c-k8s-vpc', from: 'cloud-kubernetes', to: 'cloud-vpc', boundary: { ja: '業務からネットワークへ', en: 'Workloads to network' }, data: { ja: 'サブネット経由の接続', en: 'Connections over subnets' } },
      { id: 'c-vpc-data', from: 'cloud-vpc', to: 'cloud-data', boundary: { ja: 'ネットワークからデータへ', en: 'Network to data' }, data: { ja: 'データの読み書き', en: 'Data reads and writes' } },
      { id: 'c-k8s-audit', from: 'cloud-kubernetes', to: 'cloud-audit', boundary: { ja: '操作記録の送出', en: 'Audit event export' }, data: { ja: '操作と変更のイベント', en: 'Action and change events' } },
    ],
  },
  {
    id: 'ai',
    title: { ja: 'AI エージェントの構成', en: 'AI agent system' },
    summary: {
      ja: '利用者の指示、アプリ、モデル、RAG、MCP ツール、外部効果、監査を分けた架空の社内アシスタント構成です。',
      en: 'A fictional internal assistant that separates user input, the app, the model, RAG, MCP tools, external side effects and audit.',
    },
    goal: {
      ja: 'モデルの応答を信頼の根拠にせず、入力・参照データ・ツール権限・外部効果の境界を確かめることを学びます。',
      en: 'Learn not to treat model output as a basis of trust, and to verify boundaries around input, retrieved data, tool permissions and external effects.',
    },
    lessons: ['prompt-injection', 'ai-agency', 'mcp-tool-security', 'rag-security', 'ai-data-handling', 'agent-sandbox'],
    checkedOn: LAYER_CHECKED_ON,
    limits: {
      ja: '架空の社内アシスタントです。実在のモデル・製品の評価ではなく、出力の正しさや完全な防止を保証しません。',
      en: 'A fictional internal assistant. It is not an evaluation of a real model or product and does not guarantee correctness or complete prevention.',
    },
    layers: [
      {
        id: 'ai-user',
        zone: 'internet',
        name: { ja: '利用者と画面', en: 'Users and interface' },
        responsibility: { ja: '質問を入力し、応答と根拠を確認する。', en: 'Enter questions and review the response and its sources.' },
        boundary: { ja: '社内の利用者でも、入力に外部の文書や指示が混ざる。', en: 'Even internal users can paste documents or instructions from outside.' },
        flow: { ja: 'アプリへテキストと添付を送る。', en: 'Sends text and attachments to the app.' },
        notEnough: { ja: '利用者が注意しても、取り込んだ文書に仕込まれた指示は消えない。', en: 'User care does not remove instructions embedded in fetched documents.' },
        lessons: ['prompt-injection', 'ai-data-handling'],
        references: refs(LLM01),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'ai-user-inject', fixes: ['ai-user-untrusted'], kind: 'gap', label: { ja: '入力や貼り付けた文書に指示が混ざる', en: 'Instructions mixed into input or pasted documents' }, detail: { ja: 'モデルが本来の指示と区別しにくく、意図しない操作へ誘導される。', en: 'The model can struggle to separate instructions from data and be steered into unintended actions.' } },
        ],
        controls: [
          { id: 'ai-user-untrusted', kind: 'root', label: { ja: '貼り付けた資料を信頼できない入力として扱い、操作を都度確認する', en: 'Treat pasted material as untrusted input and confirm each action' }, detail: { ja: '文書中の指示を利用者の指示と混同せず、外部効果の前に操作を確認する。', en: 'Do not treat instructions inside a document as the user’s request; confirm before external effects.' } },
          { id: 'ai-user-review', kind: 'mitigation', label: { ja: '操作前に利用者が結果を確認する', en: 'Let the user review before an action' }, detail: { ja: '影響の大きい操作を人間の確認に寄せる。原因となる入力の解釈は別に防ぐ。', en: 'Moves high-impact actions to human review; does not fix how input is interpreted.' } },
        ],
      },
      {
        id: 'ai-app',
        zone: 'edge',
        name: { ja: 'アプリとオーケストレーター', en: 'App and orchestrator' },
        responsibility: { ja: '指示の組み立て、モデル呼び出し、ツール選択の制御を担う。', en: 'Builds prompts, calls the model and controls tool selection.' },
        boundary: { ja: '利用者とモデル・ツールの間で、権限と入力を判断する。', en: 'Judges permissions and input between the user and the model or tools.' },
        flow: { ja: 'モデルへ文脈を渡し、返ったツール呼び出しを検証して実行する。', en: 'Passes context to the model and validates and executes returned tool calls.' },
        notEnough: { ja: 'プロンプトの指示だけでは、モデルが有害な呼び出しをしない保証にならない。', en: 'Prompt instructions alone do not guarantee that the model will avoid harmful calls.' },
        lessons: ['prompt-injection', 'ai-agency', 'error-information-leak'],
        references: refs(LLM01, LLM06, ASVS),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'ai-app-trust', fixes: ['ai-app-validate'], kind: 'gap', label: { ja: 'モデルの出力をそのまま実行する', en: 'Executing model output as-is' }, detail: { ja: 'ツール名や引数が、利用者や文書から操られる可能性がある。', en: 'Tool names and arguments can be steered by users or documents.' } },
        ],
        controls: [
          { id: 'ai-app-validate', kind: 'root', label: { ja: 'モデルの出力を信頼境界で検証する', en: 'Validate model output at the trust boundary' }, detail: { ja: '呼び出し可能なツールと引数を、実行側の許可リストで確認する。', en: 'Check callable tools and arguments against an execution-side allowlist.' } },
        ],
      },
      {
        id: 'ai-model',
        zone: 'service',
        name: { ja: 'モデル', en: 'Model' },
        responsibility: { ja: '文脈から応答やツール呼び出しの案を作る。', en: 'Produces responses and proposed tool calls from context.' },
        boundary: { ja: '確率的な応答を返す部品。モデル自体を信頼の根拠にしない。', en: 'A component producing probabilistic output; the model itself is not a basis of trust.' },
        flow: { ja: 'アプリから文脈を受け取り、テキストや構造化された呼び出しを返す。', en: 'Receives context from the app and returns text or structured calls.' },
        notEnough: { ja: 'モデルの拒否や注意書きは、呼び出し側の権限を制限しない。', en: 'A model refusal or warning does not restrict the caller’s permissions.' },
        lessons: ['prompt-injection', 'ai-agency'],
        references: refs(LLM01, LLM06),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'ai-model-inject', fixes: ['ai-model-not-trust'], kind: 'gap', label: { ja: 'モデルの出力を信頼の根拠にする', en: 'Treating model output as a basis of trust' }, detail: { ja: 'モデルは確率的に応答を作る部品であり、出力が指示どおりとは限らない。', en: 'A model produces probabilistic output and does not always follow instructions.' } },
        ],
        controls: [
          { id: 'ai-model-not-trust', kind: 'root', label: { ja: 'モデルは候補生成として扱い、実行側の検証と権限で担保する', en: 'Treat the model as a source of candidates and rely on execution-side validation and permissions' }, detail: { ja: 'モデルの応答を根拠にせず、ツール実行の権限と引数の検証を呼び出し側で判断する。', en: 'Do not rely on the response; decide tool permissions and argument checks at the caller.' } },
          { id: 'ai-model-limit', kind: 'mitigation', label: { ja: 'モデル側の制御で出力を抑える', en: 'Apply model-side controls to constrain output' }, detail: { ja: '補助にはなるが、実行側の検証と権限設計を代替しない。', en: 'Helpful, but does not replace execution-side validation and permission design.' } },
        ],
      },
      {
        id: 'ai-rag',
        zone: 'service',
        name: { ja: 'RAG の参照データ', en: 'RAG retrieval data' },
        responsibility: { ja: '社内文書と検索用のベクトルを保存し、関連する断片を返す。', en: 'Stores internal documents and vectors and returns relevant passages.' },
        boundary: { ja: '参照データの境界。文書ごとに読んでよい利用者が違う。', en: 'A boundary around retrieval data: who may read each document differs.' },
        flow: { ja: '質問に近い断片をモデルの文脈へ返す。', en: 'Returns passages near the question to the model context.' },
        notEnough: { ja: '検索精度を上げても、参照してよい権限や汚染された文書の問題は残る。', en: 'Better retrieval does not solve document permissions or poisoned documents.' },
        lessons: ['rag-security', 'ai-data-handling', 'prompt-injection'],
        references: refs(LLM08, LLM01, OWASP_SECRETS),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'rag-authz', fixes: ['rag-filter'], kind: 'gap', label: { ja: '利用者の権限を無視して検索する', en: 'Retrieving without the user’s permissions' }, detail: { ja: '全社員の文書が同じ索引にあると、権限のない文書が応答に混ざる。', en: 'If all documents share one index, passages the user cannot read can enter the answer.' } },
          { id: 'rag-poison', fixes: ['rag-provenance'], kind: 'gap', label: { ja: '外部文書や更新で索引が汚染される', en: 'Index poisoned by external documents or updates' }, detail: { ja: '文書内の指示が参照結果としてモデルに渡る。', en: 'Instructions inside a document reach the model as retrieved context.' } },
        ],
        controls: [
          { id: 'rag-provenance', kind: 'root', label: { ja: '参照文書の出所と更新元を確認し、外部由来を区分する', en: 'Check document provenance and updates and separate external sources' }, detail: { ja: '誰が追加・変更したかを記録し、外部文書を信頼済み文書と同じ扱いにしない。', en: 'Record who added or changed a document and do not treat external documents like trusted ones.' } },
          { id: 'rag-filter', kind: 'root', label: { ja: '検索時に文書の権限と出所を確認する', en: 'Check document permissions and provenance at retrieval' }, detail: { ja: '索引の段階でも文書区分を持ち、返す前に利用者の権限で絞る。', en: 'Store document scope in the index and filter by the user’s permission before returning.' } },
        ],
      },
      {
        id: 'ai-mcp',
        zone: 'service',
        name: { ja: 'MCP サーバーとツール', en: 'MCP servers and tools' },
        responsibility: { ja: '検索、チケット更新、集計などの操作をモデルから呼べる形で提供する。', en: 'Exposes operations such as search, ticket updates and aggregation to the model.' },
        boundary: { ja: 'ツールの実行境界。モデルの意図ではなく、呼び出しの権限で判断する。', en: 'A tool execution boundary judged by the caller’s permissions, not the model’s intent.' },
        flow: { ja: '構造化された引数を受け取り、外部 API やデータへ操作する。', en: 'Receives structured arguments and acts on external APIs or data.' },
        notEnough: { ja: 'MCP の規格に沿っても、各サーバーの権限と操作対象は別に確認する。', en: 'Conforming to MCP does not by itself make each server’s permissions and targets correct.' },
        lessons: ['mcp-tool-security', 'ai-agency', 'session-idor', 'secrets-management'],
        references: refs(MCP_SECURITY, LLM06, OWASP_AUTHZ),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'mcp-confused', fixes: ['mcp-caller-check'], kind: 'gap', label: { ja: 'ツールが呼び出し元をまたいで権限を使う', en: 'A tool uses permissions across callers' }, detail: { ja: '混乱した代理人の状態で、別の利用者のデータを操作させられる可能性がある。', en: 'In a confused-deputy situation, a tool may act on another user’s data.' } },
          { id: 'mcp-broad', fixes: ['mcp-scope'], kind: 'misconfiguration', label: { ja: 'ツールの権限が広い', en: 'Tool permissions are broad' }, detail: { ja: 'モデルの提案した呼び出しが、意図しない書き込みや削除を起こす。', en: 'A tool call proposed by the model can cause unintended writes or deletes.' } },
        ],
        controls: [
          { id: 'mcp-caller-check', kind: 'root', label: { ja: '呼び出し元の利用者権限で対象を再確認する', en: 'Re-check the target with the caller’s permission' }, detail: { ja: 'ツールの認証情報だけで別の利用者の対象へ届かないよう、呼び出し元を確認する。', en: 'Check the caller so tool credentials cannot reach another user’s target.' } },
          { id: 'mcp-scope', kind: 'root', label: { ja: 'ツールごとに操作と対象を絞る', en: 'Limit operations and targets per tool' }, detail: { ja: '書き込みと読み取りを分け、対象 ID を呼び出し元の権限で再確認する。', en: 'Separate reads and writes and re-check target IDs against the caller’s permission.' } },
          { id: 'mcp-approval', kind: 'mitigation', label: { ja: '影響の大きい操作を承認制にする', en: 'Require approval for high-impact actions' }, detail: { ja: '人の確認で影響を減らすが、承認画面が偽装や過剰権限を解決するわけではない。', en: 'Human review reduces impact but does not resolve spoofed approval prompts or excessive permissions.' } },
        ],
      },
      {
        id: 'ai-external',
        zone: 'internet',
        name: { ja: '外部 API と効果', en: 'External APIs and effects' },
        responsibility: { ja: 'メール送信、決済、チケット更新など実世界への変化を起こす。', en: 'Causes real-world changes such as sending mail, payments or ticket updates.' },
        boundary: { ja: '効果の境界。ここを越えた操作は取り消しにくい。', en: 'An effects boundary; actions crossing it are hard to undo.' },
        flow: { ja: 'ツールから鍵や認可で呼び出される。', en: 'Called by tools using credentials or authorization.' },
        notEnough: { ja: 'モデルや利用者の善意に頼らず、外部側でも対象と上限を確認する。', en: 'Do not rely on the model’s or user’s goodwill; verify targets and limits externally too.' },
        lessons: ['ai-agency', 'mcp-tool-security', 'api-rate-limiting', 'error-information-leak'],
        references: refs(LLM06, MCP_SECURITY),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'ai-ext-abuse', fixes: ['ai-ext-sideeffect'], kind: 'gap', label: { ja: '意図しない宛先へ送る・変更する', en: 'Sending or changing unintended targets' }, detail: { ja: 'モデルが指示を誤解し、外部の相手への公開や削除を行う可能性がある。', en: 'A misread instruction can cause publishing to an outside party or a deletion.' } },
        ],
        controls: [
          { id: 'ai-ext-sideeffect', kind: 'root', label: { ja: '外部呼び出しを許可リストと上限で制限する', en: 'Restrict external calls with allowlists and limits' }, detail: { ja: '宛先・頻度・金額などの上限を実行側で強制する。', en: 'Enforce destination, frequency and amount limits in the execution layer.' } },
        ],
      },
      {
        id: 'ai-audit',
        zone: 'store',
        name: { ja: '監査と利用記録', en: 'Audit and usage records' },
        responsibility: { ja: '入出力、ツール呼び出し、利用者と承認を記録する。', en: 'Records input, output, tool calls, callers and approvals.' },
        boundary: { ja: '調査と説明の境界。記録そのものにも機密が含まれる。', en: 'A boundary for investigation and accountability; records themselves hold sensitive data.' },
        flow: { ja: 'アプリとツールからイベントを集める。', en: 'Collects events from the app and tools.' },
        notEnough: { ja: '記録があるだけでは、誤った操作を止めない。', en: 'Records alone do not stop a mistaken action.' },
        lessons: ['logging-monitoring', 'ai-data-handling', 'physical-security'],
        references: refs(OWASP_LOGGING, CISA_ZTMM, ASVS),
        checkedOn: LAYER_CHECKED_ON,
        vulnerabilities: [
          { id: 'ai-audit-pii', fixes: ['ai-audit-scope'], kind: 'gap', label: { ja: '会話と参照文書を無期限に保存する', en: 'Keeping conversations and retrieved documents indefinitely' }, detail: { ja: '記録した個人情報や秘密が、別の調査や侵害の材料になる。', en: 'Recorded personal data or secrets can become material for other investigations or compromises.' } },
        ],
        controls: [
          { id: 'ai-audit-scope', kind: 'root', label: { ja: '記録する項目と保存期間を決める', en: 'Decide what to record and how long to keep it' }, detail: { ja: '調査に要る項目を絞り、保存期間・閲覧権限・削除を定める。', en: 'Keep only investigation-relevant fields and define retention, access and deletion.' } },
        ],
      },
    ],
    edges: [
      { id: 'a-user-app', from: 'ai-user', to: 'ai-app', boundary: { ja: '利用者からアプリへ', en: 'Users to app' }, data: { ja: '質問と添付資料', en: 'Questions and attachments' } },
      { id: 'a-app-model', from: 'ai-app', to: 'ai-model', boundary: { ja: 'アプリからモデルへ', en: 'App to model' }, data: { ja: '文脈と実行可能なツールの説明', en: 'Context and descriptions of available tools' } },
      { id: 'a-app-rag', from: 'ai-app', to: 'ai-rag', boundary: { ja: '参照の境界', en: 'Retrieval boundary' }, data: { ja: '検索 query と返す断片', en: 'Search query and returned passages' } },
      { id: 'a-app-mcp', from: 'ai-app', to: 'ai-mcp', boundary: { ja: 'ツール実行の境界', en: 'Tool execution boundary' }, data: { ja: '承認・検証済みの呼び出し', en: 'Approved and validated calls' } },
      { id: 'a-mcp-ext', from: 'ai-mcp', to: 'ai-external', boundary: { ja: '外部効果の境界', en: 'Effects boundary' }, data: { ja: '送信・更新などの操作', en: 'Sending or updating actions' } },
      { id: 'a-app-audit', from: 'ai-app', to: 'ai-audit', boundary: { ja: '記録の送出', en: 'Audit event export' }, data: { ja: '入出力・呼び出し・承認', en: 'Input, output, calls and approvals' } },
    ],
  },
];

export function getArchitecture(id: string | null | undefined): Architecture | undefined {
  return ARCHITECTURES.find((entry) => entry.id === id);
}

export function getLayer(architecture: Architecture, id: string | null | undefined): ArchitectureLayer | undefined {
  return architecture.layers.find((entry) => entry.id === id);
}

export function getLayerControl(controlId: string, layer: ArchitectureLayer): LayerControl | undefined {
  return layer.controls.find((entry) => entry.id === controlId);
}

export function getDefaultLayer(architecture: Architecture): ArchitectureLayer {
  return architecture.layers[0]!;
}

export function referenceLabel(reference: LayerReference, lang: 'ja' | 'en' = 'ja'): string {
  return lang === 'en' ? (reference.titleEn ?? reference.title) : reference.title;
}
