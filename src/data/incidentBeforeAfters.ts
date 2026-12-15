/**
 * 実在事故から学ぶ仮想対策の Before / After 比較データ。
 *
 * 大切な区別:
 * - 事故の事実（影響・確認できたこと・不明なこと・対応・出典）は `cases.ts` の
 *   REAL_INCIDENTS を正本とする。ここには事実を書き写さない。
 * - ここに置くのは、公開情報から抽出した学習テーマを、教材用の架空の構成と
 *   仮想対策に置き換えたモデルだけ。実在の構成・実際に採用された対策・
 *   原因の特定を再現するものではない。
 * - 判定は `compareDesign` を共有し、独自の判定ロジックは持たない。
 */

import type { DesignSnapshot } from '../lib/compare.ts';
import type { Localized } from './cases.ts';

export interface IncidentBeforeAfter {
  /** REAL_INCIDENTS の id。事実・出典・対応はここから引く。 */
  incidentId: string;
  /** この比較で扱う学習テーマ。実事故の原因と断定しない。 */
  theme: Localized;
  /** 実事故のどの点を、どの入力に置き換えたか。 */
  model: Localized;
  /** 実事故との違い・非公表事項・モデルの限界。 */
  fictional: Localized;
  /** 仮想モデルの変更前。 */
  before: DesignSnapshot;
  /** 仮想モデルの変更後。 */
  after: DesignSnapshot;
  /** 仮想対策の中身（入力項目との対応）。 */
  changes: Localized[];
  /** 復旧の観点。比較エンジンは採点しない。 */
  recovery: Localized;
  /** このケース固有の追加確認。 */
  checks: Localized[];
  /** 比較エンジンの入力軸では表せない対策・確認。 */
  unmodeled: Localized[];
}

const BASE = {
  exposure: 'internet',
  auth: 'password',
  personalData: 'yes',
  externalCalls: 'yes',
  adminPath: 'yes',
  network: 'flat',
  waf: 'no',
  dbPrivilege: 'shared',
  tls: 'yes',
  defenses: [],
} as const satisfies DesignSnapshot;

export const INCIDENT_BEFORE_AFTERS: IncidentBeforeAfter[] = [
  {
    incidentId: 'plaid-karte',
    theme: {
      ja: '委託先の公開経路の脆弱性と、契約終了後に残ったデータ・認証情報',
      en: 'A vendor’s public-path vulnerability and data or credentials left after contract end',
    },
    model: {
      ja: '実事故で公表された「公開経路の内部処理の脆弱性」と「契約終了後の削除運用の不備」を、教材用に公開 Web アプリの入力処理と認可のモデルに置き換えた。修正前を Before、入力の解釈を修正した状態を After とする。',
      en: 'The published “vulnerability in internal processing on a public path” and “deletion-process failures after contract end” are recast, for learning, as input handling and authorization in a public web application. Before is unfixed; After applies the fix to input handling.',
    },
    fictional: {
      ja: '公開資料では脆弱性の種類・修正内容・侵入経路の詳細は非公表。このモデルの構成・入力値・修正は、実在のシステムや実際の対策を再現したものではない。',
      en: 'The disclosure does not publish the vulnerability type, the fix or the detailed intrusion path. This model’s layout, inputs and fix do not reproduce the real system or the actual response.',
    },
    before: { ...BASE, defenses: [] },
    after: { ...BASE, defenses: ['code-fix'] },
    changes: [
      {
        ja: '仮想モデルでは、公開経路の入力の解釈を修正し、原因を断つ対策（アプリ・設定の修正）を After に入れた。',
        en: 'In the virtual model, input handling on the public path is fixed, so the After state adds a root-cause fix (application and configuration fix).',
      },
    ],
    recovery: {
      ja: '実事故では全サービスを停止し、認証情報を無効化し、攻撃元を遮断したうえで、第三者検証とサービス再開の準備が進められている。仮想モデルでは、この復旧手順の成否や期間は判定しない。',
      en: 'In the real incident, all services were stopped, credentials invalidated, the source blocked, and an independent review and reopening preparation followed. The virtual model does not judge whether that recovery worked or how long it took.',
    },
    checks: [
      {
        ja: '契約終了後に削除されるべきデータ・認証情報が実際に消えているか、棚卸しで確認する。',
        en: 'Confirm through an inventory that data and credentials due for deletion after contract end are actually gone.',
      },
      {
        ja: '連携に使う認証情報の権限を最小化し、失効手順が自動で動くかを確認する。',
        en: 'Minimize the privileges of integration credentials and confirm that revocation runs automatically.',
      },
      {
        ja: '公開経路の修正が、公表されていない実際の脆弱性に届いているかは一次資料で確認する。',
        en: 'Check against primary sources whether the fix reaches the actual vulnerability, which is not published.',
      },
    ],
    unmodeled: [
      {
        ja: '契約終了後のデータ削除の自動化',
        en: 'Automated deletion of data after contract end',
      },
      {
        ja: '連携鍵の最小権限・短命化',
        en: 'Least-privilege, short-lived integration keys',
      },
      {
        ja: '第三者検証とサービス再開の判断',
        en: 'Independent validation and reopening decisions',
      },
    ],
  },
  {
    incidentId: 'smarthr-notion-ai',
    theme: {
      ja: 'AI の再委託先へ渡る入力データの範囲',
      en: 'The scope of data passed to an AI subprocessor',
    },
    model: {
      ja: '実事故の「AI 機能の再委託先への不正アクセス」を、教材用に外部サービスへ送るデータの扱いのモデルに置き換えた。Before は DB の権限がアプリ共通、After は用途別の最小権限にした状態。',
      en: 'The published “unauthorised access to an AI function’s subprocessor” is recast, for learning, as how data sent to an external service is scoped. Before uses shared app-wide DB privileges; After uses least privilege per use.',
    },
    fictional: {
      ja: '実事故では Fireworks AI への不正アクセスが公表されているが、入力したデータの範囲や漏えい件数の詳細は調査中。このモデルの「DB の権限」は AI へ渡るデータ範囲の比喩であり、実際の設定ではない。',
      en: 'The disclosure confirms unauthorised access to Fireworks AI, but the scope of entered data and the record count were still under investigation. “DB privileges” here is a metaphor for the data scope sent to AI, not an actual setting.',
    },
    before: { ...BASE, adminPath: 'unknown', defenses: [] },
    after: { ...BASE, adminPath: 'unknown', dbPrivilege: 'least-privilege' },
    changes: [
      {
        ja: '仮想モデルでは、外部へ渡るデータの範囲を狭めることを「DB の権限を用途別の最小権限にする」と置き換えた。',
        en: 'In the virtual model, narrowing the data scope sent outside is represented by “least-privilege DB permissions per use”.',
      },
    ],
    recovery: {
      ja: '実事故では、Notion 側の接続停止・データ削除と、SmartHR 側の個人情報保護委員会への報告・影響範囲の精査が行われた。仮想モデルでは、削除や通知の成否は判定しない。',
      en: 'In the real incident, Notion disconnected the vendor and deleted data, while SmartHR reported to the regulator and reviewed the scope. The virtual model does not judge whether deletion or notification succeeded.',
    },
    checks: [
      {
        ja: 'Notion AI の入力内容のうち、個人情報・認証情報が含まれていないかを確認する。',
        en: 'Confirm that personal data and credentials are not included in what is entered into Notion AI.',
      },
      {
        ja: '再委託先の一覧と、契約上の削除・通知の連絡経路を確認する。',
        en: 'Confirm the subprocessor list and the contractual contacts for deletion and notification.',
      },
      {
        ja: '最小権限化が、ログやバックアップを含む実際のデータフロー全体に効いているか確認する。',
        en: 'Confirm that the narrower scope covers the whole data flow, including logs and backups.',
      },
    ],
    unmodeled: [
      {
        ja: '再委託先の管理と契約',
        en: 'Subprocessor management and contracts',
      },
      {
        ja: '入力規則と利用者教育',
        en: 'Input rules and user training',
      },
      {
        ja: '漏えい後の削除・通知',
        en: 'Deletion and notification after a leak',
      },
    ],
  },
  {
    incidentId: '1password-github',
    theme: {
      ja: '開発者アカウントの侵害から配布経路・CI/CD を経由した到達',
      en: 'Reaching through delivery paths and CI/CD from a compromised developer account',
    },
    model: {
      ja: '実事故の「従業員の企業向け GitHub アカウント侵害を起点とした、コード配布経路と CI/CD の悪用」を、教材用に公開 Web アプリの認証モデルに置き換えた。Before はパスワードのみ、After は多要素認証にした状態。',
      en: 'The published “compromised employee GitHub account leading to abuse of the code delivery path and CI/CD” is recast, for learning, as authentication for a public web application. Before uses password only; After adds multi-factor authentication.',
    },
    fictional: {
      ja: '実事故の初期侵入経路と RCA は未公表。公開資料は「GitHub・CI/CD・端末の統制強化」と述べているが、このモデルの多要素認証が実際に採用された対策として確認されたものではない。',
      en: 'The initial access path and root cause analysis are not published. The disclosure mentions tightened GitHub, CI/CD and endpoint controls, but the multi-factor authentication in this model is not a confirmed measure from the incident.',
    },
    before: { ...BASE, defenses: [] },
    after: { ...BASE, auth: 'mfa' },
    changes: [
      {
        ja: '仮想モデルでは、開発者アカウントの保護を「認証を多要素認証にする」と置き換えた。到達できる範囲が狭まるかを確認する。',
        en: 'In the virtual model, protecting the developer account is represented by “require multi-factor authentication”. See whether the reachable range narrows.',
      },
    ],
    recovery: {
      ja: '実事故では該当アカウントの無効化、トークン失効、内部認証情報のローテーション、招待・復旧コードの延長、第三者による検証が行われた。仮想モデルでは、侵害後の封じ込めの成否は判定しない。',
      en: 'In the real incident, the account was disabled, tokens revoked, internal credentials rotated, invite and recovery codes lengthened, and independent validation brought in. The virtual model does not judge whether containment succeeded.',
    },
    checks: [
      {
        ja: '配布経路と CI/CD の権限が、顧客データへ到達できるかを確認する。',
        en: 'Confirm whether delivery-path and CI/CD privileges can reach customer data.',
      },
      {
        ja: 'トークン・公開鍵が単独で悪用できない設計になっているか確認する。',
        en: 'Confirm that leaked tokens or public keys cannot be abused on their own.',
      },
      {
        ja: 'GitHub・CI/CD・端末の統制が実際に有効か、監査ログで確認する。',
        en: 'Check audit logs to confirm that GitHub, CI/CD and endpoint controls actually work.',
      },
    ],
    unmodeled: [
      {
        ja: '配布経路の保護とレビュー',
        en: 'Protection and review of delivery paths',
      },
      {
        ja: 'CI/CD の権限分離',
        en: 'Privilege separation in CI/CD',
      },
      {
        ja: 'トークン失効とローテーション',
        en: 'Token revocation and rotation',
      },
      {
        ja: '端末統制',
        en: 'Endpoint controls',
      },
    ],
  },
  {
    incidentId: 'suntory-cloud-files',
    theme: {
      ja: '外部クラウド上のファイルへの不正アクセスを監視で見つける',
      en: 'Detecting unauthorised access to files in an external cloud service through monitoring',
    },
    model: {
      ja: '実事故の「外部クラウドサービスへの第三者による不正アクセスとファイル取得」を、教材用に監視を追加した場合のモデルに置き換えた。Before は監視なし、After は監視・アラートを追加した状態。',
      en: 'The published “third-party unauthorised access to an external cloud service and file downloads” is recast, for learning, as a model with monitoring added. Before has no monitoring; After adds monitoring and alerts.',
    },
    fictional: {
      ja: '実事故では侵入経路・悪用された設定や脆弱性は公表されていない。監視を追加しても原因が消えるとは言えず、検知できるかはログと対象経路次第。このモデルは権限や共有設定の実際を表していない。',
      en: 'The disclosure does not publish the intrusion path or the setting or vulnerability abused. Adding monitoring does not remove the cause, and detection depends on logs and paths. This model does not represent the actual permissions or sharing settings.',
    },
    before: {
      ...BASE,
      adminPath: 'unknown',
      network: 'unknown',
      dbPrivilege: 'unknown',
      tls: 'unknown',
      defenses: [],
    },
    after: {
      ...BASE,
      adminPath: 'unknown',
      network: 'unknown',
      dbPrivilege: 'unknown',
      tls: 'unknown',
      defenses: ['monitoring'],
    },
    changes: [
      {
        ja: '仮想モデルでは、検知を早める対策として「監視・アラート」だけを After に追加した。原因は残る。',
        en: 'In the virtual model, only monitoring and alerts are added in After to detect sooner. The cause remains.',
      },
    ],
    recovery: {
      ja: '実事故では不正アクセスの遮断、被害拡大の防止、個人情報保護委員会への報告、対象者への個別連絡が行われた。仮想モデルでは、検知から遮断までの時間や復旧の成否は判定しない。',
      en: 'In the real incident, access was blocked, the impact contained, the regulator notified and affected people contacted individually. The virtual model does not judge the time from detection to containment or whether recovery succeeded.',
    },
    checks: [
      {
        ja: '監視が実際に対象の経路とログを拾えるかを確認する。',
        en: 'Confirm that monitoring actually captures the relevant path and logs.',
      },
      {
        ja: 'ファイルの公開範囲・共有設定・権限を確認する。',
        en: 'Confirm the files’ exposure, sharing settings and permissions.',
      },
      {
        ja: '検知したときに誰が遮断するか、手順と連絡先を確認する。',
        en: 'Confirm who blocks access when detection fires, and the procedure and contacts.',
      },
    ],
    unmodeled: [
      {
        ja: 'ファイルの公開範囲・共有設定の点検',
        en: 'Reviewing file exposure and sharing settings',
      },
      {
        ja: '検知から遮断までの手順',
        en: 'The procedure from detection to containment',
      },
      {
        ja: '初動・報告の体制',
        en: 'Initial response and reporting structure',
      },
    ],
  },
];
