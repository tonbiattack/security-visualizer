/**
 * 実在事故の企業横断比較で使う、事故ごとの構造化データ。
 *
 * 既存の `cases.ts` にある自由文の `affected` とは別に、件数・単位・期間・
 * 確定/推定/不明を明示するために構造化して保持する。事実は公表資料に基づき、
 * 推測で補わない。比較画面では企業の安全性や責任をランキングしない。
 */

import type { Localized } from './cases.ts';

export type ImpactStatus = 'confirmed' | 'estimated' | 'unknown';

export const IMPACT_STATUS_LABELS: Record<ImpactStatus, Localized> = {
  confirmed: { ja: '確定', en: 'Confirmed' },
  estimated: { ja: '推定', en: 'Estimated' },
  unknown: { ja: '不明', en: 'Unknown' },
};

export interface IncidentImpact {
  /** 公表された件数・範囲。 */
  count: Localized;
  /** 件数の単位。不明な場合は「不明」。 */
  unit: Localized;
  /** 発生・検知・公表・確定の期間。 */
  period: Localized;
  /** 件数の確度。 */
  status: ImpactStatus;
  /** 集計定義や注意点。 */
  note: Localized;
}

export interface IncidentComparison {
  /** 事故がまたいだ信頼境界。 */
  trustBoundary: Localized;
  /** 影響の件数・単位・期間・確度。 */
  impact: IncidentImpact;
}

export const INCIDENT_COMPARISONS: Record<string, IncidentComparison> = {
  'suntory-cloud-files': {
    trustBoundary: {
      ja: '自社と外部クラウドサービスの境界。第三者が外部クラウド上のファイルを取得したと公表。',
      en: 'Boundary between the company and an external cloud service. A third party obtained files on the external cloud, per the disclosure.',
    },
    impact: {
      count: {
        ja: '約 9 万名（グループ・パートナー従業員）、7,323 名（顧客）、7,173 名（新卒採用応募者）',
        en: 'About 90,000 group and partner employees, 7,323 customers, 7,173 graduate applicants',
      },
      unit: { ja: '名', en: 'people' },
      period: {
        ja: '2026-10-28 発生・検知、2026-11-02 公表',
        en: 'Occurred and detected 28 Oct 2026; disclosed 2 Nov 2026',
      },
      status: 'confirmed',
      note: {
        ja: '決済情報は含まれないと公表。調査継続中で件数は変わる可能性がある。',
        en: 'The disclosure says payment card data was not included. Counts may change as the investigation continues.',
      },
    },
  },
  'rakuten-sec-test-env': {
    trustBoundary: {
      ja: 'テスト環境と外部の境界。テスト環境に本番相当の個人情報が置かれていたと公表。',
      en: 'Boundary between the test environment and the outside. Production-like personal data was held in the test environment, per the disclosure.',
    },
    impact: {
      count: {
        ja: '約 441 万件（個人情報）、約 1,198 万口座（部店・お客様コードとログイン ID）',
        en: 'About 4.41 million personal records; about 11.98 million accounts (branch/customer codes and login IDs)',
      },
      unit: { ja: '件・口座', en: 'records / accounts' },
      period: {
        ja: '2026-11-11 発生、2026-11-16 検知、2026-11-24 第 2 報で確定',
        en: 'Occurred 11 Nov 2026; detected 16 Nov; confirmed in the second report on 24 Nov',
      },
      status: 'confirmed',
      note: {
        ja: 'パスワード・暗証番号の漏えいと不正取引は確認されていない。',
        en: 'No password or PIN leak and no fraudulent trades were confirmed.',
      },
    },
  },
  'plaid-karte': {
    trustBoundary: {
      ja: '公開経路（インターネット）→ KARTE の内部処理 → 管理画面。委託先 KARTE と顧客企業の境界。',
      en: 'Public path (internet) → KARTE internal processing → admin console. Boundary between the vendor KARTE and customer companies.',
    },
    impact: {
      count: {
        ja: '連携データ 570 社分、解析データ 487 社分、キャッシュデータ 409 社分（推定最大）、外部連携の認証情報 754 社分、メールアドレス 79,249 件、連絡先 45,816 件',
        en: 'Linked data for 570 companies, analytics data for 487, cached data for up to 409 (estimated maximum), integration credentials for 754, 79,249 email addresses and 45,816 contact records',
      },
      unit: { ja: '社分・件', en: 'companies / records' },
      period: {
        ja: '2026-11-13 発生・検知・公表、2026-11-20 調査結果公表',
        en: 'Occurred, detected and disclosed 13 Nov 2026; investigation published 20 Nov',
      },
      status: 'confirmed',
      note: {
        ja: 'キャッシュデータ 409 社分は推定最大。脆弱性の種類・攻撃者・悪用状況は非公表。',
        en: 'Cached data for 409 companies is an estimated maximum. The vulnerability type, attacker and misuse are not published.',
      },
    },
  },
  'nikkei-karte': {
    trustBoundary: {
      ja: '委託先プレイドの KARTE と日経 ID の境界。日経側の設定不備が原因ではないと公表。',
      en: 'Boundary between the vendor PLAID’s KARTE and Nikkei ID. The disclosure does not attribute the cause to Nikkei’s own configuration.',
    },
    impact: {
      count: {
        ja: '5,399,986 件（日経 ID 利用者の個人情報）',
        en: '5,399,986 records of Nikkei ID users',
      },
      unit: { ja: '件', en: 'records' },
      period: {
        ja: '2026-11-13 発生、2026-11-17 可能性公表、2026-11-27 件数確定',
        en: 'Occurred 13 Nov 2026; possibility announced 17 Nov; count confirmed 27 Nov',
      },
      status: 'confirmed',
      note: {
        ja: 'メール・電話は別の文字列に変換済み。71 件に識別子が含まれ、訪問履歴・属性コードの可能性。パスワード・カード情報は委託範囲外。',
        en: 'Email and phone were converted to another string. 71 records contained an identifier and may include browsing history and attribute codes. Passwords and card data were outside the outsourced scope.',
      },
    },
  },
  'smarthr-notion-ai': {
    trustBoundary: {
      ja: 'SmartHR → Notion → 再委託先 Fireworks AI の境界。Notion 自身のシステムへの侵害ではないと説明。',
      en: 'Boundary from SmartHR to Notion to its subprocessor Fireworks AI. Notion states this was not a compromise of its own systems.',
    },
    impact: {
      count: {
        ja: '件数・範囲は第 1 報時点で調査中（Notion は影響ワークスペースが全体の 1% 未満と説明）',
        en: 'Scope under investigation in the first report (Notion says fewer than 1% of workspaces were affected)',
      },
      unit: { ja: '不明', en: 'Unknown' },
      period: {
        ja: '対象期間 2026-10-06〜2026-10-24、2026-11-17 第 1 報',
        en: 'Affected period 6–24 Oct 2026; first report 17 Nov 2026',
      },
      status: 'unknown',
      note: {
        ja: '漏えいした記録の具体的な内容と影響範囲は調査中。悪用は公表されていない。',
        en: 'The specific content and scope of the leaked records were under investigation. Misuse is not published.',
      },
    },
  },
  '1password-github': {
    trustBoundary: {
      ja: '従業員の企業向け GitHub アカウント → バックエンドのコード配布経路・CI/CD → 顧客の管理データ。',
      en: 'Employee corporate GitHub account → backend code delivery path and CI/CD → customer administrative data.',
    },
    impact: {
      count: {
        ja: '一部ユーザーのアカウント記録（件数は非公表）',
        en: 'Account records for a subset of users (count not published)',
      },
      unit: { ja: '不明', en: 'Unknown' },
      period: {
        ja: '2026-11-19 発生・検知、2026-11-25 公表、2026-12-01 通知完了',
        en: 'Occurred and detected 19 Nov 2026; disclosed 25 Nov; notifications completed 1 Dec',
      },
      status: 'unknown',
      note: {
        ja: '保管庫の中身・秘密鍵・復旧キーは影響を受けていないと公表。',
        en: 'Vault contents, secret keys and recovery keys were not affected, per the disclosure.',
      },
    },
  },
  'arara-2026-11': {
    trustBoundary: {
      ja: 'メール配信サービス「アララメッセージ」と顧客企業の境界。委託先アララのシステムへの不正アクセス。',
      en: 'Boundary between the ARARA Message email delivery service and customer companies. Unauthorised access to vendor ARARA systems.',
    },
    impact: {
      count: {
        ja: 'メールアドレス 78,102,937 件（本サービス経由）、2,842,400 件（共用環境）、3,249,492 件（別クラウド環境、区分間の重複を除く）',
        en: '78,102,937 email addresses through the service, 2,842,400 in the shared environment and 3,249,492 in another cloud environment (deduplicated across categories)',
      },
      unit: { ja: '件', en: 'records' },
      period: {
        ja: '2026-10-28 発生・検知、2026-10-29 公表、2026-11-06 第 3 報',
        en: 'Occurred and detected 28 Oct 2026; disclosed 29 Oct; third report 6 Nov',
      },
      status: 'confirmed',
      note: {
        ja: 'メールアドレス数であり人数ではない。契約企業により氏名等の会員情報を含む。',
        en: 'These are email addresses, not people. Customer data including names was included depending on the contracting company.',
      },
    },
  },
  'matsui-sec-arara': {
    trustBoundary: {
      ja: '委託先アララのメール配信サービスと松井証券の境界。',
      en: 'Boundary between vendor ARARA email delivery service and Matsui Securities.',
    },
    impact: {
      count: { ja: 'メールアドレス最大 83 万件', en: 'Up to 830,000 email addresses' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-10-28 発生、2026-11-05 公表', en: 'Occurred 28 Oct 2026; disclosed 5 Nov' },
      status: 'confirmed',
      note: {
        ja: 'ログイン ID・パスワード・取引暗証番号・取引情報・資産情報・出金先口座はアララに未提供のため漏えいなし。',
        en: 'Login IDs, passwords, trading PINs, transaction and asset information and withdrawal accounts were not provided to ARARA, so they were not leaked.',
      },
    },
  },
  'sega-arara': {
    trustBoundary: {
      ja: '委託先アララのメール配信サービスとセガの境界。',
      en: 'Boundary between vendor ARARA email delivery service and SEGA.',
    },
    impact: {
      count: {
        ja: 'メールアドレス 2,196,044 件（うち配信付随情報 92,273 件）',
        en: '2,196,044 email addresses (including 92,273 with delivery metadata)',
      },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-10-28 発生、2026-11-09 公表', en: 'Occurred 28 Oct 2026; disclosed 9 Nov' },
      status: 'confirmed',
      note: {
        ja: '氏名・生年月日・性別・住所・電話番号・カード情報・ログインパスワードは含まれない。',
        en: 'Names, dates of birth, gender, addresses, phone numbers, card data and login passwords were not included.',
      },
    },
  },
  'smbc-cf-2026-11': {
    trustBoundary: {
      ja: '保証業務システムと提携金融機関の境界。',
      en: 'Boundary between the guarantee business system and partner financial institutions.',
    },
    impact: {
      count: {
        ja: '件数・範囲は調査中（保証提携先の金融機関の顧客情報を含む）',
        en: 'Number and scope under investigation (includes customer information of partner financial institutions)',
      },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-11-02 発生・検知、2026-11-05 公表', en: 'Occurred and detected 2 Nov 2026; disclosed 5 Nov' },
      status: 'unknown',
      note: {
        ja: '外部へ送信されたデータに顧客個人情報が含まれていたことを確認。',
        en: 'Data sent externally was confirmed to contain customer personal information.',
      },
    },
  },
  'fukuoka-bank-smbc-cf': {
    trustBoundary: {
      ja: '提携先 SMBCコンシューマーファイナンスの保証システムと福岡銀行の境界。',
      en: 'Boundary between partner SMBC Consumer Finance guarantee system and Fukuoka Bank.',
    },
    impact: {
      count: { ja: '8,132 名（申込期間 2005 年 1 月〜2021 年 3 月）', en: '8,132 people (application period January 2005 to March 2021)' },
      unit: { ja: '名', en: 'people' },
      period: { ja: '2026-11-02 発生、2026-11-18 第 2 報', en: 'Occurred 2 Nov 2026; second report 18 Nov' },
      status: 'confirmed',
      note: {
        ja: '保証システムから外部へ送信されたデータに福岡銀行の顧客情報が含まれていたことを確認。',
        en: 'Data sent externally from the guarantee system was confirmed to contain Fukuoka Bank customer information.',
      },
    },
  },
  'ymirlink-2026-10': {
    trustBoundary: {
      ja: 'メール配信サービス「Cuenote FC」等と顧客企業の境界。',
      en: 'Boundary between email delivery services such as Cuenote FC and customer companies.',
    },
    impact: {
      count: {
        ja: 'Cuenote FC 49 システムで延べ 47,864,147 件、Cuenote BASE 190 件',
        en: '47,864,147 records across 49 Cuenote FC systems and 190 Cuenote BASE records',
      },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-10-16 発生・検知、2026-10-19 公表、2026-11-11 第 3 報', en: 'Occurred and detected 16 Oct 2026; disclosed 19 Oct; third report 11 Nov' },
      status: 'confirmed',
      note: {
        ja: 'メールアドレス、氏名等の属性情報。',
        en: 'Email addresses and attributes such as names.',
      },
    },
  },
  'peach-ymirlink': {
    trustBoundary: {
      ja: '委託先ユミルリンクのメール配信サービスと Peach Aviation の境界。',
      en: 'Boundary between vendor YmirLink email delivery service and Peach Aviation.',
    },
    impact: {
      count: { ja: '約 899 万件', en: 'About 8.99 million records' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-10-16 発生、2026-11-20 公表', en: 'Occurred 16 Oct 2026; disclosed 20 Nov' },
      status: 'confirmed',
      note: {
        ja: 'メールマガジン・通知メールの配信先メールアドレス等。',
        en: 'Email addresses and related data for newsletters and notification emails.',
      },
    },
  },
  'bandai-logipal-2026-10': {
    trustBoundary: {
      ja: '物流委託先バンダイロジパルの配送システムと BANDAI SPIRITS の境界。',
      en: 'Boundary between logistics vendor Bandai Logipal delivery system and BANDAI SPIRITS.',
    },
    impact: {
      count: {
        ja: '件数・範囲は調査中（氏名・住所・電話番号の一部）',
        en: 'Number and scope under investigation (some names, addresses and phone numbers)',
      },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-10-21 発覚、2026-10-26 公表', en: 'Discovered 21 Oct 2026; disclosed 26 Oct' },
      status: 'unknown',
      note: {
        ja: 'クレジットカード情報は含まれず、不正使用は確認されていない。',
        en: 'Credit card data was not included and no fraudulent use has been confirmed.',
      },
    },
  },
  'digital-agency-gss-files-2026-11': {
    trustBoundary: {
      ja: 'GSS のファイル共有サービスと外部の境界。',
      en: 'Boundary between the GSS file-sharing service and the outside.',
    },
    impact: {
      count: { ja: '件数・範囲は調査中', en: 'Number and scope under investigation' },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-07-30 発生、2026-11-12 検知、2026-11-20 公表', en: 'Occurred 30 Jul 2026; detected 12 Nov; disclosed 20 Nov' },
      status: 'unknown',
      note: {
        ja: '個人情報が含まれている可能性。',
        en: 'May contain personal information.',
      },
    },
  },
  'digital-agency-gss-vpn-2026-06': {
    trustBoundary: {
      ja: 'GSS の VPN 機器と外部の境界。',
      en: 'Boundary between the GSS VPN appliance and the outside.',
    },
    impact: {
      count: { ja: '約 24.6 万件', en: 'About 246,000 records' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-06-25 発生・検知、2026-09-11 公表', en: 'Occurred and detected 25 Jun 2026; disclosed 11 Sep' },
      status: 'confirmed',
      note: {
        ja: 'マイナンバー・金融機関口座情報・年金番号は含まれない。',
        en: 'My Number, bank account and pension numbers were not included.',
      },
    },
  },
  'sagawa-tracking-2026-09': {
    trustBoundary: {
      ja: '「お荷物問い合わせサービス」と外部の境界。',
      en: 'Boundary between the parcel inquiry service and the outside.',
    },
    impact: {
      count: { ja: '最大約 5,323 万件（同一人物の重複を含む）', en: 'Up to about 53.23 million records (including duplicates of the same person)' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-09-30 発生・検知、2026-10-01 公表', en: 'Occurred and detected 30 Sep 2026; disclosed 1 Oct' },
      status: 'confirmed',
      note: {
        ja: 'クレジットカード情報・パスワードは含まれない。',
        en: 'Credit card data and passwords were not included.',
      },
    },
  },
  'sagawa-baggage-2026-10': {
    trustBoundary: {
      ja: '「SAGAWA手ぶらサービス」の手荷物一時預かり Web 事前予約システムと外部の境界。',
      en: 'Boundary between the SAGAWA Tebura Service baggage storage web reservation system and the outside.',
    },
    impact: {
      count: { ja: '13,059 件（うち 36 件はカード番号下 4 桁を含む）', en: '13,059 records (36 of which included the last four digits of a card number)' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2026-11-14 発生、2026-11-16 判明、2026-11-20 公表', en: 'Occurred 14 Nov 2026; discovered 16 Nov; disclosed 20 Nov' },
      status: 'confirmed',
      note: {
        ja: '住所・カード番号全体は含まれない。',
        en: 'Addresses and full card numbers were not included.',
      },
    },
  },
  'doordash-2026-11': {
    trustBoundary: {
      ja: 'DoorDash の利用者情報システムと外部の境界。',
      en: 'Boundary between DoorDash user information systems and the outside.',
    },
    impact: {
      count: { ja: '件数は不明', en: 'Count unknown' },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-11 発生、2026-11-20 公表', en: 'Occurred Nov 2026; disclosed 20 Nov' },
      status: 'unknown',
      note: {
        ja: '完全な銀行口座情報・カード情報・パスワードは取得されていない。',
        en: 'No full bank account information, payment card information or passwords were accessed.',
      },
    },
  },
  'turnitin-2026-11': {
    trustBoundary: {
      ja: 'Turnitin の整合性製品システムと外部の境界。',
      en: 'Boundary between Turnitin integrity product systems and the outside.',
    },
    impact: {
      count: { ja: '件数・範囲は調査中（一部ユーザーの氏名・メールアドレス）', en: 'Number and scope under investigation (names and email addresses for a subset of users)' },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-10-01 発生、2026-11-23 検知・公表', en: 'Occurred 1 Oct 2026; detected and disclosed 23 Nov' },
      status: 'unknown',
      note: {
        ja: '学生の提出物へのアクセスは確認されていない。',
        en: 'No indication that student submissions were accessed.',
      },
    },
  },
  'mixpanel-2026-11': {
    trustBoundary: {
      ja: 'Mixpanel の SaaS と外部の境界。',
      en: 'Boundary between Mixpanel SaaS and the outside.',
    },
    impact: {
      count: { ja: '影響範囲は個別通知のとおり', en: 'Scope as stated in individual notifications' },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-11-26 発生、2026-11-30 検知、2026-12-04 公表', en: 'Occurred 26 Nov 2026; detected 30 Nov; disclosed 4 Dec' },
      status: 'unknown',
      note: {
        ja: '一部顧客のデータ。',
        en: 'Data of some customers.',
      },
    },
  },
  'tokai-univ-2025-11': {
    trustBoundary: {
      ja: '委託先のネットワークと東海大学の境界。',
      en: 'Boundary between the vendor network and Tokai University.',
    },
    impact: {
      count: { ja: '学生 76,314 人、のべ最大 193,118 人分', en: '76,314 students, up to 193,118 person-records in total' },
      unit: { ja: '人・人分', en: 'people / person-records' },
      period: { ja: '2025-11-14 第 1 報、2026-02-18 第 2 報', en: 'First report 14 Nov 2025; second report 18 Feb 2026' },
      status: 'confirmed',
      note: {
        ja: '学内ネットワークへの直接的な侵入の形跡は確認されていない。',
        en: 'No direct intrusion into the university network has been confirmed.',
      },
    },
  },
  'anabuki-housing-2026-02': {
    trustBoundary: {
      ja: '「あなぶきの賃貸」の Web サービスと外部の境界。',
      en: 'Boundary between the Anabuki no Chintai web service and the outside.',
    },
    impact: {
      count: { ja: '件数・範囲は調査中', en: 'Number and scope under investigation' },
      unit: { ja: '不明', en: 'Unknown' },
      period: { ja: '2026-02-03 発生・検知・公表', en: 'Occurred, detected and disclosed 3 Feb 2026' },
      status: 'unknown',
      note: {
        ja: '会員情報（氏名、住所、電話番号、メールアドレス、生年月日、物件情報など）。',
        en: 'Member information (names, addresses, phone numbers, email addresses, dates of birth, property information and so on).',
      },
    },
  },
  'toyota-2023-05': {
    trustBoundary: {
      ja: 'クラウド環境と外部の境界。',
      en: 'Boundary between the cloud environment and the outside.',
    },
    impact: {
      count: { ja: '約 215 万台分', en: 'About 2.15 million vehicles' },
      unit: { ja: '台', en: 'vehicles' },
      period: { ja: '2015-02-09 発生、2023-05-12 検知、2023-05-31 公表', en: 'Occurred 9 Feb 2015; detected 12 May 2023; disclosed 31 May 2023' },
      status: 'confirmed',
      note: {
        ja: '車両の ID、車台番号、位置情報、走行時間など。',
        en: 'Vehicle IDs, chassis numbers, location data, travel times and so on.',
      },
    },
  },
  'yojiya-2026-11': {
    trustBoundary: {
      ja: '会員情報取得 API と外部の境界。',
      en: 'Boundary between the member information API and the outside.',
    },
    impact: {
      count: { ja: '確認済み 131,557 名、潜在的 134,344 名', en: '131,557 confirmed and up to 134,344 potentially affected people' },
      unit: { ja: '名', en: 'people' },
      period: { ja: '2026-11-07 発生・検知、2026-11-09 公表', en: 'Occurred and detected 7 Nov 2026; disclosed 9 Nov' },
      status: 'confirmed',
      note: {
        ja: 'クレジットカード情報等の決済情報・会員ログインパスワードは保持していない。',
        en: 'Payment card data and member login passwords were not stored.',
      },
    },
  },
  'target-2013': {
    trustBoundary: {
      ja: '小売店舗の決済システムと外部の境界。カード情報と顧客情報の両方が関係したと公表。',
      en: 'Boundary between store payment systems and the outside. The disclosure says payment card data and customer data were both involved.',
    },
    impact: {
      count: { ja: '約 4,000 万件のカードアカウント、最大 7,000 万人の顧客情報', en: 'About 40 million card accounts and up to 70 million customer records' },
      unit: { ja: '件・人', en: 'records and people' },
      period: { ja: '2013-11-27〜2013-12-15 発生、2013-12-19 公表、2014-01-10 追加公表', en: 'Occurred 27 Nov–15 Dec 2013; disclosed 19 Dec 2013; updated 10 Jan 2014' },
      status: 'confirmed',
      note: { ja: 'カード情報と氏名・住所等は別に公表された。後年の調査で範囲が修正される可能性がある。', en: 'Card data and names/addresses were disclosed separately. Later investigations may revise the scope.' },
    },
  },
  'marriott-2018': {
    trustBoundary: {
      ja: 'Starwood 予約データベースと外部の境界。',
      en: 'Boundary between the Starwood guest reservation database and the outside.',
    },
    impact: {
      count: { ja: '最大 5 億人', en: 'Up to 500 million guests' },
      unit: { ja: '人', en: 'guests' },
      period: { ja: '2018-09-08 内部ツールが警戒、2018-11-19 不正アクセス確認、2018-11-30 公表', en: 'Internal tool alerted 8 Sep 2018; unauthorised access confirmed 19 Nov 2018; disclosed 30 Nov 2018' },
      status: 'estimated',
      note: { ja: '公表時点の最大値。決済カード番号と一部パスポート番号は AES-128 で暗号化。', en: 'Maximum stated at disclosure. Payment card numbers and some passport numbers were AES-128 encrypted.' },
    },
  },
  'equifax-2017': {
    trustBoundary: {
      ja: 'Web アプリケーションと外部の境界。Apache Struts の既知脆弱性が悪用された。',
      en: 'Boundary between the web application and the outside. A known Apache Struts vulnerability was exploited.',
    },
    impact: {
      count: { ja: '約 1 億 4,700 万人（米国）', en: 'About 147 million people (US)' },
      unit: { ja: '人', en: 'people' },
      period: { ja: '2017-05-13〜2017-07-29 の不正アクセス、2017-09-07 公表', en: 'Unauthorised access 13 May–29 Jul 2017; disclosed 7 Sep 2017' },
      status: 'estimated',
      note: { ja: '判明後の追加調査で人数が修正された。', en: 'The count was revised as the investigation continued.' },
    },
  },
  'capital-one-2019': {
    trustBoundary: {
      ja: 'クラウド環境の WAF と外部の境界。設定不備の WAF を経由した SSRF とされる。',
      en: 'Boundary between the cloud WAF and the outside. Described as an SSRF through a misconfigured WAF.',
    },
    impact: {
      count: { ja: '約 1 億人（米国・カナダ）', en: 'About 100 million people (US and Canada)' },
      unit: { ja: '人', en: 'people' },
      period: { ja: '2019-03-22〜2019-07-19 のデータアクセス、2019-07-29 公表', en: 'Data access 22 Mar–19 Jul 2019; disclosed 29 Jul 2019' },
      status: 'confirmed',
      note: { ja: '信用スコアや自己申告の収入なども含む。', en: 'Credit scores and self-reported income were among the data.' },
    },
  },
  'solarwinds-2020': {
    trustBoundary: {
      ja: 'Orion 製品のビルド・配布基盤と顧客環境の境界。ビルドプロセスへのコード挿入。',
      en: 'Boundary between the Orion build and distribution pipeline and customer environments. Code was inserted into the build process.',
    },
    impact: {
      count: { ja: '約 18,000 顧客が Orion を導入', en: 'About 18,000 customers had Orion installed' },
      unit: { ja: '顧客', en: 'customers' },
      period: { ja: '2020-03〜2020-06 のビルドへのコード挿入、2020-12-13 検知、2020-12-14 公表', en: 'Code inserted Mar–Jun 2020; detected 13 Dec 2020; disclosed 14 Dec 2020' },
      status: 'confirmed',
      note: { ja: '影響を受けた顧客の範囲は調査中とされた。', en: 'The range of affected customers was under investigation.' },
    },
  },
  'colonial-pipeline-2021': {
    trustBoundary: {
      ja: '事業ネットワークと IT ネットワークの境界。ランサムウェアにより事業停止。',
      en: 'Boundary between the operational network and IT. Ransomware caused a shutdown of operations.',
    },
    impact: {
      count: { ja: 'パイプラインの操業停止、個人情報の漏えいは確認されていない', en: 'Pipeline shutdown; no personal data leak confirmed' },
      unit: { ja: '影響は供給と操業', en: 'supply and operations' },
      period: { ja: '2021-05-07 公表・操業停止', en: 'Disclosed and shut down 7 May 2021' },
      status: 'confirmed',
      note: { ja: '金銭的損失や身代金の詳細は公表資料ごとに異なる。', en: 'Details of financial loss and ransom differ between sources.' },
    },
  },
  'moveit-2023': {
    trustBoundary: {
      ja: 'MOVEit Transfer と外部の境界。CVE-2023-35708 を悪用したデータ窃取。',
      en: 'Boundary between MOVEit Transfer and the outside. CVE-2023-35708 was exploited to steal data.',
    },
    impact: {
      count: { ja: '多数の利用組織・被害者数は調査中', en: 'Many organisations and victims under investigation' },
      unit: { ja: '組織・人', en: 'organisations and people' },
      period: { ja: '2023-05-27 以降に悪用、2023-06-15 アドバイザリ・公表', en: 'Exploited from 27 May 2023; advisory and disclosure 15 Jun 2023' },
      status: 'unknown',
      note: { ja: '影響の全容は調査中。', en: 'The full scope was under investigation.' },
    },
  },
  'wannacry-2017': {
    trustBoundary: {
      ja: 'NHS の Windows 端末とネットワークの境界。SMB の脆弱性 MS17-010 を悪用。',
      en: 'Boundary between NHS Windows devices and networks. The SMB vulnerability MS17-010 was exploited.',
    },
    impact: {
      count: { ja: '60 以上の NHS トラストが影響', en: 'More than 60 NHS trusts affected' },
      unit: { ja: 'トラスト', en: 'trusts' },
      period: { ja: '2017-05-12 発生・公表', en: 'Occurred and disclosed 12 May 2017' },
      status: 'confirmed',
      note: { ja: '診療の延期・キャンセルが発生。', en: 'Appointments were postponed or cancelled.' },
    },
  },
  'kaseya-2021': {
    trustBoundary: {
      ja: 'Kaseya VSA と MSP・顧客の境界。VSA の脆弱性を悪用したサプライチェーン攻撃。',
      en: 'Boundary between Kaseya VSA and MSPs/customers. A supply-chain attack exploiting a VSA vulnerability.',
    },
    impact: {
      count: { ja: 'VSA を利用する MSP とその顧客', en: 'MSPs using VSA and their customers' },
      unit: { ja: '組織', en: 'MSPs and customers' },
      period: { ja: '2021-07-02 発生・公表', en: 'Occurred and disclosed 2 Jul 2021' },
      status: 'unknown',
      note: { ja: '影響範囲の集計は公表資料ごとに異なる。', en: 'Affected-scope counts differ between sources.' },
    },
  },
  'lastpass-2022': {
    trustBoundary: {
      ja: 'クラmage クラウドストレージと開発環境の境界。',
      en: 'Boundary between cloud storage and the development environment.',
    },
    impact: {
      count: { ja: '顧客のパスワード保管庫（暗号化データ）', en: 'Customers’ password vaults (encrypted data)' },
      unit: { ja: '不明', en: 'unknown' },
      period: { ja: '2022-08 開発環境、2022-11 クラウドストレージ、2022-12-22 公表', en: 'Aug 2022 development environment; Nov 2022 cloud storage; disclosed 22 Dec 2022' },
      status: 'unknown',
      note: { ja: '暗号化された保管庫データが対象。', en: 'Encrypted vault data was involved.' },
    },
  },
  'change-healthcare-2024': {
    trustBoundary: {
      ja: '医療請求処理サービスと利用組織の境界。ランサムウェアにより広範囲に停止。',
      en: 'Boundary between the healthcare billing service and the organisations using it. Ransomware caused widespread disruption.',
    },
    impact: {
      count: { ja: '米国の医療保険・請求処理の広範囲な停止', en: 'Widespread disruption to US healthcare billing and claims processing' },
      unit: { ja: 'システム・利用組織', en: 'systems and organisations' },
      period: { ja: '2024-02 発生、2024-02-21 公表', en: 'Occurred Feb 2024; disclosed 21 Feb 2024' },
      status: 'confirmed',
      note: { ja: '患者・医療提供者に影響。', en: 'Affected patients and providers.' },
    },
  },
  'nenkin-2015': {
    trustBoundary: {
      ja: '年金機構の内部ネットワークと外部の境界。ウイルスメール経由の不正アクセス。',
      en: 'Boundary between the pension agency’s internal network and the outside. Unauthorised access through a virus email.',
    },
    impact: {
      count: { ja: '約 125 万件の個人情報', en: 'About 1.25 million personal records' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2015-05-28 検知、2015-06-12 公表', en: 'Detected 28 May 2015; disclosed 12 Jun 2015' },
      status: 'estimated',
      note: { ja: '基礎年金番号・氏名・生年月日・住所など。', en: 'Basic pension numbers, names, dates of birth, addresses and more.' },
    },
  },
  'benesse-2014': {
    trustBoundary: {
      ja: 'グループ会社の業務委託先と自社システムの境界。元委託先社員による不正アクセス。',
      en: 'Boundary between the group company, its subcontractor and its systems. Unauthorised access by a former subcontractor employee.',
    },
    impact: {
      count: { ja: '約 3,504 万件（実態は約 2,895 万件と推計）', en: 'About 35.04 million records (the estimate is about 28.95 million)' },
      unit: { ja: '件', en: 'records' },
      period: { ja: '2014-06-27 検知、2014-07-07 公表', en: 'Detected 27 Jun 2014; disclosed 7 Jul 2014' },
      status: 'estimated',
      note: { ja: '氏名・性別・生年月日・住所・電話番号・メールアドレスなど。', en: 'Names, sex, dates of birth, addresses, phone numbers, email addresses and more.' },
    },
  },
};
