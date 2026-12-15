import { lessonLabel, type ReviewSource, type Tri } from './review';

/**
 * AI・LLM システム向けの設計レビューと残存リスク比較。
 * ブラウザ内だけで判定し、外部通信・実環境の走査は行わない。
 * 入力された前提だけを使い、「不明」を安全の根拠にしない。
 */
export const AI_REVIEW_VERSION = 'security-visualizer/ai-review@1';
export const AI_RULES_VERSION = '2026-12-15.1';
export const AI_SOURCES_CHECKED_ON = '2026-12-15';

export type AiModelHosting = 'hosted' | 'self-hosted' | 'unknown';

export interface AiProfile {
  /** モデルの実行場所 */
  model: AiModelHosting;
  /** RAG（検索拡張生成）を使うか */
  rag: Tri;
  /** ベクトルDBを使うか */
  vectorDb: Tri;
  /** MCP サーバー・ツールを使うか */
  mcp: Tri;
  /** ツール呼び出し（関数呼び出し）を使うか */
  tools: Tri;
  /** 外部 API に接続するか */
  externalApi: Tri;
  /** ツール実行をサンドボックス化しているか */
  sandbox: Tri;
  /** 会話・入力データを保存するか */
  dataStorage: Tri;
  /** 高影響の操作に人間の承認があるか */
  approval: Tri;
  /** ツール・データへの認可があるか */
  auth: Tri;
  /** 監査ログがあるか */
  audit: Tri;
  /** 入力と指示の分離（プロンプトインジェクション対策）があるか */
  promptInjectionDefense: Tri;
  /** 出力の検証・エスケープがあるか */
  outputHandling: Tri;
  /** ツール・データへの最小権限があるか */
  leastPrivilege: Tri;
  /** 機密・個人情報の分類と扱いがあるか */
  dataClassification: Tri;
}

export const AI_PROFILE_DEFAULT: AiProfile = {
  model: 'unknown',
  rag: 'unknown',
  vectorDb: 'unknown',
  mcp: 'unknown',
  tools: 'unknown',
  externalApi: 'unknown',
  sandbox: 'unknown',
  dataStorage: 'unknown',
  approval: 'unknown',
  auth: 'unknown',
  audit: 'unknown',
  promptInjectionDefense: 'unknown',
  outputHandling: 'unknown',
  leastPrivilege: 'unknown',
  dataClassification: 'unknown',
};

export const AI_PROFILE_LABELS: Record<keyof AiProfile, string> = {
  model: 'モデルの実行場所',
  rag: 'RAG（検索拡張生成）',
  vectorDb: 'ベクトルDB',
  mcp: 'MCP サーバー・ツール',
  tools: 'ツール呼び出し',
  externalApi: '外部APIへの接続',
  sandbox: 'ツール実行のサンドボックス',
  dataStorage: '会話・入力データの保存',
  approval: '高影響操作の人間承認',
  auth: 'ツール・データへの認可',
  audit: '監査ログ',
  promptInjectionDefense: '入力と指示の分離（プロンプトインジェクション対策）',
  outputHandling: '出力の検証・エスケープ',
  leastPrivilege: 'ツール・データへの最小権限',
  dataClassification: '機密・個人情報の分類と扱い',
};

export const AI_PROFILE_LABELS_EN: Record<keyof AiProfile, string> = {
  model: 'Model hosting',
  rag: 'RAG (retrieval-augmented generation)',
  vectorDb: 'Vector database',
  mcp: 'MCP servers and tools',
  tools: 'Tool calling',
  externalApi: 'Outbound API calls',
  sandbox: 'Sandbox for tool execution',
  dataStorage: 'Conversation and input storage',
  approval: 'Human approval for high-impact actions',
  auth: 'Authorization for tools and data',
  audit: 'Audit logging',
  promptInjectionDefense: 'Instruction/data separation (prompt injection)',
  outputHandling: 'Output validation and escaping',
  leastPrivilege: 'Least privilege for tools and data',
  dataClassification: 'Classification and handling of confidential/personal data',
};

export const AI_MODEL_HOSTING_LABEL: Record<AiModelHosting, string> = {
  hosted: '外部ホスト',
  'self-hosted': '自社ホスト',
  unknown: '不明',
};

export const AI_MODEL_HOSTING_LABEL_EN: Record<AiModelHosting, string> = {
  hosted: 'Hosted externally',
  'self-hosted': 'Self-hosted',
  unknown: 'Unknown',
};

export const AI_TRI_LABEL: Record<Tri, string> = {
  yes: 'あり',
  no: 'なし',
  unknown: '不明',
};

export const AI_TRI_LABEL_EN: Record<Tri, string> = {
  yes: 'Yes',
  no: 'No',
  unknown: 'Unknown',
};

export type AiReviewCategory = 'boundary' | 'authorization' | 'inputOutput' | 'leastPrivilege' | 'audit' | 'dataLeakage';

export const AI_REVIEW_CATEGORY_LABEL: Record<AiReviewCategory, string> = {
  boundary: '信頼境界',
  authorization: '認可',
  inputOutput: '入力・出力の扱い',
  leastPrivilege: '最小権限',
  audit: '監査',
  dataLeakage: '情報漏洩',
};

export const AI_REVIEW_CATEGORY_LABEL_EN: Record<AiReviewCategory, string> = {
  boundary: 'Trust boundaries',
  authorization: 'Authorization',
  inputOutput: 'Input and output handling',
  leastPrivilege: 'Least privilege',
  audit: 'Audit',
  dataLeakage: 'Data leakage',
};

export interface AiReviewItem {
  id: string;
  category: AiReviewCategory;
  title: string;
  reason: string;
  impact: string;
  howToCheck: string;
  lessons: string[];
  sources: ReviewSource[];
  severity: 'must' | 'should' | 'consider';
}

export interface AiReviewResult {
  version: string;
  rulesVersion: string;
  profile: AiProfile;
  items: AiReviewItem[];
  unknowns: string[];
  assumptions: string[];
  limits: string;
  sources: ReviewSource[];
  checkedOn: string;
}

export type AiRiskLevel = 'low' | 'medium' | 'high' | 'unknown';
export type AiResidualChange = 'improved' | 'worsened' | 'unchanged' | 'unknown';
export type AiResidualAxisKey = 'promptInjection' | 'dataLeakage' | 'toolMisuse' | 'authorization' | 'audit';

export interface AiResidualAxis {
  key: AiResidualAxisKey;
  label: string;
  before: AiRiskLevel;
  after: AiRiskLevel;
  change: AiResidualChange;
  reason: string;
}

export interface AiResidualResult {
  version: string;
  rulesVersion: string;
  before: AiProfile;
  after: AiProfile;
  axes: AiResidualAxis[];
  residualRisks: string[];
  nextChecks: string[];
  unknowns: string[];
  limits: string;
  sources: ReviewSource[];
  checkedOn: string;
}

const SOURCES = {
  owaspGenai: { label: 'OWASP GenAI Security Project', url: 'https://genai.owasp.org/' },
  owaspLlmTop10: { label: 'OWASP Top 10 for LLM Applications 2025', url: 'https://genai.owasp.org/llm-top-10/' },
  mcp: { label: 'Model Context Protocol', url: 'https://modelcontextprotocol.io/' },
  mcpSecurity: {
    label: 'MCP Security Best Practices (2025-06-18)',
    url: 'https://modelcontextprotocol.io/specification/2025-06-18/basic/security_best_practices',
  },
  cheatsheets: { label: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/' },
} satisfies Record<string, ReviewSource>;

export const AI_SOURCE_VERSIONS: { label: string; version: string; url: string; checkedOn: string }[] = [
  {
    label: 'OWASP Top 10 for LLM Applications 2025',
    version: '2025',
    url: SOURCES.owaspLlmTop10.url,
    checkedOn: AI_SOURCES_CHECKED_ON,
  },
  {
    label: 'OWASP GenAI Security Project',
    version: '2026-12-15 時点',
    url: SOURCES.owaspGenai.url,
    checkedOn: AI_SOURCES_CHECKED_ON,
  },
  {
    label: 'Model Context Protocol Specification',
    version: '2025-06-18',
    url: 'https://modelcontextprotocol.io/specification/2025-06-18',
    checkedOn: AI_SOURCES_CHECKED_ON,
  },
  {
    label: 'MCP Security Best Practices',
    version: '2025-06-18',
    url: SOURCES.mcpSecurity.url,
    checkedOn: AI_SOURCES_CHECKED_ON,
  },
];

type Lang = 'ja' | 'en';

interface ItemText {
  title: string;
  reason: string;
  impact: string;
  howToCheck: string;
}

interface ItemDef {
  id: string;
  category: AiReviewCategory;
  severity: AiReviewItem['severity'];
  lessons: string[];
  sources: ReviewSource[];
  when: (profile: AiProfile) => boolean;
  ja: ItemText;
  en: ItemText;
}

const ITEM_DEFS: ItemDef[] = [
  {
    id: 'boundary-model',
    category: 'boundary',
    severity: 'must',
    lessons: ['ai-data-handling', 'ai-agency'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.owaspGenai],
    when: () => true,
    ja: {
      title: 'モデルの実行場所と信頼境界',
      reason: 'モデルが外部ホストか自社ホストかで、入力したデータが境界の外に出るかが変わります。',
      impact: '入力に含まれる機密情報が外部に送信され、保存・学習に使われる可能性があります。',
      howToCheck: 'モデルの実行場所、送信されるデータ、ベンダーの保存・学習ポリシーを確認する。',
    },
    en: {
      title: 'Model hosting and trust boundary',
      reason: 'Whether the model is hosted externally or self-hosted changes whether your input leaves the boundary.',
      impact: 'Confidential data in prompts may be sent outside and retained or used for training.',
      howToCheck: 'Confirm where the model runs, what data is sent, and the vendor retention and training policy.',
    },
  },
  {
    id: 'boundary-rag',
    category: 'boundary',
    severity: 'must',
    lessons: ['rag-security', 'prompt-injection'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.owaspGenai],
    when: (p) => p.rag === 'yes' || p.vectorDb === 'yes',
    ja: {
      title: 'RAG とベクトルDBの信頼境界',
      reason: '検索で取り込む文書は外部由来の入力であり、ベクトルDBには機密情報が蓄積されます。',
      impact: '文書に仕込まれた指示でモデルの動作が変わり、機密情報が検索結果に混ざる可能性があります。',
      howToCheck: '取り込み文書の出所と権限、ベクトルDBのアクセス制御、検索結果の扱いを確認する。',
    },
    en: {
      title: 'RAG and vector database trust boundary',
      reason: 'Retrieved documents are external input, and the vector database accumulates sensitive data.',
      impact: 'Instructions embedded in documents can change model behavior, and sensitive data may appear in search results.',
      howToCheck: 'Confirm document provenance and permissions, vector database access control, and how retrieved content is handled.',
    },
  },
  {
    id: 'boundary-mcp',
    category: 'boundary',
    severity: 'must',
    lessons: ['mcp-tool-security', 'agent-sandbox'],
    sources: [SOURCES.mcpSecurity, SOURCES.mcp],
    when: (p) => p.mcp === 'yes' || p.tools === 'yes',
    ja: {
      title: 'MCP サーバー・ツールの信頼境界',
      reason: 'MCP サーバーやツールは外部コンポーネントで、ツールの説明文や実行結果も信頼できない入力になります。',
      impact: '悪意あるツール定義や結果によって、意図しない操作や情報取得が起きる可能性があります。',
      howToCheck: '接続する MCP サーバーとツールの提供元、権限、ツール説明文の検証方法を確認する。',
    },
    en: {
      title: 'MCP server and tool trust boundary',
      reason: 'MCP servers and tools are external components; tool descriptions and results are also untrusted input.',
      impact: 'Malicious tool definitions or results can trigger unintended actions or data access.',
      howToCheck: 'Confirm the origin and permissions of each MCP server and tool, and how tool descriptions are validated.',
    },
  },
  {
    id: 'boundary-external',
    category: 'boundary',
    severity: 'should',
    lessons: ['ssrf', 'ai-data-handling'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.cheatsheets],
    when: (p) => p.externalApi === 'yes',
    ja: {
      title: '外部APIへの接続と送信データ',
      reason: '外部APIへのリクエストは、入力や検索結果を境界の外へ送る経路になります。',
      impact: '機密情報の外部送信や、外部APIを経由した SSRF が起きる可能性があります。',
      howToCheck: '送信先の許可リスト、送信するデータの最小化、外部APIの応答の扱いを確認する。',
    },
    en: {
      title: 'Outbound API calls and data sent',
      reason: 'Requests to external APIs are a path for sending input and retrieved content outside the boundary.',
      impact: 'Confidential data may leave the boundary, or SSRF may occur through the external API.',
      howToCheck: 'Confirm the destination allowlist, data minimization, and how external API responses are handled.',
    },
  },
  {
    id: 'auth-tools',
    category: 'authorization',
    severity: 'must',
    lessons: ['mcp-tool-security', 'session-idor', 'zero-trust'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.mcpSecurity],
    when: (p) => p.tools === 'yes' || p.mcp === 'yes' || p.rag === 'yes',
    ja: {
      title: 'ツール・データへの認可',
      reason: 'モデルがツールやデータにアクセスできる場合、プロンプトインジェクションがそのまま操作権限になります。',
      impact: '本来許可されていない操作やデータ取得が、モデル経由で実行される可能性があります。',
      howToCheck: 'ツール呼び出しとデータ取得のたびに、利用者・目的・対象の認可を確認する。',
    },
    en: {
      title: 'Authorization for tools and data',
      reason: 'When the model can access tools or data, prompt injection becomes an operation permission.',
      impact: 'Operations or data access that should not be allowed may be executed through the model.',
      howToCheck: 'Check authorization for the user, purpose and target on every tool call and data access.',
    },
  },
  {
    id: 'auth-approval',
    category: 'authorization',
    severity: 'must',
    lessons: ['ai-agency', 'mcp-tool-security'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.mcpSecurity],
    when: (p) => p.tools === 'yes' || p.mcp === 'yes',
    ja: {
      title: '高影響の操作に対する人間の承認',
      reason: '取り消せない操作や強い権限の操作は、モデルの判断だけで実行させない設計が必要です。',
      impact: '誤ったツール呼び出しや攻撃者の指示で、データ削除・送信・設定変更が起きる可能性があります。',
      howToCheck: '高影響の操作を列挙し、実行前の承認・確認・取り消し手順を確認する。',
    },
    en: {
      title: 'Human approval for high-impact actions',
      reason: 'Irreversible or high-privilege actions need a design that does not let the model execute them on its own.',
      impact: 'A wrong tool call or an attacker instruction could delete data, send it, or change settings.',
      howToCheck: 'List high-impact actions and confirm the approval, confirmation and undo steps before execution.',
    },
  },
  {
    id: 'input-prompt-injection',
    category: 'inputOutput',
    severity: 'must',
    lessons: ['prompt-injection', 'rag-security', 'mcp-tool-security'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.owaspGenai],
    when: () => true,
    ja: {
      title: '入力と指示の分離（プロンプトインジェクション）',
      reason: '検索文書・ツール結果・利用者入力に含まれる指示を、モデルがシステム指示と区別できるとは限りません。',
      impact: '攻撃者の指示でモデルの動作が変わり、情報漏洩や意図しない操作につながる可能性があります。',
      howToCheck: '信頼できない入力を指示として扱わない設計、入力の出所の明示、出力の検証を確認する。',
    },
    en: {
      title: 'Instruction/data separation (prompt injection)',
      reason: 'The model cannot always distinguish instructions inside retrieved documents, tool results or user input from system instructions.',
      impact: 'An attacker instruction can change model behavior, leading to data leakage or unintended actions.',
      howToCheck: 'Confirm the design does not treat untrusted input as instructions, marks input provenance, and validates output.',
    },
  },
  {
    id: 'input-output-handling',
    category: 'inputOutput',
    severity: 'must',
    lessons: ['xss', 'command-injection', 'ai-agency'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.cheatsheets],
    when: () => true,
    ja: {
      title: '出力の検証とエスケープ',
      reason: 'モデルの出力は信頼できない入力として扱う必要があり、HTML・コマンド・URL が含まれる可能性があります。',
      impact: '出力をそのまま画面やコマンドに渡すと、XSS やコマンドインジェクションにつながる可能性があります。',
      howToCheck: '出力を表示・実行・保存する各経路で、エスケープ・検証・許可リストを確認する。',
    },
    en: {
      title: 'Output validation and escaping',
      reason: 'Model output must be treated as untrusted input; it may contain HTML, commands or URLs.',
      impact: 'Passing output directly to a page or command can lead to XSS or command injection.',
      howToCheck: 'Confirm escaping, validation and allowlists on every path that displays, executes or stores output.',
    },
  },
  {
    id: 'least-privilege-tools',
    category: 'leastPrivilege',
    severity: 'must',
    lessons: ['mcp-tool-security', 'cloud-iam', 'zero-trust'],
    sources: [SOURCES.mcpSecurity, SOURCES.owaspLlmTop10],
    when: (p) => p.tools === 'yes' || p.mcp === 'yes' || p.rag === 'yes',
    ja: {
      title: 'ツール・データへの最小権限',
      reason: 'ツールやデータへの権限が広いほど、モデルが侵害されたときの影響が大きくなります。',
      impact: '不要なデータの読み取りや操作が可能になり、被害範囲が広がる可能性があります。',
      howToCheck: 'ツールごと・データごとに必要な権限だけを付与し、共有の強い権限を避ける。',
    },
    en: {
      title: 'Least privilege for tools and data',
      reason: 'The broader the permissions on tools and data, the larger the impact when the model is compromised.',
      impact: 'Unnecessary data reads or operations become possible, widening the damage.',
      howToCheck: 'Grant only the permissions each tool and data source needs, and avoid shared high privileges.',
    },
  },
  {
    id: 'sandbox-tools',
    category: 'leastPrivilege',
    severity: 'should',
    lessons: ['agent-sandbox', 'container-kubernetes-security'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.mcpSecurity],
    when: (p) => p.tools === 'yes' || p.mcp === 'yes',
    ja: {
      title: 'ツール実行のサンドボックス',
      reason: 'コードやコマンドを実行するツールは、実行環境を隔離しないとホスト全体に影響します。',
      impact: 'ツール経由のコード実行が、ファイル・ネットワーク・認証情報に到達する可能性があります。',
      howToCheck: '実行環境の隔離、ネットワーク制限、ファイルシステムの制限、認証情報の分離を確認する。',
    },
    en: {
      title: 'Sandbox for tool execution',
      reason: 'Tools that run code or commands can affect the whole host unless the execution environment is isolated.',
      impact: 'Code execution through a tool may reach files, the network or credentials.',
      howToCheck: 'Confirm environment isolation, network restrictions, filesystem limits and credential separation.',
    },
  },
  {
    id: 'audit-logging',
    category: 'audit',
    severity: 'should',
    lessons: ['logging-monitoring', 'mcp-tool-security'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.cheatsheets],
    when: () => true,
    ja: {
      title: '監査ログと検知',
      reason: 'モデル・ツール・データアクセスの記録が無いと、誤動作や攻撃を後から確認できません。',
      impact: '不正な操作や情報漏洩に気づけず、原因調査も難しくなります。',
      howToCheck: 'プロンプト・ツール呼び出し・データアクセス・出力のログと、異常検知の有無を確認する。',
    },
    en: {
      title: 'Audit logging and detection',
      reason: 'Without records of model, tool and data access, you cannot review misbehavior or attacks after the fact.',
      impact: 'Unauthorized actions or leaks go unnoticed, and root-cause analysis becomes difficult.',
      howToCheck: 'Confirm logging of prompts, tool calls, data access and output, and whether anomalies are detected.',
    },
  },
  {
    id: 'data-leakage',
    category: 'dataLeakage',
    severity: 'must',
    lessons: ['ai-data-handling', 'rag-security'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.owaspGenai],
    when: (p) => p.dataStorage === 'yes' || p.rag === 'yes' || p.vectorDb === 'yes' || p.externalApi === 'yes',
    ja: {
      title: '機密・個人情報の分類と漏洩経路',
      reason: 'プロンプト・検索文書・保存会話には機密情報や個人情報が含まれる可能性があります。',
      impact: '分類と扱いが曖昧だと、外部送信・ログ・検索結果から情報が漏れる可能性があります。',
      howToCheck: '扱うデータを分類し、送信・保存・ログ・検索それぞれの扱いとマスキングを確認する。',
    },
    en: {
      title: 'Classification and leakage paths for confidential and personal data',
      reason: 'Prompts, retrieved documents and stored conversations may contain confidential or personal data.',
      impact: 'Ambiguous classification and handling can leak data through outbound calls, logs or search results.',
      howToCheck: 'Classify the data and confirm handling and masking for sending, storage, logging and retrieval.',
    },
  },
  {
    id: 'data-storage',
    category: 'dataLeakage',
    severity: 'should',
    lessons: ['ai-data-handling', 'logging-monitoring'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.owaspGenai],
    when: (p) => p.dataStorage === 'yes',
    ja: {
      title: '会話・入力データの保存と保持期間',
      reason: '保存した会話や入力は、漏洩時の影響を長く残します。',
      impact: '不要な保存や無期限の保持が、情報漏洩の範囲を広げます。',
      howToCheck: '保存する項目、保持期間、削除手順、アクセス制御を確認する。',
    },
    en: {
      title: 'Storage and retention of conversations and input',
      reason: 'Stored conversations and input extend the impact of a leak over time.',
      impact: 'Unnecessary storage or indefinite retention widens the scope of a data leak.',
      howToCheck: 'Confirm what is stored, the retention period, deletion steps and access control.',
    },
  },
  {
    id: 'model-access',
    category: 'authorization',
    severity: 'should',
    lessons: ['secrets-management', 'cloud-iam'],
    sources: [SOURCES.owaspLlmTop10, SOURCES.cheatsheets],
    when: () => true,
    ja: {
      title: 'モデルへのアクセスと API キー',
      reason: 'モデルの API キーやエンドポイントは、悪用されると課金・情報漏洩・サービス妨害につながります。',
      impact: 'キーの漏洩や無制限の呼び出しで、不正利用やコスト増加が起きる可能性があります。',
      howToCheck: 'キーの保管場所、権限、レート制限、利用ログを確認する。',
    },
    en: {
      title: 'Model access and API keys',
      reason: 'Misused model API keys or endpoints can lead to billing abuse, data leakage or denial of service.',
      impact: 'A leaked key or unlimited calls can cause unauthorized use and cost increases.',
      howToCheck: 'Confirm where keys are stored, their permissions, rate limits and usage logs.',
    },
  },
];

function normalizeAiProfile(input: Partial<AiProfile> | undefined): AiProfile {
  const value = input ?? {};
  const pickTri = (candidate: unknown, fallback: Tri): Tri =>
    candidate === 'yes' || candidate === 'no' || candidate === 'unknown' ? candidate : fallback;
  const model: AiModelHosting =
    value.model === 'hosted' || value.model === 'self-hosted' || value.model === 'unknown' ? value.model : 'unknown';
  return {
    model,
    rag: pickTri(value.rag, 'unknown'),
    vectorDb: pickTri(value.vectorDb, 'unknown'),
    mcp: pickTri(value.mcp, 'unknown'),
    tools: pickTri(value.tools, 'unknown'),
    externalApi: pickTri(value.externalApi, 'unknown'),
    sandbox: pickTri(value.sandbox, 'unknown'),
    dataStorage: pickTri(value.dataStorage, 'unknown'),
    approval: pickTri(value.approval, 'unknown'),
    auth: pickTri(value.auth, 'unknown'),
    audit: pickTri(value.audit, 'unknown'),
    promptInjectionDefense: pickTri(value.promptInjectionDefense, 'unknown'),
    outputHandling: pickTri(value.outputHandling, 'unknown'),
    leastPrivilege: pickTri(value.leastPrivilege, 'unknown'),
    dataClassification: pickTri(value.dataClassification, 'unknown'),
  };
}

export function unknownsOfAi(profile: AiProfile, lang: Lang = 'ja'): string[] {
  const labels = lang === 'en' ? AI_PROFILE_LABELS_EN : AI_PROFILE_LABELS;
  const unknowns: string[] = [];
  for (const key of Object.keys(labels) as (keyof AiProfile)[]) {
    if (profile[key] === 'unknown') unknowns.push(labels[key]);
  }
  return unknowns;
}

export function reviewAiDesign(profileInput: Partial<AiProfile> | undefined, lang: Lang = 'ja'): AiReviewResult {
  const en = lang === 'en';
  const profile = normalizeAiProfile(profileInput);
  const items: AiReviewItem[] = ITEM_DEFS.filter((def) => def.when(profile)).map((def) => {
    const text = en ? def.en : def.ja;
    return {
      id: def.id,
      category: def.category,
      title: text.title,
      reason: text.reason,
      impact: text.impact,
      howToCheck: text.howToCheck,
      lessons: def.lessons,
      sources: def.sources,
      severity: def.severity,
    };
  });
  return {
    version: AI_REVIEW_VERSION,
    rulesVersion: AI_RULES_VERSION,
    profile,
    items,
    unknowns: unknownsOfAi(profile, lang),
    assumptions: en
      ? [
          'The result uses only the conditions you entered. It does not inspect your real system.',
          '“Unknown” is never treated as evidence of safety.',
          'The sources are the OWASP GenAI Security Project and MCP documentation checked on the date shown.',
        ]
      : [
          '入力された条件だけを使う学習用のレビューです。実際のシステムを検査しません。',
          '「不明」は安全の根拠にしていません。',
          '出典は OWASP GenAI Security Project と MCP の公式資料で、確認日は表示のとおりです。',
        ],
    limits: en
      ? 'A learning checklist for AI and LLM systems. It performs no real attack or assessment and is not a formal risk assessment or a security exemption. Confirm the current versions of the sources before relying on them.'
      : 'AI・LLM システム向けの学習用チェックリストです。実際の攻撃・診断は行わず、正式なリスク評価や対応免除の代わりではありません。利用前に出典の最新版を確認してください。',
    sources: Object.values(SOURCES),
    checkedOn: AI_SOURCES_CHECKED_ON,
  };
}

const RISK_RANK: Record<AiRiskLevel, number> = { low: 0, medium: 1, high: 2, unknown: 3 };

function anyUnknown(profile: AiProfile, keys: (keyof AiProfile)[]): boolean {
  return keys.some((key) => profile[key] === 'unknown');
}

function levelFor(key: AiResidualAxisKey, p: AiProfile): AiRiskLevel {
  switch (key) {
    case 'promptInjection': {
      if (p.promptInjectionDefense === 'unknown' || p.outputHandling === 'unknown') return 'unknown';
      if (p.promptInjectionDefense === 'no') return 'high';
      if (p.rag === 'unknown' || p.mcp === 'unknown' || p.tools === 'unknown') return 'unknown';
      const usesUntrusted = p.rag === 'yes' || p.mcp === 'yes' || p.tools === 'yes';
      const usesTools = p.tools === 'yes' || p.mcp === 'yes';
      if (usesTools && p.sandbox === 'unknown') return 'unknown';
      if (p.outputHandling === 'no') return 'medium';
      if (usesUntrusted && usesTools && p.sandbox === 'no') return 'medium';
      return 'low';
    }
    case 'dataLeakage': {
      if (p.dataClassification === 'unknown') return 'unknown';
      if (p.dataClassification === 'no') return 'high';
      if (anyUnknown(p, ['dataStorage', 'rag', 'vectorDb', 'externalApi'])) return 'unknown';
      if (p.dataStorage === 'yes' || p.rag === 'yes' || p.vectorDb === 'yes' || p.externalApi === 'yes') return 'medium';
      return 'low';
    }
    case 'toolMisuse': {
      if (p.tools === 'unknown' || p.mcp === 'unknown') return 'unknown';
      if (p.tools === 'no' && p.mcp === 'no') return 'low';
      if (anyUnknown(p, ['leastPrivilege', 'approval', 'sandbox'])) return 'unknown';
      if (p.leastPrivilege === 'no' || p.approval === 'no') return 'high';
      if (p.sandbox === 'no') return 'medium';
      return 'low';
    }
    case 'authorization': {
      if (p.auth === 'unknown') return 'unknown';
      if (p.auth === 'no') return 'high';
      if (anyUnknown(p, ['approval', 'leastPrivilege'])) return 'unknown';
      if (p.approval === 'no' || p.leastPrivilege === 'no') return 'medium';
      return 'low';
    }
    case 'audit': {
      if (p.audit === 'unknown') return 'unknown';
      return p.audit === 'no' ? 'high' : 'low';
    }
  }
}

function changeFor(before: AiRiskLevel, after: AiRiskLevel): AiResidualChange {
  if (before === 'unknown' || after === 'unknown') return 'unknown';
  if (RISK_RANK[after] < RISK_RANK[before]) return 'improved';
  if (RISK_RANK[after] > RISK_RANK[before]) return 'worsened';
  return 'unchanged';
}

const AXIS_LABEL: Record<AiResidualAxisKey, { ja: string; en: string }> = {
  promptInjection: { ja: 'プロンプトインジェクション', en: 'Prompt injection' },
  dataLeakage: { ja: '情報漏洩', en: 'Data leakage' },
  toolMisuse: { ja: 'ツールの悪用', en: 'Tool misuse' },
  authorization: { ja: '認可', en: 'Authorization' },
  audit: { ja: '監査', en: 'Audit' },
};

const AXIS_REASON: Record<AiResidualAxisKey, Record<AiResidualChange, { ja: string; en: string }>> = {
  promptInjection: {
    improved: {
      ja: '入力と指示の分離・出力の検証・サンドボックスが強化されました。',
      en: 'Instruction/data separation, output validation or sandboxing was strengthened.',
    },
    worsened: {
      ja: '入力と指示の分離・出力の検証・サンドボックスが弱くなりました。',
      en: 'Instruction/data separation, output validation or sandboxing became weaker.',
    },
    unchanged: {
      ja: 'プロンプトインジェクションへの対策に変化はありません。',
      en: 'No change in prompt-injection controls.',
    },
    unknown: {
      ja: '未確認の入力が残るため、変化を判定できません。',
      en: 'Unconfirmed inputs remain, so the change cannot be determined.',
    },
  },
  dataLeakage: {
    improved: {
      ja: 'データの分類・保存・外部送信の扱いが強化されました。',
      en: 'Data classification, storage or outbound handling was strengthened.',
    },
    worsened: {
      ja: 'データの分類・保存・外部送信の扱いが弱くなりました。',
      en: 'Data classification, storage or outbound handling became weaker.',
    },
    unchanged: {
      ja: '情報漏洩への対策に変化はありません。',
      en: 'No change in data-leakage controls.',
    },
    unknown: {
      ja: '未確認の入力が残るため、変化を判定できません。',
      en: 'Unconfirmed inputs remain, so the change cannot be determined.',
    },
  },
  toolMisuse: {
    improved: {
      ja: 'ツールの権限・承認・サンドボックスが強化されました。',
      en: 'Tool permissions, approval or sandboxing was strengthened.',
    },
    worsened: {
      ja: 'ツールの権限・承認・サンドボックスが弱くなりました。',
      en: 'Tool permissions, approval or sandboxing became weaker.',
    },
    unchanged: {
      ja: 'ツールの悪用への対策に変化はありません。',
      en: 'No change in tool-misuse controls.',
    },
    unknown: {
      ja: '未確認の入力が残るため、変化を判定できません。',
      en: 'Unconfirmed inputs remain, so the change cannot be determined.',
    },
  },
  authorization: {
    improved: {
      ja: '認可・承認・最小権限が強化されました。',
      en: 'Authorization, approval or least privilege was strengthened.',
    },
    worsened: {
      ja: '認可・承認・最小権限が弱くなりました。',
      en: 'Authorization, approval or least privilege became weaker.',
    },
    unchanged: {
      ja: '認可への対策に変化はありません。',
      en: 'No change in authorization controls.',
    },
    unknown: {
      ja: '未確認の入力が残るため、変化を判定できません。',
      en: 'Unconfirmed inputs remain, so the change cannot be determined.',
    },
  },
  audit: {
    improved: {
      ja: '監査ログが追加されました。',
      en: 'Audit logging was added.',
    },
    worsened: {
      ja: '監査ログが外れました。',
      en: 'Audit logging was removed.',
    },
    unchanged: {
      ja: '監査ログに変化はありません。',
      en: 'No change in audit logging.',
    },
    unknown: {
      ja: '監査ログの有無が未確認です。',
      en: 'Audit logging is unconfirmed.',
    },
  },
};

const AXIS_ORDER: AiResidualAxisKey[] = ['promptInjection', 'dataLeakage', 'toolMisuse', 'authorization', 'audit'];

export function compareAiResidual(
  beforeInput: Partial<AiProfile> | undefined,
  afterInput: Partial<AiProfile> | undefined,
  lang: Lang = 'ja',
): AiResidualResult {
  const en = lang === 'en';
  const before = normalizeAiProfile(beforeInput);
  const after = normalizeAiProfile(afterInput);
  const axes: AiResidualAxis[] = AXIS_ORDER.map((key) => {
    const beforeLevel = levelFor(key, before);
    const afterLevel = levelFor(key, after);
    const change = changeFor(beforeLevel, afterLevel);
    return {
      key,
      label: en ? AXIS_LABEL[key].en : AXIS_LABEL[key].ja,
      before: beforeLevel,
      after: afterLevel,
      change,
      reason: en ? AXIS_REASON[key][change].en : AXIS_REASON[key][change].ja,
    };
  });
  const residualRisks = axes
    .filter((axis) => axis.after === 'high' || axis.after === 'medium' || axis.after === 'unknown')
    .map((axis) => `${axis.label}: ${axis.reason}`);
  return {
    version: AI_REVIEW_VERSION,
    rulesVersion: AI_RULES_VERSION,
    before,
    after,
    axes,
    residualRisks,
    nextChecks: en
      ? [
          'Confirm that the controls you marked as present are actually in the code and configuration.',
          'Fill in the unconfirmed (“unknown”) inputs and run the comparison again.',
          'Check the current OWASP GenAI and MCP sources before relying on the result.',
        ]
      : [
          '「あり」にした対策が、実際のコード・設定に入っているかを確認する。',
          '未確認の入力（不明）を埋めてから、同じ比較をやり直す。',
          '結果を根拠にする前に、OWASP GenAI と MCP の最新資料を確認する。',
        ],
    unknowns: [...new Set([...unknownsOfAi(before, lang), ...unknownsOfAi(after, lang)])],
    limits: en
      ? 'A learning comparison that uses only the assumptions you entered. It performs no real attack or assessment and does not show percentages or guarantees. It is not a formal risk assessment or a waiver.'
      : '入力された前提だけを使う学習用の比較です。実際の攻撃・診断は行わず、百分率や安全保証を示すものではありません。正式なリスク評価や対応免除の代わりではありません。',
    sources: Object.values(SOURCES),
    checkedOn: AI_SOURCES_CHECKED_ON,
  };
}

function profileLines(profile: AiProfile, lang: Lang): string[] {
  const en = lang === 'en';
  const labels = en ? AI_PROFILE_LABELS_EN : AI_PROFILE_LABELS;
  const tri = en ? AI_TRI_LABEL_EN : AI_TRI_LABEL;
  const model = en ? AI_MODEL_HOSTING_LABEL_EN : AI_MODEL_HOSTING_LABEL;
  return (Object.keys(labels) as (keyof AiProfile)[]).map((key) => {
    const value = key === 'model' ? model[profile.model] : tri[profile[key] as Tri];
    return `${labels[key]}: ${value}`;
  });
}

export function aiReviewToMarkdown(result: AiReviewResult, lang: Lang = 'ja'): string {
  const en = lang === 'en';
  const lines: string[] = [];
  lines.push(en ? '# AI / LLM design review checklist' : '# AI・LLM システム向け設計レビューチェックリスト');
  lines.push('');
  lines.push(`${en ? 'Rules version' : 'ルール版'}: ${result.rulesVersion}`);
  lines.push(`${en ? 'Sources checked on' : '出典の確認日'}: ${result.checkedOn}`);
  lines.push('');
  lines.push(en ? '## Conditions' : '## 入力した条件');
  profileLines(result.profile, lang).forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  const labels = en ? AI_REVIEW_CATEGORY_LABEL_EN : AI_REVIEW_CATEGORY_LABEL;
  for (const category of Object.keys(labels) as AiReviewCategory[]) {
    const items = result.items.filter((item) => item.category === category);
    if (!items.length) continue;
    lines.push(`## ${labels[category]}`);
    for (const item of items) {
      lines.push(`- **${item.title}** (${item.severity})`);
      lines.push(`  - ${item.reason}`);
      lines.push(`  - ${en ? 'Impact' : '想定される影響'}: ${item.impact}`);
      lines.push(`  - ${en ? 'What to check' : '確認する内容'}: ${item.howToCheck}`);
      lines.push(`  - ${en ? 'Lessons' : '教材'}: ${item.lessons.map((slug) => lessonLabel(slug, lang)).join(', ')}`);
    }
    lines.push('');
  }
  if (result.unknowns.length) {
    lines.push(en ? `Unconfirmed inputs: ${result.unknowns.join(', ')}` : `未確認の入力: ${result.unknowns.join('、')}`);
    lines.push('');
  }
  lines.push(en ? '## Sources' : '## 出典');
  for (const source of result.sources) {
    lines.push(`- ${source.label}: ${source.url}`);
  }
  lines.push('');
  lines.push(result.limits);
  return lines.join('\n');
}

export function aiReviewToJson(result: AiReviewResult): string {
  return JSON.stringify(result, null, 2);
}

export function aiResidualToMarkdown(result: AiResidualResult, lang: Lang = 'ja'): string {
  const en = lang === 'en';
  const lines: string[] = [];
  lines.push(en ? '# AI / LLM residual risk comparison' : '# AI・LLM の残存リスク比較');
  lines.push('');
  lines.push(`${en ? 'Rules version' : 'ルール版'}: ${result.rulesVersion}`);
  lines.push(`${en ? 'Sources checked on' : '出典の確認日'}: ${result.checkedOn}`);
  lines.push('');
  lines.push('## Before');
  profileLines(result.before, lang).forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  lines.push('## After');
  profileLines(result.after, lang).forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  lines.push(en ? '## Residual risk by axis' : '## 軸ごとの残存リスク');
  for (const axis of result.axes) {
    lines.push(`- **${axis.label}**: ${axis.before} → ${axis.after} (${axis.change}) — ${axis.reason}`);
  }
  lines.push('');
  lines.push(en ? '## Remaining risk and next checks' : '## 残るリスクと次に確認すること');
  result.residualRisks.forEach((line) => lines.push(`- ${line}`));
  result.nextChecks.forEach((line) => lines.push(`- ${line}`));
  lines.push('');
  if (result.unknowns.length) {
    lines.push(en ? `Unconfirmed inputs: ${result.unknowns.join(', ')}` : `未確認の入力: ${result.unknowns.join('、')}`);
    lines.push('');
  }
  lines.push(result.limits);
  return lines.join('\n');
}

export function aiResidualToJson(result: AiResidualResult): string {
  return JSON.stringify(result, null, 2);
}
