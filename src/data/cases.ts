/**
 * 事故ケースのデータ。
 *
 * 2 種類を明確に分けています。
 * 1. REAL_INCIDENTS: 企業・組織の公式発表や一次資料で確認できる実在の事故。組織名・日付・出典を明記する。
 * 2. CASE_STUDIES: 公的な資料で一般に説明されている「型」をまとめた一般化シナリオ。実在の個別事故ではない。
 *
 * ルール:
 * - 実在事例は、確認できた事実と不明な事項を分けて書き、原因を推測で断定しない。
 * - 発生・検知・公表・最終確認の日付を区別する。不明な日付は書かない。
 * - 攻撃手順・再現コード・漏えいデータそのものは載せない。
 * - 出典は一次資料（企業・ベンダー・当局の発表）を必須とし、日付と URL を記録する。
 * - 英語は同じ事実関係を保ち、断定を強めない。
 */

import { INCIDENT_DIAGRAMS, type IncidentDiagram } from './incidentDiagrams.ts';
import { EXTRA_INCIDENTS } from './casesExtra.ts';
import { HISTORY_INCIDENTS } from './casesHistory.ts';
import {
  INCIDENT_LESSON_TAG_LINKS,
  type IncidentLessonTagLink,
} from './incidentLessonTags.ts';

export type Localized = { ja: string; en: string };

export type IncidentKind =
  | 'cloud'
  | 'supply-chain'
  | 'ci-cd'
  | 'ai-vendor'
  | 'test-environment'
  | 'web'
  | 'ransomware';

export type IncidentRole = 'victim' | 'vendor' | 'customer';

/**
 * 教材との関連の種類。
 * - direct: 公開資料から確認できる技術的な仕組みが、その教材の主題と直接一致する。
 * - learning: 原因・技術的詳細が未確認、または教材の主題と直接一致するとまでは言えず、
 *   学習上の比較・点検材料として関連付ける。
 */
export type LessonRelationType = 'direct' | 'learning';

export interface LessonRelation {
  type: LessonRelationType;
  reason: Localized;
}

export const LESSON_RELATION_LABELS: Record<LessonRelationType, Localized> = {
  direct: { ja: '直接確認された技術的関連', en: 'Directly confirmed technical link' },
  learning: { ja: '一般的な学習上の関連', en: 'General learning link' },
};

export interface TimelineEntry {
  date: string;
  ja: string;
  en: string;
}

export interface IncidentSource {
  publisher: string;
  title: string;
  date: string;
  url: string;
  kind: 'primary' | 'secondary';
}

export interface RealIncident {
  id: string;
  organization: string;
  organizationEn: string;
  role: IncidentRole;
  kind: IncidentKind;
  occurredOn?: string;
  detectedOn?: string;
  disclosedOn: string;
  lastChecked: string;
  affected: Localized;
  confirmed: Localized;
  unknown: Localized;
  cause: Localized;
  response: Localized;
  takeaway: Localized;
  primaryLesson: string;
  relatedLessons: string[];
  /**
   * primaryLesson / relatedLessons の各 slug に対応する関連理由。
   * どの教材に関連付けるかは primaryLesson / relatedLessons を正本とし、ここには理由だけを置く。
   */
  lessonRelations: Record<string, LessonRelation>;
  /** 事故の教訓を分類したタグ。公表された原因・対策と学習上の教訓を区別する。 */
  lessonTags: IncidentLessonTagLink[];
  timeline: TimelineEntry[];
  sources: IncidentSource[];
  /** 公開資料から構成要素と関係を確認できる場合の構成図。 */
  diagram?: IncidentDiagram;
  /** 同一の事件として関連付けるグループ ID（例: 委託先と顧客）。 */
  eventGroup?: string;
}

export const INCIDENT_KIND_LABELS: Record<IncidentKind, Localized> = {
  cloud: { ja: 'クラウド・外部サービス', en: 'Cloud and external services' },
  'supply-chain': { ja: '委託先・サプライチェーン', en: 'Vendors and supply chain' },
  'ci-cd': { ja: '開発基盤・CI/CD', en: 'Developer systems and CI/CD' },
  'ai-vendor': { ja: 'AI ベンダー・再委託先', en: 'AI vendors and subprocessors' },
  'test-environment': { ja: 'テスト環境', en: 'Test environments' },
  web: { ja: 'Web・外部公開サービス', en: 'Web and internet-facing services' },
  ransomware: { ja: 'ランサムウェア', en: 'Ransomware' },
};

export const INCIDENT_ROLE_LABELS: Record<IncidentRole, Localized> = {
  victim: { ja: '被害組織（自社）', en: 'Affected organization (self)' },
  vendor: { ja: '製品・サービスの提供元', en: 'Product or service provider' },
  customer: { ja: '委託先の事故の影響を受けた組織', en: 'Customer affected by a vendor incident' },
};

const CHECKED = '2026-12-16';

export const REAL_INCIDENTS: RealIncident[] = [
  {
    id: 'suntory-cloud-files',
    organization: 'サントリーホールディングス株式会社',
    organizationEn: 'Suntory Holdings Limited',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-10-28',
    detectedOn: '2026-10-28',
    disclosedOn: '2026-11-02',
    lastChecked: CHECKED,
    affected: {
      ja: 'グループ従業員・パートナー企業の従業員の氏名・メールアドレスが約 9 万名分、顧客 7,323 名のメールアドレス、新卒採用応募者 7,173 名の登録情報など。クレジットカードなどの決済情報は含まれないと公表されている。',
      en: 'Names and email addresses of about 90,000 group and partner employees, email addresses of 7,323 customers, registration details of 7,173 graduate applicants, and other records. The disclosure states that payment card data was not included.',
    },
    confirmed: {
      ja: '外部クラウドサービス上で第三者による不正アクセスを確認し、第三者がファイルをダウンロードしていたこと。ダウンロードされたファイルの一部に個人情報が含まれていたこと。2026 年 10 月 28 日に異常を検知し、10 月 29 日に個人情報の含有を確認、11 月 2 日に個人情報保護委員会へ報告したこと。',
      en: 'An unauthorised third party accessed an external cloud service and downloaded files; some of those files contained personal data. The company detected the anomaly on 28 October 2026, confirmed personal data on 29 October, and reported to the Personal Information Protection Commission on 2 November.',
    },
    unknown: {
      ja: '侵入の経路、悪用された設定や脆弱性、原因は、この発表では特定されていない。調査は継続中で、対象件数も確定していない可能性がある。',
      en: 'The intrusion path, the setting or vulnerability that was abused, and the root cause are not identified in the disclosure. The investigation continues and the counts may change.',
    },
    cause: {
      ja: '公表されているのは「外部クラウドサービスへの第三者による不正アクセス」まで。具体的な原因・脆弱性は公表時点では不明。',
      en: 'The disclosure states only that a third party accessed an external cloud service. The specific cause or vulnerability was not published at the time.',
    },
    response: {
      ja: '不正アクセスの遮断、被害拡大の防止、個人情報保護委員会への報告、対象者への個別連絡、再発防止の強化。',
      en: 'Blocking the access, containing the incident, reporting to the regulator, notifying affected people, and strengthening prevention.',
    },
    takeaway: {
      ja: 'クラウド上のファイルは「誰が持っているか」ではなく「誰が読めるか」で点検する。検知・確認・公表の日付を分けて記録すると、初動の遅れを測れる。',
      en: 'Review cloud files by who can read them, not by who owns them. Recording detection, confirmation and disclosure as separate dates exposes delays in the first response.',
    },
    primaryLesson: 'defense-in-depth',
    relatedLessons: ['session-idor', 'error-information-leak'],
    lessonRelations: {
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '外部クラウドサービスへの不正アクセスとファイル取得は確認されていますが、侵入経路や悪用された脆弱性は公表されていません。クラウド上のファイルを、権限・ネットワーク・監視の層で点検する一般的な学習材料です。',
          en: 'Unauthorised access to an external cloud service and file downloads are confirmed, but the intrusion path and abused vulnerability are not published. It is a general learning example for reviewing cloud files through permissions, network controls and monitoring.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '侵入経路と悪用された脆弱性が不明なため、IDOR が原因と断定することはできません。ファイルを「誰が読めるか」で点検する学習テーマとして関連付けています。',
          en: 'The intrusion path and abused vulnerability are unknown, so this does not establish IDOR as the cause. It is linked as a learning theme for checking who can read each file.',
        },
      },
      'error-information-leak': {
        type: 'learning',
        reason: {
          ja: '原因や侵害の詳細は公表されていないため、エラーメッセージが原因とされた事故ではありません。ファイル名や内部情報の露出を減らす学習テーマとして関連付けています。',
          en: 'The cause and intrusion details are not published; this is not an incident attributed to error messages. It is linked as a learning theme for reducing exposure of file names and internal information.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['suntory-cloud-files'],
    timeline: [
      { date: '2026-10-28', ja: '外部クラウドサービスで異常を検知。不正アクセスを遮断し、漏えいしたファイル名を特定', en: 'Anomaly detected in the external cloud service; access blocked and leaked file names identified' },
      { date: '2026-10-29', ja: '漏えいファイルの一部に個人情報が含まれることを確認', en: 'Personal data confirmed in some of the leaked files' },
      { date: '2026-11-02', ja: '個人情報保護委員会へ報告し、対象者への個別連絡を開始', en: 'Reported to the regulator and began individual notifications' },
    ],
    sources: [
      {
        publisher: 'サントリーホールディングス',
        title: '外部クラウドサービスへの不正アクセスによる個人情報漏えいに関するお詫び',
        date: '2026-11-02',
        url: 'https://www.suntory.co.jp/note/detail/261102_008203.html',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'rakuten-sec-test-env',
    organization: '楽天証券株式会社',
    organizationEn: 'Rakuten Securities, Inc.',
    role: 'victim',
    kind: 'test-environment',
    occurredOn: '2026-11-11',
    detectedOn: '2026-11-16',
    disclosedOn: '2026-11-17',
    lastChecked: CHECKED,
    affected: {
      ja: '第 2 報（11 月 24 日）では、氏名・生年月日・住所・電話番号などを含む個人情報が約 441 万件、部店・お客様コードとログイン ID に限った情報が約 1,198 万口座。パスワード・暗証番号の漏えいは確認されておらず、本件に起因する不正取引も確認されていない。',
      en: 'The second report (24 November) counts about 4.41 million personal records including names, dates of birth, addresses and phone numbers, plus about 11.98 million accounts limited to branch/customer codes and login IDs. No passwords or PINs were confirmed leaked, and no fraudulent trades linked to the incident were confirmed.',
    },
    confirmed: {
      ja: 'テスト環境のシステム内で管理していた情報が 2026 年 11 月 11 日に外部へ漏えいしたおそれがあること。11 月 16 日に不正アクセスの可能性を検知して遮断したこと。',
      en: 'Information held in a test-environment system may have leaked on 11 November 2026. A possible intrusion was detected and blocked on 16 November.',
    },
    unknown: {
      ja: '不正アクセスの原因と詳細な経緯は調査中とされている。テスト環境に本番相当のデータが置かれていた理由も、公表では説明されていない。',
      en: 'The cause and detailed sequence are under investigation. The disclosure does not explain why production-like data was present in the test environment.',
    },
    cause: {
      ja: '「テスト環境への不正アクセス」と公表されているが、侵入経路・脆弱性は調査中。',
      en: 'Published as unauthorised access to a test environment; the intrusion path and vulnerability remain under investigation.',
    },
    response: {
      ja: 'アクセスの遮断と修正、影響顧客の特定、個別報告、パスキー認証の推奨、取引・出金の一時停止機能の案内。',
      en: 'Blocked and fixed the access, identified affected customers, notified them, promoted passkeys, and pointed to temporary transaction and withdrawal locks.',
    },
    takeaway: {
      ja: 'テスト環境にも本番と同じ個人情報を置かない。置く必要があるなら、権限・ネットワーク・監視を本番と同じ水準にする。「検知が遅れた日数」を記録する。',
      en: 'Do not put production personal data in test environments. If it is unavoidable, give the environment the same access control, network isolation and monitoring as production, and record how long detection took.',
    },
    primaryLesson: 'defense-in-depth',
    relatedLessons: ['session-idor', 'reverse-proxy-tls'],
    lessonRelations: {
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'テスト環境への不正アクセスと、本番相当の個人情報が置かれていたことが公表されています。侵入経路は調査中のため、テスト環境も本番と同じ権限・分離・監視で守る学習材料として扱います。',
          en: 'Unauthorised access to a test environment and the presence of production-like personal data are published. The intrusion path is under investigation, so this is a learning example for protecting test environments with production-level permissions, isolation and monitoring.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '侵入経路と悪用された脆弱性は調査中のため、IDOR が原因と断定することはできません。ID と認可の設計を点検する一般的な学習テーマです。',
          en: 'The intrusion path and abused vulnerability are under investigation, so this does not establish IDOR as the cause. It is a general learning theme for reviewing identifier and authorisation design.',
        },
      },
      'reverse-proxy-tls': {
        type: 'learning',
        reason: {
          ja: '侵入経路は不明で、リバースプロキシや TLS 終端の不備が原因とされた発表ではありません。ネットワーク分離と通信経路の設計を確認する学習テーマとして関連付けています。',
          en: 'The intrusion path is unknown, and no reverse-proxy or TLS-termination flaw was identified as the cause. It is linked as a learning theme for reviewing network isolation and communication paths.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['rakuten-sec-test-env'],
    timeline: [
      { date: '2026-11-11', ja: 'テスト環境の情報が外部へ漏えいしたおそれ', en: 'Test-environment data may have leaked' },
      { date: '2026-11-16', ja: '不正アクセスの可能性を検知し、遮断・修正', en: 'Possible intrusion detected; access blocked and fixed' },
      { date: '2026-11-17', ja: '第 1 報を公表（最大約 447 万口座）', en: 'First report published (up to about 4.47 million accounts)' },
      { date: '2026-11-24', ja: '第 2 報で約 441 万件・約 1,198 万口座と確定', en: 'Second report confirmed about 4.41 million records and 11.98 million accounts' },
    ],
    sources: [
      {
        publisher: '楽天証券',
        title: '当社お客様の情報漏えいの可能性に関するお詫びとお知らせ（初報）',
        date: '2026-11-17',
        url: 'https://www.rakuten-sec.co.jp/web/info/info20261117-02.html',
        kind: 'primary',
      },
      {
        publisher: '楽天証券',
        title: '当社お客様の情報漏えいに関するお詫びとお知らせ（第 2 報）',
        date: '2026-11-24',
        url: 'https://www.rakuten-sec.co.jp/web/info/info20261124-04.html',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'plaid-karte',
    organization: '株式会社プレイド（KARTE）',
    organizationEn: 'PLAID, Inc. (KARTE)',
    role: 'vendor',
    kind: 'supply-chain',
    eventGroup: 'karte-2026-11',
    occurredOn: '2026-11-13',
    detectedOn: '2026-11-13',
    disclosedOn: '2026-11-13',
    lastChecked: CHECKED,
    affected: {
      ja: 'KARTE に連携されたデータ 570 社分、エンドユーザーの解析データ 487 社分、キャッシュデータ 409 社分（推定最大）、外部サービス連携の認証情報 754 社分。プレイド自身が保有するメールアドレス 79,249 件と連絡先情報 45,816 件。',
      en: 'Data linked into KARTE for 570 companies, end-user analytics data for 487 companies, cached data for up to 409 companies, and credentials for 754 companies’ external integrations. PLAID’s own records: 79,249 email addresses and 45,816 contact records.',
    },
    confirmed: {
      ja: '11 月 13 日未明に複数経路への断続的な攻撃があり、公開経路の内部処理の脆弱性が悪用されてデータが取得され、その認証情報を使って管理画面へ不正アクセスされたこと。契約終了後に削除されるべき情報が運用不備で残っていたこと。',
      en: 'In the early hours of 13 November, repeated attacks on multiple paths exploited a vulnerability in internal processing of a public path, data was taken, and the stolen credentials were used to access the admin console. Data that should have been deleted after contracts ended remained due to operational failures.',
    },
    unknown: {
      ja: '脆弱性の技術的な詳細、攻撃者の特定、取得されたデータの悪用状況は公表されていない。キャッシュデータは漏えいの有無を判別できないとされている。',
      en: 'The technical details of the vulnerability, attacker attribution and any misuse of the data are not published. For cached data, the company says it cannot tell what was or was not taken.',
    },
    cause: {
      ja: '公開経路の内部処理の脆弱性（種類は非公表）。加えて、契約終了後のデータ削除が運用で徹底されていなかった。',
      en: 'A vulnerability in internal processing on a public path (type not disclosed). In addition, deletion of data after contract end was not enforced in operations.',
    },
    response: {
      ja: '全サービスの停止、認証情報の無効化、攻撃元の遮断、第三者機関による検証、契約終了後の削除の仕組みづくり。サービス再開は 2027 年 1 月中旬を目標。',
      en: 'Suspended all services, revoked credentials, blocked the sources, brought in independent validation, and is rebuilding post-contract deletion. Reopening is targeted for mid-January 2027.',
    },
    takeaway: {
      ja: '委託先は「自社のデータを預ける相手」ではなく「自社の認証情報も預ける相手」。連携用の鍵を最小権限・短命にし、契約終了後の削除を自動化する。',
      en: 'A vendor holds your credentials as well as your data. Scope integration keys to least privilege and short lifetimes, and automate deletion after contract end.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['session-idor', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '公開経路の内部処理の脆弱性と、契約終了後のデータ削除が徹底されていなかったことが公表されています。委託先に渡したデータと認証情報を自社のリスクとして点検する学習材料です。',
          en: 'A vulnerability in internal processing on a public path and failures to delete data after contract end are published. It is a learning example for treating data and credentials given to a vendor as your own risk.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '公開経路の内部処理の脆弱性は公表されていますが、その種類は非公表のため、IDOR が原因と特定されたものではありません。ID を直接参照された場合の認可を点検する一般的な学習テーマです。',
          en: 'A vulnerability in internal processing on a public path is published, but its type is not disclosed, so IDOR has not been identified as the cause. It is a general learning theme for reviewing authorisation when identifiers are referenced directly.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '公開経路の脆弱性、管理画面への不正アクセス、削除運用の不備が重なった事故として公表されています。権限・認証・監視を複数の層で確認する学習材料です。',
          en: 'The disclosure describes a public-path vulnerability, unauthorised admin-console access and deletion-process failures combining. It is a learning example for checking permissions, authentication and monitoring across multiple layers.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['plaid-karte'],
    timeline: [
      { date: '2026-11-13', ja: '未明に不正アクセスを検知。全サービスを停止し、初報を公表', en: 'Intrusion detected before dawn; all services suspended and first report published' },
      { date: '2026-11-16', ja: '影響範囲の一部（連携データ・認証情報）を公表', en: 'Part of the scope (linked data and credentials) published' },
      { date: '2026-11-20', ja: '調査結果を公表。脆弱性の悪用と削除運用の不備を説明', en: 'Investigation published, explaining the exploited vulnerability and deletion failures' },
      { date: '2026-11-20', ja: '再開の目標は 2027 年 1 月と公表（本ページ確認時点では未再開）', en: 'A January 2027 reopening target was announced (not yet reopened when this page was checked)' },
    ],
    sources: [
      {
        publisher: '株式会社プレイド',
        title: '「KARTE」への不正アクセスに関する当社調査結果と、サービス再開の見通し等のお知らせ',
        date: '2026-11-20',
        url: 'https://plaid.co.jp/news/20261120/',
        kind: 'primary',
      },
      {
        publisher: '株式会社プレイド',
        title: '当社サービスへの不正アクセスに関するご報告',
        date: '2026-11-13',
        url: 'https://plaid.co.jp/news/20261113/',
        kind: 'primary',
      },
    ],
    diagram: INCIDENT_DIAGRAMS['plaid-karte'],
  },
  {
    id: 'nikkei-karte',
    organization: '日本経済新聞社',
    organizationEn: 'Nikkei Inc.',
    role: 'customer',
    kind: 'supply-chain',
    eventGroup: 'karte-2026-11',
    occurredOn: '2026-11-13',
    disclosedOn: '2026-11-17',
    lastChecked: CHECKED,
    affected: {
      ja: '日経 ID サービス利用者の個人情報 5,399,986 件。漏えいしたのはメールアドレス・電話番号（別の文字列に変換済み）、性別、生年月。71 件には単体では個人を特定できない識別子が含まれ、訪問履歴や属性コードが含まれる可能性がある。パスワード・クレジットカード情報は委託範囲に含まれていない。',
      en: '5,399,986 records of Nikkei ID users: email addresses and phone numbers (converted to another string), sex and month of birth. 71 records contained an identifier that alone does not identify a person, and may include browsing history and attribute codes. Passwords and card data were not within the outsourced scope.',
    },
    confirmed: {
      ja: '委託先のプレイドが提供する KARTE が不正アクセスを受け、日経 ID 利用者の情報が漏えいしたこと。11 月 17 日に可能性を公表し、11 月 27 日に件数を確認したこと。',
      en: 'KARTE, provided by the vendor PLAID, was breached and Nikkei ID user data leaked. Nikkei announced the possibility on 17 November and confirmed the count on 27 November.',
    },
    unknown: {
      ja: '二次被害は 11 月 27 日時点で確認されていない。漏えいした変換済みデータの復元可能性は、公表では明示されていない。',
      en: 'No secondary harm was confirmed as of 27 November. The disclosure does not state whether the converted data can be reversed.',
    },
    cause: {
      ja: '委託先プレイドの KARTE への不正アクセス（原因はプレイドの公表による）。日本経済新聞社側の設定不備が原因とする発表ではない。',
      en: 'Unauthorised access to the vendor’s KARTE service (cause per PLAID’s disclosure). The disclosure does not attribute the cause to Nikkei’s own configuration.',
    },
    response: {
      ja: 'プレイドと連名で個人情報保護委員会へ報告、対象者への個別通知、情報管理体制の強化。',
      en: 'Reported jointly with PLAID to the regulator, notified affected people, and strengthened information governance.',
    },
    takeaway: {
      ja: '委託先が漏えいしたときに「自社の何が漏れるか」を、委託前に列挙する。メール・電話を変換していても、属性と組み合わせると再識別の risk が残る。',
      en: 'Before outsourcing, list what of yours would leak if the vendor is breached. Tokenised email and phone numbers can still be re-identified when combined with attributes.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['csp-clickjacking', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '委託先プレイドの KARTE への不正アクセスに伴う漏えいとして公表されています。委託先が侵害されたときに自社の何が漏れるかを事前に整理する学習材料です。',
          en: 'Published as a leak following unauthorised access to the vendor PLAID’s KARTE service. It is a learning example for listing in advance what of your own data would be exposed if a vendor is breached.',
        },
      },
      'csp-clickjacking': {
        type: 'learning',
        reason: {
          ja: '委託先 KARTE への不正アクセスが公表された事故で、CSP やクリックジャッキングが原因とされた発表ではありません。ウェブ画面からのデータ取得やフレーミング制御を考える一般的な学習テーマとして関連付けています。',
          en: 'This incident involved unauthorised access to the vendor KARTE; CSP or clickjacking was not identified as the cause. It is linked as a general learning theme for data access from web pages and framing controls.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先経由で漏えいが起きたと公表されています。データの最小化、委託先管理、検知を層ごとに点検する学習材料です。',
          en: 'The leak is published as having occurred through the vendor. It is a learning example for reviewing data minimisation, vendor management and detection in layers.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['nikkei-karte'],
    timeline: [
      { date: '2026-11-13', ja: '委託先の KARTE への不正アクセスが発生', en: 'Unauthorised access to the vendor’s KARTE service' },
      { date: '2026-11-17', ja: '漏えいの可能性を公表', en: 'Possibility of a leak announced' },
      { date: '2026-11-27', ja: '第 2 報で 5,399,986 件と確認', en: 'Second report confirmed 5,399,986 records' },
    ],
    sources: [
      {
        publisher: '日本経済新聞社',
        title: '委託先外部サービスへの不正アクセスに伴う個人情報漏洩について（第 2 報）',
        date: '2026-11-27',
        url: 'https://www.nikkei.co.jp/nikkeiinfo/news/information/1590.html',
        kind: 'primary',
      },
      {
        publisher: '日本経済新聞社',
        title: '委託先外部サービスへの不正アクセスに伴う個人情報漏洩の可能性について',
        date: '2026-11-17',
        url: 'https://www.nikkei.co.jp/nikkeiinfo/news/information/1574.html',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'smarthr-notion-ai',
    organization: '株式会社 SmartHR',
    organizationEn: 'SmartHR, Inc.',
    role: 'customer',
    kind: 'ai-vendor',
    occurredOn: '2026-10-06',
    disclosedOn: '2026-11-17',
    lastChecked: CHECKED,
    affected: {
      ja: 'Notion AI との対話のうち、役職員が入力したテキストと AI の返答の一部（対象期間 2026 年 10 月 6 日〜10 月 24 日）。件数・範囲は第 1 報時点で調査中。Notion は影響を受けたワークスペースは全体の 1% 未満と説明している。',
      en: 'Parts of Notion AI conversations: text entered by staff and some AI responses (period 6–24 October 2026). Scope was under investigation in the first report. Notion says fewer than 1% of workspaces were affected.',
    },
    confirmed: {
      ja: 'Notion の委託先である Fireworks AI が第三者による不正アクセスを受け、Notion AI のチャット記録の一部が外部に流出した可能性があること。SmartHR が個人情報保護委員会へ報告したこと。',
      en: 'Fireworks AI, a subprocessor of Notion, suffered unauthorised access, and some Notion AI chat records may have leaked. SmartHR reported to the regulator.',
    },
    unknown: {
      ja: '漏えいした記録に含まれる具体的な情報の内容と影響範囲は、第 1 報時点では調査中。実際に悪用されたかは公表されていない。',
      en: 'The specific content and scope of the leaked records were under investigation at the time of the first report. Misuse is not published.',
    },
    cause: {
      ja: 'AI 機能の再委託先（Fireworks AI）への第三者による不正アクセス。Notion のシステム自体への侵害ではないと説明されている。',
      en: 'Unauthorised third-party access to the AI function’s subprocessor (Fireworks AI). Notion states this was not a compromise of Notion’s own systems.',
    },
    response: {
      ja: '個人情報保護委員会への報告、Notion・関係機関と連携した影響範囲の精査、注意喚起。Notion 側は接続停止・データ削除・対象顧客への連絡を実施。',
      en: 'Reported to the regulator, worked with Notion and authorities on scope, and warned users. Notion disconnected the vendor, deleted data and notified affected customers.',
    },
    takeaway: {
      ja: '生成 AI に貼り付けた内容は「委託先の、さらに委託先」に渡る。入力してよい情報の範囲を決め、認証情報は貼らない。再委託先の一覧と連絡経路を確認する。',
      en: 'What you paste into generative AI reaches your vendor’s subprocessors. Decide what may be entered, never paste credentials, and know the subprocessor list and incident contact path.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['error-information-leak', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'Notion AI の再委託先 Fireworks AI への不正アクセスが公表されています。生成 AI に入力する情報と再委託先の範囲を確認する学習材料です。',
          en: 'Unauthorised access to Notion AI’s subprocessor Fireworks AI is published. It is a learning example for checking what is entered into generative AI and the scope of subprocessors.',
        },
      },
      'error-information-leak': {
        type: 'learning',
        reason: {
          ja: 'AI のチャット記録の一部が対象とされ、エラーメッセージが原因と公表されているわけではありません。入出力に機密情報が混ざる場合の情報漏えいを考える一般的な学習テーマです。',
          en: 'Some AI chat records were in scope; error messages were not identified as the cause. It is a general learning theme for information leaks when inputs or outputs contain sensitive data.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先のさらに先（再委託先）へのアクセスが確認されています。入力制限、接続の監視、契約先の把握を層ごとに点検する学習材料です。',
          en: 'Access to a subprocessor of the vendor is confirmed. It is a learning example for reviewing input limits, connection monitoring and visibility of subprocessors in layers.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['smarthr-notion-ai'],
    timeline: [
      { date: '2026-10-06', ja: '対象期間の開始（Notion AI のチャット記録）', en: 'Start of the affected period for Notion AI chat records' },
      { date: '2026-10-24', ja: '対象期間の終了', en: 'End of the affected period' },
      { date: '2026-11-17', ja: 'SmartHR が第 1 報を公表、個人情報保護委員会へ報告', en: 'SmartHR published its first report and notified the regulator' },
    ],
    sources: [
      {
        publisher: '株式会社 SmartHR',
        title: 'クラウドサービス「Notion」の AI 機能委託先への不正アクセスに関するお知らせ（第一報）',
        date: '2026-11-17',
        url: 'https://smarthr.co.jp/news/info/20261117/',
        kind: 'primary',
      },
      {
        publisher: 'Notion Labs',
        title: 'Fireworks AI のインシデントについて',
        date: '2026-11-12',
        url: 'https://www.notion.com/ja/security/advisories/security-incident-involving-a-third-party-ai-vendor',
        kind: 'primary',
      },
    ],
    diagram: INCIDENT_DIAGRAMS['smarthr-notion-ai'],
  },
  {
    id: '1password-github',
    organization: '1Password',
    organizationEn: '1Password',
    role: 'victim',
    kind: 'ci-cd',
    occurredOn: '2026-11-19',
    detectedOn: '2026-11-19',
    disclosedOn: '2026-11-25',
    lastChecked: CHECKED,
    affected: {
      ja: '一部ユーザーのアカウント記録（氏名・メールアドレス、アカウント識別子、作成日時・最終ログイン日時、公開鍵、SRP パラメータ、招待・復旧メールのトークン、非秘密のメタデータ）。保管庫の中身・秘密鍵・復旧キーは影響を受けていない。',
      en: 'Account records for a subset of users: names and email addresses, account identifiers, creation and last sign-in times, public keys, SRP parameters, invitation and recovery email tokens, and non-secret metadata. Vault contents, secret keys and recovery keys were not affected.',
    },
    confirmed: {
      ja: '従業員の企業向け GitHub アカウントへのアクセスを攻撃者が得て、ソースコードの取得とバックエンドサービスへの悪意あるコードの push を行い、顧客の管理データをダウンロードしたこと。CI/CD へのアクセスも得たこと。',
      en: 'An attacker gained access to an employee’s corporate GitHub account, read source code, pushed malicious code to backend services, and downloaded administrative customer data. The attacker also gained access to CI/CD.',
    },
    unknown: {
      ja: '根本原因分析（RCA）は調査完了後に公表予定。攻撃者の特定、侵入の初期経路の詳細は公表されていない。',
      en: 'A root cause analysis is promised after the investigation. Attacker attribution and the initial access path are not published.',
    },
    cause: {
      ja: '従業員の GitHub アカウント侵害を起点に、バックエンドへのコード配布経路と CI/CD が悪用された。認証情報のローテーションを実施。',
      en: 'Started with a compromised employee GitHub account; the backend code delivery path and CI/CD were abused. Credentials were rotated.',
    },
    response: {
      ja: '該当アカウントの無効化、トークン失効、内部認証情報のローテーション、招待・復旧コードを 6 桁から 10 桁に拡張、GitHub・CI/CD・端末の統制強化、第三者による検証。',
      en: 'Disabled the account, revoked the token, rotated internal credentials, lengthened invite and recovery codes from six to ten characters, tightened GitHub, CI/CD and endpoint controls, and brought in independent validation.',
    },
    takeaway: {
      ja: '開発者のアカウント侵害は「コードを書く」だけで終わらない。配布経路と CI/CD の権限が、顧客データへの到達経路になる。公開鍵やトークンは漏えいしても単独で悪用できない設計になっているか確認する。',
      en: 'A developer account compromise does not stop at writing code. Delivery paths and CI/CD privileges become a route to customer data. Check that leaked keys and tokens cannot be used on their own.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['session-idor', 'jwt'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '従業員の GitHub アカウント侵害を起点に、バックエンドへのコード配布と CI/CD が悪用されたと公表されています。依存先・配布経路・認証情報の信頼を点検する学習材料です。',
          en: 'The disclosure says a compromised employee GitHub account led to abuse of backend code delivery and CI/CD. It is a learning example for reviewing trust in dependencies, delivery paths and credentials.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '従業員の GitHub アカウント侵害が起点と公表されていますが、IDOR が原因と特定された発表ではありません。ID と認可の設計を点検する一般的な学習テーマです。',
          en: 'A compromised employee GitHub account is the published starting point, but IDOR was not identified as the cause. It is a general learning theme for reviewing identifier and authorisation design.',
        },
      },
      'jwt': {
        type: 'learning',
        reason: {
          ja: '公開鍵、SRP パラメータ、トークンなどが漏えい対象に含まれると公表されていますが、JWT の脆弱性が原因とされた発表ではありません。トークン漏えい時の影響を考える一般的な学習テーマです。',
          en: 'Public keys, SRP parameters and tokens were among the affected records, but a JWT vulnerability was not identified as the cause. It is a general learning theme for considering the impact of token exposure.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['1password-github'],
    timeline: [
      { date: '2026-11-19', ja: '従業員の GitHub アカウントへのアクセスを調査開始', en: 'Investigation started into access to an employee GitHub account' },
      { date: '2026-11-25', ja: '公表。影響範囲と対応を説明', en: 'Published the scope and response' },
      { date: '2026-12-01', ja: '影響を受けた全顧客への通知を完了', en: 'Completed notification of all affected customers' },
    ],
    sources: [
      {
        publisher: '1Password',
        title: 'Update on a security incident involving 1Password’s backend systems',
        date: '2026-11-25',
        url: 'https://1password.com/blog/update-on-nov-2026-security-incident',
        kind: 'primary',
      },
    ],
    diagram: INCIDENT_DIAGRAMS['1password-github'],
  },
  ...EXTRA_INCIDENTS,
  ...HISTORY_INCIDENTS,
];

/** 一般化された学習シナリオ（実在の個別事故ではない）。 */
export interface CaseText {
  title: string;
  whatHappened: string;
  whyItHappened: string;
  confirmed: string;
  unknown: string;
  takeaway: string;
}

export interface CaseStudy extends CaseText {
  id: string;
  lessonSlug: string;
  sources: { label: string; url: string }[];
  en: CaseText;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'sql-leak',
    title: '入力値の組み立てミスから、DB 全体が読まれた事例',
    whatHappened:
      '検索画面の入力が SQL 文にそのまま連結され、攻撃者が条件を書き換えて別テーブルの内容を取得できたと報告されている事例。',
    whyItHappened: 'SQL 文の組み立てに文字列連結を使い、入力値を「データ」ではなく「命令の一部」として扱っていた。',
    lessonSlug: 'sql-injection',
    sources: [{ label: 'OWASP: SQL Injection', url: 'https://owasp.org/www-community/attacks/SQL_Injection' }],
    confirmed: 'OWASP の公開資料で、文字列連結による SQLi の成立条件と対策が説明されている。',
    unknown: '個別事例の被害件数・原因コードの詳細は、この要約では確認していない。',
    takeaway: 'プレースホルダを使い、DB の権限も最小にする。WAF だけでは原因は消えない。',
    en: {
      title: 'A flaw in building input values let an attacker read the whole database',
      whatHappened:
        'A reported case where input from a search screen was concatenated straight into SQL, so an attacker could rewrite the condition and read another table.',
      whyItHappened:
        'The query was assembled with string concatenation, treating input as part of the command rather than as data.',
      confirmed: 'OWASP public material explains how concatenation causes SQL injection and how to prevent it.',
      unknown: 'The number of affected records and the exact faulty code are not confirmed in this summary.',
      takeaway: 'Use placeholders and keep database privileges minimal. A WAF alone does not remove the cause.',
    },
  },
  {
    id: 'idor-docs',
    title: 'URL の ID を変えるだけで他人の書類が見えた事例',
    whatHappened: '書類の参照 URL に連番の ID が使われ、ログイン済みの利用者が ID を変えると他人の書類を取得できたという報告。',
    whyItHappened: 'ログイン確認はあったが、その資源を触ってよいかの所有者確認が無かった。',
    lessonSlug: 'session-idor',
    sources: [{ label: 'OWASP: Insecure Direct Object Reference', url: 'https://owasp.org/www-project-top-ten/' }],
    confirmed: 'OWASP Top 10 で、認可の欠如として IDOR が扱われている。',
    unknown: '個別の実装・修正内容の詳細は確認していない。',
    takeaway: '認証と認可は別。資源ごとに所有者と権限を確認する。',
    en: {
      title: 'Changing an ID in the URL exposed other people’s documents',
      whatHappened:
        'A report that document URLs used sequential IDs, so a signed-in user could change the ID and retrieve someone else’s document.',
      whyItHappened: 'The app checked sign-in but not whether the user was allowed to touch that particular resource.',
      confirmed: 'OWASP Top 10 treats IDOR as a failure of authorization.',
      unknown: 'The implementation details and the fix are not confirmed.',
      takeaway: 'Authentication and authorization are separate. Check ownership and permissions per resource.',
    },
  },
  {
    id: 'ssrf-metadata',
    title: '画像 URL の取得機能から、クラウドの内部情報に到達した事例',
    whatHappened: '外部 URL を取得する機能に任意の URL を渡せ、クラウドのメタデータサービスへ到達できたと報告されている事例。',
    whyItHappened: '取得先 URL の検証が弱く、内部向けアドレスやリダイレクト先を制限していなかった。',
    lessonSlug: 'ssrf',
    sources: [{ label: 'OWASP: Server Side Request Forgery', url: 'https://owasp.org/www-community/attacks/Server_Side_Request_Forgery' }],
    confirmed: 'OWASP の公開資料で、内部サービスへの到達が SSRF の本質と説明されている。',
    unknown: '個別クラウドの設定や被害範囲は確認していない。',
    takeaway: '取得先を許可リスト化し、内部レンジとリダイレクトを塞ぐ。検知だけでは原因は残る。',
    en: {
      title: 'An image-fetch feature reached cloud instance metadata',
      whatHappened:
        'A reported case where a feature that fetches external URLs accepted any URL and could reach the cloud metadata service.',
      whyItHappened: 'The destination URL was weakly validated, and internal addresses and redirect targets were not restricted.',
      confirmed: 'OWASP public material describes reaching internal services as the essence of SSRF.',
      unknown: 'The specific cloud configuration and the extent of exposure are not confirmed.',
      takeaway: 'Allowlist destinations and close off internal ranges and redirects. Detection alone leaves the cause.',
    },
  },
  {
    id: 'redirect-phish',
    title: '正規サイトのリダイレクトが、偽ログイン画面への踏み台に使われた事例',
    whatHappened: '戻り先 URL を自由に指定できるリダイレクト機能が、攻撃者の用意した偽サイトへ利用者を送るために使われたという報告。',
    whyItHappened: '遷移先の検証が無く、正規ドメインから出発するため利用者が偽サイトだと気づきにくかった。',
    lessonSlug: 'open-redirect',
    sources: [{ label: 'OWASP: Unvalidated Redirects and Forwards', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html' }],
    confirmed: 'OWASP の Cheat Sheet で、遷移先の許可リスト化が対策として示されている。',
    unknown: '個別のフィッシング被害数は確認していない。',
    takeaway: '遷移先は固定か許可リストで選ぶ。相対パスだけを許可するのも有効。',
    en: {
      title: 'A redirect on a legitimate site became a stepping stone to a fake login page',
      whatHappened:
        'A report that a redirect feature accepted an arbitrary return URL and was used to send users to an attacker-controlled site.',
      whyItHappened: 'The destination was not validated, and starting from the legitimate domain made the fake site harder to spot.',
      confirmed: 'The OWASP Cheat Sheet lists allowlisting destinations as the control.',
      unknown: 'The number of phishing victims is not confirmed.',
      takeaway: 'Fix the destination or choose it from an allowlist. Allowing only relative paths also works.',
    },
  },
  {
    id: 'session-fixation',
    title: 'ログイン後もセッション ID が変わらず、乗っ取りが成立した事例',
    whatHappened: 'ログイン前後に同じセッション ID を使い続けたため、攻撃者が用意した ID を利用者に使わせることでログイン後の権限を奪えたという報告。',
    whyItHappened: 'ログイン成功時にセッション ID を再発行していなかった。',
    lessonSlug: 'session-fixation',
    sources: [{ label: 'OWASP: Session Fixation', url: 'https://owasp.org/www-community/attacks/Session_fixation' }],
    confirmed: 'OWASP の公開資料で、ログイン時の ID 再発行が対策とされている。',
    unknown: '個別の実装・検知の有無は確認していない。',
    takeaway: 'ログイン成功時に ID を再発行し、Cookie の属性も合わせて設定する。',
    en: {
      title: 'The session ID survived sign-in, which enabled session hijacking',
      whatHappened:
        'A report that the same session ID was kept before and after sign-in, so an attacker who made a user use a chosen ID could take over the signed-in session.',
      whyItHappened: 'A new session ID was not issued when sign-in succeeded.',
      confirmed: 'OWASP public material lists re-issuing the ID at sign-in as the control.',
      unknown: 'The implementation and whether detection existed are not confirmed.',
      takeaway: 'Re-issue the ID on successful sign-in and set the cookie attributes at the same time.',
    },
  },
  {
    id: 'cors-credentials',
    title: 'CORS の設定ミスで、別サイトから認証済み API を読まれた事例',
    whatHappened: '任意のオリジンを許可し、資格情報付きのリクエストを許したため、別サイトのスクリプトが利用者の代わりに API の応答を読めたという報告。',
    whyItHappened: 'オリジンの反射と資格情報の許可を組み合わせていた。',
    lessonSlug: 'same-origin-cors',
    sources: [{ label: 'OWASP: CORS', url: 'https://owasp.org/www-community/attacks/CORS_OriginHeaderScrutiny' }],
    confirmed: 'OWASP の公開資料で、オリジンの許可リスト化と資格情報の扱いが説明されている。',
    unknown: '個別のブラウザ実装差異や被害範囲は確認していない。',
    takeaway: '許可するオリジンを列挙し、資格情報付きのワイルドカード許可を避ける。',
    en: {
      title: 'A CORS misconfiguration let another site read an authenticated API',
      whatHappened:
        'A report that any origin was allowed together with credentialed requests, so a script on another site could read API responses as the user.',
      whyItHappened: 'Reflecting the origin was combined with allowing credentials.',
      confirmed: 'OWASP public material explains origin allowlisting and the handling of credentials.',
      unknown: 'Browser implementation differences and the extent of exposure are not confirmed.',
      takeaway: 'Enumerate the allowed origins and avoid wildcard allowances with credentials.',
    },
  },
];

export function caseById(id: string): CaseStudy | undefined {
  return CASE_STUDIES.find((entry) => entry.id === id);
}

export function incidentById(id: string): RealIncident | undefined {
  return REAL_INCIDENTS.find((entry) => entry.id === id);
}

export interface IncidentLessonLink {
  slug: string;
  role: 'primary' | 'related';
  relation: LessonRelation;
}

export interface LessonIncidentLink {
  incident: RealIncident;
  role: 'primary' | 'related';
  relation: LessonRelation;
}

const FALLBACK_LESSON_RELATION: LessonRelation = {
  type: 'learning',
  reason: {
    ja: '一般的な学習上の関連として整理しています。',
    en: 'Listed as a general learning link.',
  },
};

function relationFor(incident: RealIncident, slug: string): LessonRelation {
  return incident.lessonRelations[slug] ?? FALLBACK_LESSON_RELATION;
}

/**
 * 事故ケース側から教材へのリンク。primaryLesson を先頭に、relatedLessons をその順で返す。
 * どの教材に関連付けるかは primaryLesson / relatedLessons を正本とする。
 */
export function lessonsForIncident(incident: RealIncident): IncidentLessonLink[] {
  const slugs = Array.from(new Set([incident.primaryLesson, ...incident.relatedLessons]));
  return slugs.map((slug) => ({
    slug,
    role: slug === incident.primaryLesson ? 'primary' : 'related',
    relation: relationFor(incident, slug),
  }));
}

/**
 * 教材から実在事故への逆引き。REAL_INCIDENTS を走査するため、事故を追加すると自動で反映される。
 */
export function incidentsForLesson(slug: string): LessonIncidentLink[] {
  const links: LessonIncidentLink[] = [];
  for (const incident of REAL_INCIDENTS) {
    const role =
      incident.primaryLesson === slug
        ? 'primary'
        : incident.relatedLessons.includes(slug)
          ? 'related'
          : null;
    if (!role) continue;
    links.push({ incident, role, relation: relationFor(incident, slug) });
  }
  return links;
}

/** 検索語・種別で実在事例を絞り込む。検索対象は組織名・種別・教材名・概要。 */
export function filterIncidents(
  incidents: RealIncident[],
  query: string,
  kind: IncidentKind | 'all',
): RealIncident[] {
  const needle = query.trim().toLowerCase();
  return incidents.filter((incident) => {
    if (kind !== 'all' && incident.kind !== kind) return false;
    if (!needle) return true;
    const haystack = [
      incident.organization,
      incident.organizationEn,
      INCIDENT_KIND_LABELS[incident.kind].ja,
      INCIDENT_KIND_LABELS[incident.kind].en,
      incident.affected.ja,
      incident.affected.en,
      ...incident.relatedLessons,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });
}
