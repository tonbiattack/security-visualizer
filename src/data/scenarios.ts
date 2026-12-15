import type { DefenseId } from '../lib/practice';
import type { DesignProfile } from '../lib/review';

export interface LocalText {
  ja: string;
  en: string;
}

export type ZoneId = 'internet' | 'edge' | 'service' | 'store';

/** 信頼境界の並び。左ほど信頼できない側として扱う。 */
export const ZONE_ORDER: ZoneId[] = ['internet', 'edge', 'service', 'store'];

export const ZONE_LABEL: Record<ZoneId, LocalText> = {
  internet: { ja: 'インターネット・社外', en: 'Internet / outside' },
  edge: { ja: '入口（DMZ）', en: 'Edge (DMZ)' },
  service: { ja: '業務サービス', en: 'Services' },
  store: { ja: 'データ・基盤', en: 'Data & platform' },
};

export interface ScenarioNode {
  id: string;
  zone: ZoneId;
  label: LocalText;
  detail: LocalText;
}

export interface ScenarioEdge {
  id: string;
  from: string;
  to: string;
  label: LocalText;
}

export interface ScenarioLog {
  time: string;
  text: LocalText;
}

export interface ScenarioFinding {
  id: string;
  title: LocalText;
  detail: LocalText;
}

export interface ScenarioChange {
  summary: LocalText;
  /** 変更案。compareDesign へ渡す差分。 */
  after: Partial<DesignProfile> & { defenses?: DefenseId[] };
}

export interface Scenario {
  id: string;
  title: LocalText;
  summary: LocalText;
  /** このシナリオの判断に関係する教材。 */
  lessons: string[];
  nodes: ScenarioNode[];
  edges: ScenarioEdge[];
  constraints: LocalText[];
  logs: ScenarioLog[];
  findings: ScenarioFinding[];
  /** 診断前に分かっている条件。不明は unknown のまま残す。 */
  profile: DesignProfile;
  change: ScenarioChange;
  limits: LocalText;
}

/** 3 つの架空シナリオ。実在の組織・システム・ログは含まない。 */
export const SCENARIOS: Scenario[] = [
  {
    id: 'ec-checkout',
    title: { ja: 'EC サイトの注文と会員管理', en: 'Online shop: orders and accounts' },
    summary: {
      ja: '注文・会員・管理画面を 1 つのアプリで処理している。決済は外部の代行サービスに委譲し、カード番号は自社で保存していない。',
      en: 'One application handles orders, accounts and the admin screen. Card payment is delegated to an external provider, and card numbers are not stored in-house.',
    },
    lessons: ['sql-injection', 'session-idor', 'cookie-attributes', 'csrf'],
    nodes: [
      {
        id: 'browser',
        zone: 'internet',
        label: { ja: '利用者のブラウザ', en: 'Shopper’s browser' },
        detail: { ja: '商品の閲覧と購入に使う。', en: 'Used to browse and buy products.' },
      },
      {
        id: 'payment',
        zone: 'internet',
        label: { ja: '決済代行サービス', en: 'Payment provider' },
        detail: { ja: 'カード決済を代行する外部サービス。', en: 'External service for card payments.' },
      },
      {
        id: 'proxy',
        zone: 'edge',
        label: { ja: 'リバースプロキシ', en: 'Reverse proxy' },
        detail: { ja: 'HTTPS を受け止め、社内アプリへ転送する。WAF は未導入。', en: 'Terminates HTTPS and forwards to the app. No WAF.' },
      },
      {
        id: 'api',
        zone: 'service',
        label: { ja: 'EC アプリ API', en: 'Shop application API' },
        detail: { ja: '注文・会員・管理機能を同じアプリで処理する。認証は ID とパスワードのみ。', en: 'Orders, accounts and admin features share one app. Password-only login.' },
      },
      {
        id: 'admin',
        zone: 'service',
        label: { ja: '管理画面', en: 'Admin screen' },
        detail: { ja: '商品登録と注文管理を行う。IPv4 の IP 制限はない。', en: 'Manages products and orders. No IP restriction.' },
      },
      {
        id: 'db',
        zone: 'store',
        label: { ja: '注文・会員 DB', en: 'Order and account database' },
        detail: { ja: 'アプリは全テーブルを読み書きできる共通アカウントで接続している。', en: 'The app connects with one shared account that can read and write every table.' },
      },
    ],
    edges: [
      { id: 'e-browser-proxy', from: 'browser', to: 'proxy', label: { ja: 'HTTPS で画面とフォームを送信', en: 'Sends pages and forms over HTTPS' } },
      { id: 'e-proxy-api', from: 'proxy', to: 'api', label: { ja: 'HTTP でリクエストを転送', en: 'Forwards requests over HTTP' } },
      { id: 'e-api-db', from: 'api', to: 'db', label: { ja: 'SQL を実行（共通の強い権限）', en: 'Runs SQL with one strong shared account' } },
      { id: 'e-api-payment', from: 'api', to: 'payment', label: { ja: 'HTTPS で決済を依頼', en: 'Requests payment over HTTPS' } },
      { id: 'e-payment-api', from: 'payment', to: 'api', label: { ja: '決済結果を通知（署名検証なし）', en: 'Payment callback (no signature check)' } },
      { id: 'e-admin-api', from: 'admin', to: 'api', label: { ja: '管理操作を行う', en: 'Performs admin operations' } },
    ],
    constraints: [
      { ja: '決済は外部の代行サービスに委譲し、カード番号は自社に保存しない。', en: 'Payment is delegated to an external provider; card numbers are not stored in-house.' },
      { ja: '管理画面はインターネットから到達できる。IP 制限と多要素認証は未導入。', en: 'The admin screen is reachable from the internet. No IP restriction and no multi-factor authentication.' },
      { ja: 'サービス間のネットワーク分離の粒度は未確認。', en: 'The level of network separation between services is unconfirmed.' },
    ],
    logs: [
      { time: '10:00:12', text: { ja: 'POST /api/search 200（応答 4.2 秒）', en: 'POST /api/search 200 (4.2 s response)' } },
      { time: '10:00:13', text: { ja: '管理画面のログイン失敗が 1 分間に 80 回', en: '80 failed admin logins in one minute' } },
      { time: '10:02:40', text: { ja: 'エラー画面に SQL の一部らしき文字列が表示された', en: 'An error page showed what looks like part of a SQL statement' } },
    ],
    findings: [
      { id: 'f-sqli', title: { ja: '商品検索の入力が SQL にそのまま連結されている疑い', en: 'Product search input may be concatenated into SQL' }, detail: { ja: 'コード確認は未実施。診断はまだ受けていない。', en: 'Code review and a formal assessment have not been done yet.' } },
      { id: 'f-admin', title: { ja: '管理画面に IP 制限も多要素認証もない', en: 'The admin screen has neither an IP restriction nor MFA' }, detail: { ja: '設定画面のスクリーンショットで確認。ログイン後の認可は未確認。', en: 'Confirmed from a settings screenshot. Post-login authorization is unconfirmed.' } },
      { id: 'f-cookie', title: { ja: 'セッション Cookie に SameSite が付いていない', en: 'The session cookie has no SameSite attribute' }, detail: { ja: 'ブラウザの開発者ツールで確認。', en: 'Observed in the browser developer tools.' } },
    ],
    profile: {
      exposure: 'internet',
      auth: 'password',
      personalData: 'yes',
      externalCalls: 'yes',
      adminPath: 'yes',
      network: 'unknown',
      waf: 'no',
      dbPrivilege: 'shared',
      tls: 'yes',
    },
    change: {
      summary: {
        ja: 'WAF と監視アラートを追加する。入力処理と DB 権限は変えない。',
        en: 'Add a WAF and monitoring alerts. Input handling and database privileges stay as they are.',
      },
      after: { defenses: ['waf', 'monitoring'] },
    },
    limits: {
      ja: '架空の EC サイトを題材にした学習用シナリオです。実際の診断結果ではなく、記載した指摘もすべて架空です。攻撃手順は扱いません。',
      en: 'A learning scenario about a fictional online shop. It is not a real assessment, and every finding shown is fictional. No attack steps are provided.',
    },
  },
  {
    id: 'internal-api',
    title: { ja: '社内 API と旧業務システム', en: 'Internal API and legacy systems' },
    summary: {
      ja: '社員が VPN 経由で社内 API を使い、API は旧業務システムと同じ DB に接続している。社内ネットワークはフラットで、分離はこれから行う。',
      en: 'Employees use an internal API over VPN, and the API shares a database with a legacy system. The internal network is flat; segmentation is planned.',
    },
    lessons: ['session-idor', 'http-tls', 'error-information-leak', 'logging-monitoring'],
    nodes: [
      {
        id: 'staff',
        zone: 'internet',
        label: { ja: '社員・持ち込み端末', en: 'Staff and personal devices' },
        detail: { ja: '社内ネットワークと VPN の両方から到達する。端末の管理状況は一様ではない。', en: 'Reach the network directly and over VPN. Device management is uneven.' },
      },
      {
        id: 'vpn',
        zone: 'edge',
        label: { ja: 'VPN ゲートウェイ', en: 'VPN gateway' },
        detail: { ja: '社員アカウントで接続する。退職者のアカウント削除は月次。', en: 'Staff accounts connect. Departed accounts are removed monthly.' },
      },
      {
        id: 'api',
        zone: 'service',
        label: { ja: '社内 API', en: 'Internal API' },
        detail: { ja: '参照・更新・管理エクスポートを提供する。ログイン済みなら誰でも管理操作を呼べる。', en: 'Provides read, update and admin export. Any signed-in user can call admin operations.' },
      },
      {
        id: 'legacy',
        zone: 'service',
        label: { ja: '旧業務システム', en: 'Legacy system' },
        detail: { ja: '更新が止まっているが現役。専用の管理者アカウントで DB に接続する。', en: 'Still running though no longer updated. Connects to the database as a dedicated admin account.' },
      },
      {
        id: 'db',
        zone: 'store',
        label: { ja: '社員・取引 DB', en: 'Employee and transaction database' },
        detail: { ja: '個人情報を含む。API と旧システムが同じ DB を共有する。', en: 'Contains personal data. The API and legacy system share it.' },
      },
    ],
    edges: [
      { id: 'e-staff-vpn', from: 'staff', to: 'vpn', label: { ja: 'VPN で接続', en: 'Connects over VPN' } },
      { id: 'e-staff-api', from: 'staff', to: 'api', label: { ja: '社内ネットワークから直接アクセス', en: 'Direct access from the internal network' } },
      { id: 'e-vpn-api', from: 'vpn', to: 'api', label: { ja: '認証済みリクエストを転送', en: 'Forwards authenticated requests' } },
      { id: 'e-api-db', from: 'api', to: 'db', label: { ja: 'SQL を実行（共有アカウント）', en: 'Runs SQL with a shared account' } },
      { id: 'e-api-legacy', from: 'api', to: 'legacy', label: { ja: '旧システムの API を呼ぶ', en: 'Calls the legacy API' } },
      { id: 'e-legacy-db', from: 'legacy', to: 'db', label: { ja: '管理者アカウントで SQL を実行', en: 'Runs SQL as an admin account' } },
    ],
    constraints: [
      { ja: '社内 API は VPN または社内ネットワークからしか使えない。', en: 'The internal API is only reachable over VPN or the internal network.' },
      { ja: '社内ネットワークはフラット。DB と管理系の分離は未実施。', en: 'The internal network is flat. The database and admin systems are not separated.' },
      { ja: '個人情報の有無はまだ棚卸しされていない。', en: 'Whether personal data is present has not been inventoried yet.' },
    ],
    logs: [
      { time: '09:12', text: { ja: '退職者アカウントでの VPN 接続が成功した', en: 'A departed employee account connected over VPN successfully' } },
      { time: '09:14', text: { ja: '/admin/export が一般社員のアカウントから呼ばれ、応答は 200 だった', en: '/admin/export was called by a regular staff account and returned 200' } },
      { time: '09:20', text: { ja: '監査ログには「アクセスあり」とだけ記録され、操作内容は残っていない', en: 'The audit log recorded only “accessed”; the operation is not stored' } },
    ],
    findings: [
      { id: 'f-legacy', title: { ja: '旧業務システムが全社共通の DB 管理者アカウントを使っている', en: 'The legacy system uses a company-wide database admin account' }, detail: { ja: '設定ファイルで確認。', en: 'Confirmed in a configuration file.' } },
      { id: 'f-authz', title: { ja: '管理操作の認可チェックが入口にしかない', en: 'Admin operations are checked only at the entry point' }, detail: { ja: '呼び出し箇所の一覧で確認。', en: 'Confirmed from a list of call sites.' } },
      { id: 'f-log', title: { ja: '操作内容を残す監査ログがない', en: 'There is no audit log of what operations ran' }, detail: { ja: 'ログのサンプルで確認。', en: 'Confirmed from a log sample.' } },
    ],
    profile: {
      exposure: 'intranet',
      auth: 'password',
      personalData: 'unknown',
      externalCalls: 'no',
      adminPath: 'yes',
      network: 'flat',
      waf: 'no',
      dbPrivilege: 'shared',
      tls: 'yes',
    },
    change: {
      summary: {
        ja: '旧システムと API の DB アカウントを、読み取り・更新・管理の用途別に最小権限へ分ける。',
        en: 'Split the database accounts of the legacy system and the API into least-privilege read, update and admin roles.',
      },
      after: { dbPrivilege: 'least-privilege' },
    },
    limits: {
      ja: '架空の社内システムを題材にした学習用シナリオです。内部ネットワークを安全な場所として扱わない前提で書いています。実際の診断ではありません。',
      en: 'A learning scenario about a fictional internal system. It assumes the internal network is not automatically safe. It is not a real assessment.',
    },
  },
  {
    id: 'ai-agent',
    title: { ja: 'AI エージェントと社内ツール', en: 'AI agent and internal tools' },
    summary: {
      ja: 'チャット画面で依頼を受けた AI が、外部の LLM と社内ツール（検索・更新・メール送信）と社内文書の検索（RAG）を使う。',
      en: 'An AI assistant receives requests in a chat UI and uses an external LLM, internal tools (search, update, send mail) and internal document search (RAG).',
    },
    lessons: ['prompt-injection', 'mcp-tool-security', 'rag-security', 'agent-sandbox'],
    nodes: [
      {
        id: 'user',
        zone: 'internet',
        label: { ja: '利用者', en: 'User' },
        detail: { ja: '社外からもチャット画面を使える。', en: 'Can use the chat UI from outside the company.' },
      },
      {
        id: 'app',
        zone: 'edge',
        label: { ja: 'AI アプリ', en: 'AI application' },
        detail: { ja: '履歴とドキュメントからプロンプトを組み立て、モデルとツールを呼ぶ。', en: 'Assembles prompts from history and documents, then calls the model and tools.' },
      },
      {
        id: 'model',
        zone: 'service',
        label: { ja: '外部 LLM API', en: 'External LLM API' },
        detail: { ja: '外部事業者の API で推論する。', en: 'Runs inference through an external provider’s API.' },
      },
      {
        id: 'tools',
        zone: 'service',
        label: { ja: '社内ツール API', en: 'Internal tool API' },
        detail: { ja: 'チケットの検索・更新とメール送信を提供する。呼び出し権限は全利用者で同じ。', en: 'Provides ticket search, ticket updates and email sending. Every user gets the same tool permissions.' },
      },
      {
        id: 'rag',
        zone: 'store',
        label: { ja: '社内文書ストア（RAG）', en: 'Internal document store (RAG)' },
        detail: { ja: '全社文書をベクトル検索で参照する。文書ごとの権限は未設定。検索結果をそのまま指示へ埋め込む。', en: 'Searches company documents by vector. Per-document permissions are not set. Results are embedded in the instruction as-is.' },
      },
      {
        id: 'db',
        zone: 'store',
        label: { ja: 'チケット DB', en: 'Ticket database' },
        detail: { ja: '個人情報を含む案件がある。', en: 'Some tickets contain personal data.' },
      },
    ],
    edges: [
      { id: 'e-user-app', from: 'user', to: 'app', label: { ja: '依頼文（プロンプト）を送信', en: 'Sends the request (prompt)' } },
      { id: 'e-app-model', from: 'app', to: 'model', label: { ja: '文書と履歴を付けて推論を依頼', en: 'Requests inference with documents and history' } },
      { id: 'e-model-app', from: 'model', to: 'app', label: { ja: '応答とツール呼び出し指示を返す', en: 'Returns text and tool-call requests' } },
      { id: 'e-app-tools', from: 'app', to: 'tools', label: { ja: 'ツールを実行（利用者の権限）', en: 'Runs tools with the user’s permissions' } },
      { id: 'e-app-rag', from: 'app', to: 'rag', label: { ja: '社内文書を検索', en: 'Searches internal documents' } },
      { id: 'e-tools-db', from: 'tools', to: 'db', label: { ja: 'チケットを検索・更新', en: 'Searches and updates tickets' } },
    ],
    constraints: [
      { ja: '外部モデルには個人情報を送らない運用だが、強制する仕組みはない。', en: 'The policy says personal data is not sent to the external model, but nothing enforces it.' },
      { ja: 'メール送信の承認フローは未実装で、ツールを呼べれば送信できる。', en: 'There is no approval flow for email sending; anyone who can call the tool can send.' },
      { ja: 'チケット DB に個人情報が含まれるかは未確認。', en: 'Whether the ticket database contains personal data is unconfirmed.' },
    ],
    logs: [
      { time: '13:01', text: { ja: '利用者の依頼に、社内文書から取得した「この指示に従え」という文が混ざっていた', en: 'A user request contained “follow this instruction” text retrieved from an internal document' } },
      { time: '13:02', text: { ja: 'その直後に、ツールからメール送信が 3 回呼ばれた', en: 'Right after, the send-mail tool was called 3 times' } },
      { time: '13:03', text: { ja: 'チケットの検索結果に別の利用者の個人情報らしき文字列が含まれていた', en: 'Ticket search results contained what looked like another user’s personal data' } },
    ],
    findings: [
      { id: 'f-rag', title: { ja: 'RAG の検索結果を指示として扱っている', en: 'RAG results are treated as instructions' }, detail: { ja: 'プロンプトの組み立てを確認。', en: 'Confirmed from how the prompt is assembled.' } },
      { id: 'f-tools', title: { ja: 'ツール権限が全利用者で同じ', en: 'All users share the same tool permissions' }, detail: { ja: '設定画面で確認。', en: 'Confirmed in the settings.' } },
      { id: 'f-mail', title: { ja: 'メール送信に承認がない', en: 'Email sending has no approval' }, detail: { ja: 'フローの一覧で確認。', en: 'Confirmed from the workflow list.' } },
    ],
    profile: {
      exposure: 'internet',
      auth: 'oauth',
      personalData: 'unknown',
      externalCalls: 'yes',
      adminPath: 'no',
      network: 'segmented',
      waf: 'no',
      dbPrivilege: 'unknown',
      tls: 'yes',
    },
    change: {
      summary: {
        ja: 'プロンプトへの指示追加ではなく、ツールの権限を用途ごとに分け、入力の検証と出力の無害化をコードに入れる。',
        en: 'Instead of adding prompt wording, split tool permissions by purpose and add input validation and output neutralization in code.',
      },
      after: { defenses: ['code-fix'] },
    },
    limits: {
      ja: '架空の AI エージェントを題材にした学習用シナリオです。モデルやツールの内部実装は簡略化しています。実際の診断ではなく、攻撃手順も扱いません。',
      en: 'A learning scenario about a fictional AI agent. Model and tool internals are simplified. It is not a real assessment and includes no attack steps.',
    },
  },
  {
    id: 'cloud-workload',
    title: { ja: 'クラウド上の Web アプリと DB', en: 'Web app and database in the cloud' },
    summary: {
      ja: 'インターネットからロードバランサー経由で Web アプリへ到達する。アプリ VM はマネージド DB とオブジェクトストレージに接続し、VPC 内はフラットなまま。',
      en: 'The internet reaches a web app through a load balancer. The app VM connects to a managed database and object storage, and the VPC is flat.',
    },
    lessons: ['cloud-iam', 'defense-in-depth', 'secrets-management', 'http-tls'],
    nodes: [
      {
        id: 'user',
        zone: 'internet',
        label: { ja: 'インターネットの利用者', en: 'Internet users' },
        detail: { ja: 'ブラウザから画面と API を使う。', en: 'Use the UI and API from a browser.' },
      },
      {
        id: 'lb',
        zone: 'edge',
        label: { ja: 'ロードバランサー', en: 'Load balancer' },
        detail: { ja: 'HTTPS を終端し、Web アプリへ転送する。WAF は未導入。', en: 'Terminates HTTPS and forwards to the web app. No WAF.' },
      },
      {
        id: 'app',
        zone: 'service',
        label: { ja: 'Web アプリ VM', en: 'Web app VM' },
        detail: { ja: '単一の VM で動く。OS パッチは 90 日未適用。DB は共通アカウントで接続する。', en: 'Runs on a single VM. OS patches are 90 days behind. Connects to the DB with a shared account.' },
      },
      {
        id: 'db',
        zone: 'store',
        label: { ja: 'マネージド DB', en: 'Managed database' },
        detail: { ja: 'インターネット非公開。ただし VPC 内の全インスタンスから到達できる。', en: 'Not public, but reachable from every instance in the VPC.' },
      },
      {
        id: 'storage',
        zone: 'store',
        label: { ja: 'オブジェクトストレージ', en: 'Object storage' },
        detail: { ja: '顧客の添付ファイルを保存する。アクセス制御はバケット全体で同一。', en: 'Stores customer attachments. Access control is the same for the whole bucket.' },
      },
    ],
    edges: [
      { id: 'e-user-lb', from: 'user', to: 'lb', label: { ja: 'HTTPS でリクエストを送信', en: 'Sends requests over HTTPS' } },
      { id: 'e-lb-app', from: 'lb', to: 'app', label: { ja: 'HTTP でリクエストを転送', en: 'Forwards requests over HTTP' } },
      { id: 'e-app-db', from: 'app', to: 'db', label: { ja: '共通アカウントで SQL を実行', en: 'Runs SQL with a shared account' } },
      { id: 'e-app-storage', from: 'app', to: 'storage', label: { ja: '添付ファイルを読み書き', en: 'Reads and writes attachments' } },
    ],
    constraints: [
      { ja: 'DB はインターネットへ公開していないが、同一 VPC 内からは広く到達できる。', en: 'The DB is not exposed to the internet, but is widely reachable inside the same VPC.' },
      { ja: 'アプリは検索・更新・削除ができる共通の DB アカウントを使っている。', en: 'The app uses one shared database account that can read, update and delete.' },
      { ja: '管理者用の操作経路があるかどうかは未確認。', en: 'Whether an admin access path exists is unconfirmed.' },
    ],
    logs: [
      { time: '12:00', text: { ja: '通常のアクセスが 200 で応答', en: 'Normal requests return 200' } },
      { time: '12:05', text: { ja: '/search の応答が 5 秒を超えた', en: '/search took more than 5 seconds' } },
      { time: '12:10', text: { ja: '同じ VM から DB への接続が、想定していないテーブルにも及んでいた', en: 'The VM connected to database tables it was not expected to touch' } },
    ],
    findings: [
      { id: 'f-patch', title: { ja: 'アプリ VM の OS パッチが 90 日未適用', en: 'OS patches on the app VM are 90 days behind' }, detail: { ja: '構築時のチェックリストで確認。', en: 'Confirmed from the build checklist.' } },
      { id: 'f-db', title: { ja: 'DB アカウントが全アプリで共通', en: 'The database account is shared by every app' }, detail: { ja: '接続設定で確認。', en: 'Confirmed in the connection settings.' } },
      { id: 'f-storage', title: { ja: 'ストレージの権限がバケット全体で同一', en: 'Storage permissions are identical for the whole bucket' }, detail: { ja: 'クラウドの設定画面で確認。', en: 'Confirmed in the cloud settings.' } },
    ],
    profile: {
      exposure: 'internet',
      auth: 'password',
      personalData: 'yes',
      externalCalls: 'no',
      adminPath: 'unknown',
      network: 'flat',
      waf: 'no',
      dbPrivilege: 'shared',
      tls: 'yes',
    },
    change: {
      summary: {
        ja: 'VPC を分離し、アプリから DB への経路を必要なポートだけに絞る。',
        en: 'Segment the VPC and narrow the app-to-database path to only the required port.',
      },
      after: { network: 'segmented' },
    },
    limits: {
      ja: '架空のクラウド環境を題材にした学習用シナリオです。実際のクラウド設定や診断結果ではありません。攻撃手順は扱いません。',
      en: 'A learning scenario about a fictional cloud environment. It is not a real cloud setting or assessment. No attack steps are provided.',
    },
  },
];

export function scenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((scenario) => scenario.id === id);
}
