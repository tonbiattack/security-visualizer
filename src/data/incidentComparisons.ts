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
};
