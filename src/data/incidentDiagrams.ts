import type { Localized } from './cases.ts';
import { EXTRA_INCIDENT_DIAGRAMS } from './incidentDiagramsExtra.ts';

/**
 * 実在事故の構成図データ。
 *
 * 公開資料から確認できる範囲だけを図にします。各ノード・関係には証拠の状態と
 * 一次資料の URL を持たせ、不明な点は unknown として明示します。
 * 教材用の仮想モデルは model として区別し、実在事故の図には原則として使いません。
 */
export type DiagramEvidence = 'confirmed' | 'read' | 'unknown' | 'model';

export type DiagramNodeKind = 'actor' | 'system' | 'data' | 'impact' | 'unknown';

export interface DiagramNode {
  id: string;
  label: Localized;
  detail: Localized;
  kind: DiagramNodeKind;
  evidence: DiagramEvidence;
  sourceUrls: string[];
}

export interface DiagramLink {
  from: string;
  to: string;
  label: Localized;
  evidence: DiagramEvidence;
  sourceUrls: string[];
  /** 組織・委託先などの信頼境界をまたぐ関係か。 */
  boundary?: boolean;
}

export interface DiagramLayer {
  id: string;
  label: Localized;
  nodeIds: string[];
}

export interface IncidentDiagram {
  title: Localized;
  summary: Localized;
  layers: DiagramLayer[];
  nodes: DiagramNode[];
  links: DiagramLink[];
  impact: Localized;
  unknown: Localized;
}

export const DIAGRAM_EVIDENCE_ORDER: DiagramEvidence[] = ['confirmed', 'read', 'unknown', 'model'];

export const DIAGRAM_EVIDENCE_LABELS: Record<DiagramEvidence, Localized> = {
  confirmed: { ja: '確認済み', en: 'Confirmed' },
  read: { ja: '資料から読み取れる範囲', en: 'Read from source' },
  unknown: { ja: '不明', en: 'Unknown' },
  model: { ja: '教材用の仮想モデル', en: 'Teaching model' },
};

export const DIAGRAM_NODE_KIND_LABELS: Record<DiagramNodeKind, Localized> = {
  actor: { ja: '主体', en: 'Actor' },
  system: { ja: 'システム', en: 'System' },
  data: { ja: 'データ', en: 'Data' },
  impact: { ja: '影響', en: 'Impact' },
  unknown: { ja: '不明', en: 'Unknown' },
};

const ONE_PASSWORD_SOURCE = 'https://1password.com/blog/update-on-nov-2026-security-incident';
const SMARTHR_SOURCE = 'https://smarthr.co.jp/news/info/20261117/';
const NOTION_SOURCE =
  'https://www.notion.com/ja/security/advisories/security-incident-involving-a-third-party-ai-vendor';
const PLAID_SOURCE = 'https://plaid.co.jp/news/20261120/';

export const INCIDENT_DIAGRAMS: Record<string, IncidentDiagram> = {
  ...EXTRA_INCIDENT_DIAGRAMS,
  '1password-github': {
    title: {
      ja: '1Password のバックエンド侵害（2026-11）',
      en: '1Password backend incident (November 2026)',
    },
    summary: {
      ja: '従業員の GitHub アカウント侵害から、配布経路と CI/CD を経て顧客の管理データに到達したとされる構成です。',
      en: 'A structure in which a compromised employee GitHub account led through delivery paths and CI/CD to customer administrative data.',
    },
    layers: [
      { id: 'entry', label: { ja: '入口・起点', en: 'Entry and origin' }, nodeIds: ['initial', 'attacker'] },
      { id: 'github', label: { ja: '開発者のアカウント', en: 'Developer account' }, nodeIds: ['github'] },
      {
        id: 'delivery',
        label: { ja: '配布・実行環境', en: 'Delivery and runtime' },
        nodeIds: ['source', 'cicd', 'backend'],
      },
      { id: 'data', label: { ja: '顧客データ', en: 'Customer data' }, nodeIds: ['admin-data', 'vault'] },
    ],
    nodes: [
      {
        id: 'initial',
        label: { ja: '初期侵入経路', en: 'Initial access path' },
        detail: {
          ja: '公表資料では未確認。RCA は調査完了後に公表予定とされています。',
          en: 'Not confirmed in the published material. A root cause analysis is promised after the investigation.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
      {
        id: 'attacker',
        label: { ja: '第三者（攻撃者）', en: 'Third party (attacker)' },
        detail: {
          ja: '従業員の企業向け GitHub アカウントへのアクセスを取得しました。',
          en: 'Gained access to an employee’s corporate GitHub account.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        id: 'github',
        label: { ja: '従業員の企業向け GitHub アカウント', en: 'Employee corporate GitHub account' },
        detail: {
          ja: 'ソースコードの閲覧、バックエンドへの悪意あるコードの push、CI/CD へのアクセスに使われました。',
          en: 'Used to read source code, push malicious code to backend services and access CI/CD.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        id: 'source',
        label: { ja: 'ソースコード', en: 'Source code' },
        detail: {
          ja: '攻撃者が閲覧したと公表されています。',
          en: 'Published as accessed by the attacker.',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        id: 'cicd',
        label: { ja: 'CI/CD', en: 'CI/CD' },
        detail: {
          ja: '攻撃者がアクセスを取得したと公表されています。',
          en: 'Published as accessed by the attacker.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        id: 'backend',
        label: { ja: 'バックエンドサービス', en: 'Backend services' },
        detail: {
          ja: '悪意あるコードが push され、顧客の管理データがダウンロードされました。',
          en: 'Malicious code was pushed and administrative customer data was downloaded.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        id: 'admin-data',
        label: { ja: '顧客の管理データ', en: 'Administrative customer data' },
        detail: {
          ja: '一部ユーザーのアカウント記録。氏名・メールアドレス、アカウント識別子、作成日時・最終ログイン日時、公開鍵、SRP パラメータ、招待・復旧メールのトークン、非秘密のメタデータ。',
          en: 'Account records for a subset of users: names and email addresses, account identifiers, creation and last sign-in times, public keys, SRP parameters, invitation and recovery email tokens, and non-secret metadata.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        id: 'vault',
        label: { ja: '保管庫データ・秘密鍵・復旧キー', en: 'Vault contents, secret keys and recovery keys' },
        detail: {
          ja: '影響を受けていないと公表されています。',
          en: 'Published as not affected.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
    ],
    links: [
      {
        from: 'initial',
        to: 'attacker',
        label: { ja: '初期侵入の詳細は未確認', en: 'Initial access details unconfirmed' },
        evidence: 'unknown',
        sourceUrls: [],
      },
      {
        from: 'attacker',
        to: 'github',
        label: { ja: 'アクセスを取得', en: 'Gained access' },
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
        boundary: true,
      },
      {
        from: 'github',
        to: 'source',
        label: { ja: 'ソースコードを閲覧', en: 'Read source code' },
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        from: 'github',
        to: 'cicd',
        label: { ja: 'CI/CD へアクセス', en: 'Accessed CI/CD' },
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        from: 'github',
        to: 'backend',
        label: { ja: '悪意あるコードを push', en: 'Pushed malicious code' },
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
        boundary: true,
      },
      {
        from: 'backend',
        to: 'admin-data',
        label: { ja: '管理データをダウンロード', en: 'Downloaded administrative data' },
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
      {
        from: 'backend',
        to: 'vault',
        label: { ja: '影響なし', en: 'Not affected' },
        evidence: 'confirmed',
        sourceUrls: [ONE_PASSWORD_SOURCE],
      },
    ],
    impact: {
      ja: '一部ユーザーのアカウント記録。保管庫の中身・秘密鍵・復旧キーは影響を受けていません。',
      en: 'Account records for a subset of users. Vault contents, secret keys and recovery keys were not affected.',
    },
    unknown: {
      ja: '初期侵入経路の詳細、攻撃者の特定、RCA は未公表です。',
      en: 'The initial access path, attacker attribution and root cause analysis are not published.',
    },
  },

  'smarthr-notion-ai': {
    title: {
      ja: 'SmartHR / Notion AI の再委託先侵害（2026-11）',
      en: 'SmartHR / Notion AI subprocessor incident (November 2026)',
    },
    summary: {
      ja: 'SmartHR の役職員が使う Notion AI の再委託先 Fireworks AI で不正アクセスがあり、チャット記録の一部が流出した可能性がある構成です。',
      en: 'A structure in which unauthorised access at Fireworks AI, a subprocessor of Notion AI used by SmartHR staff, may have exposed some chat records.',
    },
    layers: [
      { id: 'org', label: { ja: '利用組織', en: 'Using organization' }, nodeIds: ['staff'] },
      { id: 'notion', label: { ja: 'クラウドサービス', en: 'Cloud service' }, nodeIds: ['notion-ai'] },
      { id: 'subprocessor', label: { ja: '再委託先', en: 'Subprocessor' }, nodeIds: ['fireworks'] },
      {
        id: 'impact',
        label: { ja: '侵害・影響', en: 'Intrusion and impact' },
        nodeIds: ['attacker', 'chat-records', 'unknown-scope'],
      },
    ],
    nodes: [
      {
        id: 'staff',
        label: { ja: 'SmartHR の役職員', en: 'SmartHR staff' },
        detail: {
          ja: 'Notion AI にテキストを入力し、AI の返答を受け取っていました。',
          en: 'Entered text into Notion AI and received AI responses.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE],
      },
      {
        id: 'notion-ai',
        label: { ja: 'Notion AI', en: 'Notion AI' },
        detail: {
          ja: 'Notion の AI 機能。Notion のシステム自体への侵害ではないと説明されています。',
          en: 'Notion’s AI feature. Notion states this was not a compromise of its own systems.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE, NOTION_SOURCE],
      },
      {
        id: 'fireworks',
        label: { ja: 'Fireworks AI（Notion の委託先）', en: 'Fireworks AI (Notion subprocessor)' },
        detail: {
          ja: 'Notion AI の再委託先。第三者による不正アクセスを受けました。',
          en: 'Subprocessor for Notion AI. Suffered unauthorised access by a third party.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE, NOTION_SOURCE],
      },
      {
        id: 'attacker',
        label: { ja: '第三者', en: 'Third party' },
        detail: {
          ja: 'Fireworks AI への不正アクセスを行ったと公表されています。',
          en: 'Published as having gained unauthorised access to Fireworks AI.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE],
      },
      {
        id: 'chat-records',
        label: { ja: 'Notion AI のチャット記録の一部', en: 'Some Notion AI chat records' },
        detail: {
          ja: '役職員が入力したテキストと AI の返答の一部（2026-10-06〜10-24）。外部に流出した可能性があります。',
          en: 'Parts of text entered by staff and AI responses (6–24 October 2026). May have leaked externally.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE],
      },
      {
        id: 'unknown-scope',
        label: { ja: '漏えいした記録の具体的内容・影響範囲', en: 'Specific content and scope of leaked records' },
        detail: {
          ja: '第 1 報時点では調査中。悪用の有無も未公表です。',
          en: 'Under investigation at the time of the first report. Misuse is not published.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    links: [
      {
        from: 'staff',
        to: 'notion-ai',
        label: { ja: '入力テキストと AI の返答', en: 'Entered text and AI responses' },
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE],
      },
      {
        from: 'notion-ai',
        to: 'fireworks',
        label: { ja: 'AI 機能の再委託', en: 'AI feature subcontracted' },
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE, NOTION_SOURCE],
        boundary: true,
      },
      {
        from: 'fireworks',
        to: 'attacker',
        label: { ja: '第三者による不正アクセス', en: 'Unauthorised third-party access' },
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE],
      },
      {
        from: 'attacker',
        to: 'chat-records',
        label: { ja: '一部が外部に流出した可能性', en: 'Some records may have leaked' },
        evidence: 'confirmed',
        sourceUrls: [SMARTHR_SOURCE],
      },
      {
        from: 'attacker',
        to: 'unknown-scope',
        label: { ja: '具体的内容・影響範囲は調査中', en: 'Content and scope under investigation' },
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    impact: {
      ja: 'Notion AI のチャット記録の一部（入力テキストと AI の返答、2026-10-06〜10-24）。件数・範囲は第 1 報時点で調査中です。',
      en: 'Some Notion AI chat records: entered text and AI responses from 6–24 October 2026. The count and scope were under investigation in the first report.',
    },
    unknown: {
      ja: '漏えいした記録の具体的内容・影響範囲、悪用の有無は未公表です。',
      en: 'The specific content and scope of leaked records, and whether they were misused, are not published.',
    },
  },

  'plaid-karte': {
    title: {
      ja: 'プレイド KARTE の不正アクセス（2026-11）',
      en: 'PLAID KARTE unauthorised access (November 2026)',
    },
    summary: {
      ja: '公開経路の内部処理の脆弱性からデータと認証情報が取得され、管理画面への不正アクセスにつながったとされる構成です。',
      en: 'A structure in which a vulnerability in internal processing on a public path led to data and credential theft and unauthorised admin-console access.',
    },
    layers: [
      {
        id: 'entry',
        label: { ja: '接点', en: 'Entry points' },
        nodeIds: ['end-user', 'customer'],
      },
      { id: 'public', label: { ja: 'KARTE 公開経路', en: 'KARTE public path' }, nodeIds: ['public-path'] },
      {
        id: 'internal',
        label: { ja: '内部処理・保存', en: 'Internal processing and storage' },
        nodeIds: ['internal', 'contract-data'],
      },
      {
        id: 'data',
        label: { ja: '取得された情報', en: 'Obtained information' },
        nodeIds: ['linked-data', 'analytics', 'cache', 'credentials'],
      },
      {
        id: 'impact',
        label: { ja: '影響・悪用', en: 'Impact and misuse' },
        nodeIds: ['admin-console', 'external-services'],
      },
    ],
    nodes: [
      {
        id: 'end-user',
        label: { ja: 'エンドユーザー', en: 'End user' },
        detail: {
          ja: '企業のウェブサイトやアプリを利用する人。',
          en: 'A person using a company’s website or app.',
        },
        kind: 'actor',
        evidence: 'read',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'customer',
        label: { ja: 'KARTE 利用企業', en: 'KARTE customer company' },
        detail: {
          ja: 'KARTE に自社データを連携し、サイト・アプリに KARTE を組み込みます。',
          en: 'Links its data into KARTE and embeds KARTE in its sites and apps.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'public-path',
        label: { ja: 'KARTE 公開経路', en: 'KARTE public path' },
        detail: {
          ja: '公開経路の一部の内部処理に脆弱性があり、悪用されました。脆弱性の種類は非公表です。',
          en: 'A vulnerability in internal processing on part of a public path was exploited. The vulnerability type is not disclosed.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'internal',
        label: { ja: 'KARTE 内部処理', en: 'KARTE internal processing' },
        detail: {
          ja: '公開経路の内部処理。データ取得と認証情報の取得に至りました。',
          en: 'Internal processing on the public path. Data and credentials were obtained.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'contract-data',
        label: { ja: '契約終了後の残存データ', en: 'Data retained after contract end' },
        detail: {
          ja: '契約終了後に削除されるべき情報が、人的運用・管理の不備で残っていました。',
          en: 'Information that should have been deleted after contract end remained due to operational and management failures.',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'linked-data',
        label: { ja: '連携データ', en: 'Linked data' },
        detail: {
          ja: 'KARTE に連携されたデータ（570 社分）。',
          en: 'Data linked into KARTE (570 companies).',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'analytics',
        label: { ja: 'エンドユーザーの解析データ', en: 'End-user analytics data' },
        detail: {
          ja: 'サイト閲覧・ボタンクリックなどの記録（487 社分）。',
          en: 'Records such as site views and button clicks (487 companies).',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'cache',
        label: { ja: 'キャッシュデータ（漏えい有無は不明）', en: 'Cached data (leak status unknown)' },
        detail: {
          ja: '最大 409 社分（推定）。漏えいの有無は判別できないと公表されています。',
          en: 'Up to 409 companies (estimate). The company says it cannot determine whether it was taken.',
        },
        kind: 'data',
        evidence: 'unknown',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'credentials',
        label: { ja: '外部サービス連携の認証情報', en: 'Credentials for external integrations' },
        detail: {
          ja: '754 社分。取得された認証情報は管理画面への不正アクセスに使われました。',
          en: 'For 754 companies. Stolen credentials were used to access the admin console.',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'admin-console',
        label: { ja: 'KARTE 管理画面', en: 'KARTE admin console' },
        detail: {
          ja: '取得した認証情報を使って不正アクセスされました。',
          en: 'Accessed without authorisation using the stolen credentials.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        id: 'external-services',
        label: { ja: '外部サービス連携', en: 'External service integrations' },
        detail: {
          ja: '認証情報が取得された外部サービス。',
          en: 'External services whose credentials were obtained.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
    ],
    links: [
      {
        from: 'end-user',
        to: 'public-path',
        label: { ja: 'サイト・アプリの行動記録', en: 'Site and app activity records' },
        evidence: 'read',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'customer',
        to: 'public-path',
        label: { ja: '自社データを連携', en: 'Links its data' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
        boundary: true,
      },
      {
        from: 'public-path',
        to: 'internal',
        label: { ja: '内部処理の脆弱性を悪用', en: 'Exploited internal-processing vulnerability' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'internal',
        to: 'contract-data',
        label: { ja: '削除されず残存', en: 'Retained instead of deleted' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'internal',
        to: 'linked-data',
        label: { ja: '取得', en: 'Obtained' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'internal',
        to: 'analytics',
        label: { ja: '取得', en: 'Obtained' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'internal',
        to: 'cache',
        label: { ja: '取得の有無は判別不能', en: 'Whether it was taken is unknown' },
        evidence: 'unknown',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'internal',
        to: 'credentials',
        label: { ja: '取得', en: 'Obtained' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'credentials',
        to: 'admin-console',
        label: { ja: '認証情報を使用', en: 'Used credentials' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
      },
      {
        from: 'credentials',
        to: 'external-services',
        label: { ja: '連携に使用', en: 'Used for integrations' },
        evidence: 'confirmed',
        sourceUrls: [PLAID_SOURCE],
        boundary: true,
      },
    ],
    impact: {
      ja: 'KARTE に連携されたデータ 570 社分、エンドユーザーの解析データ 487 社分、キャッシュデータ 409 社分（推定最大）、外部サービス連携の認証情報 754 社分。プレイド自身のメールアドレス 79,249 件と連絡先情報 45,816 件。',
      en: 'Data linked into KARTE for 570 companies, end-user analytics data for 487 companies, cached data for up to 409 companies, and credentials for 754 companies’ external integrations. PLAID’s own records: 79,249 email addresses and 45,816 contact records.',
    },
    unknown: {
      ja: '脆弱性の技術的な詳細、攻撃者の特定、取得されたデータの悪用状況。キャッシュデータは漏えいの有無を判別できないとされています。',
      en: 'The technical details of the vulnerability, attacker attribution and any misuse of the data. For cached data, the company says it cannot tell what was or was not taken.',
    },
  },
};
