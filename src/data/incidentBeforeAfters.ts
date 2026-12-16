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
  {
    incidentId: 'arara-2026-11',
    theme: {
      ja: 'メール配信委託先の侵害で、信頼される配信経路から不審メールが送られる',
      en: 'A compromised email delivery vendor sending suspicious mail from a trusted delivery path',
    },
    model: {
      ja: '実事故の「メール配信サービスへの不正アクセスと、その基盤から送られた不審メール」を、教材用に送信連携の検知モデルへ置き換えた。Before は監視なし、After は配信経路の異常検知とレート制限を追加した状態。',
      en: 'The published “unauthorised access to the email delivery service and suspicious mail sent from that platform” is recast, for learning, as detection for an outbound delivery integration. Before has no monitoring; After adds anomaly detection and rate limiting on the delivery path.',
    },
    fictional: {
      ja: '実事故では侵入経路・脆弱性の詳細が調査中。このモデルの監視は実際に導入された対策ではなく、送信経路の異常に気づくための学習上の仮想モデル。',
      en: 'The intrusion path and vulnerability details remain under investigation. The monitoring here is not a confirmed measure from the incident; it is a learning model for noticing anomalies on a delivery path.',
    },
    before: { ...BASE, adminPath: 'unknown', defenses: [] },
    after: { ...BASE, adminPath: 'unknown', defenses: ['rate-limit', 'monitoring'] },
    changes: [
      {
        ja: '仮想モデルでは、送信量や宛先の急変を検知し、大量送信を抑える対策を After に追加した。原因は残る。',
        en: 'In the virtual model, After adds detection of sudden changes in volume or recipients and controls on bulk sending. The cause remains.',
      },
    ],
    recovery: {
      ja: '実事故では不正アクセス環境の遮断、サービスの全面停止、外部専門家による調査、認証情報の全面的な変更が行われた。仮想モデルでは、停止・再開の成否や期間は判定しない。',
      en: 'In the real incident, the abused environments were blocked, the service fully stopped, an external expert investigation commissioned and credentials fully changed. The virtual model does not judge whether the stop or restart worked, or how long it took.',
    },
    checks: [
      {
        ja: '委託先の侵害時に、自社のメール配信を止める手順と連絡先が決まっているか確認する。',
        en: 'Confirm the procedure and contacts for stopping your own email delivery if the vendor is compromised.',
      },
      {
        ja: '送信ドメイン認証は正規の配信基盤からの不審メールを止められないことを踏まえ、本文の要求を疑う案内があるか確認する。',
        en: 'Given that sender authentication cannot stop suspicious mail from a legitimate delivery platform, confirm that people are told to question the request in the body.',
      },
      {
        ja: '監視が対象の送信経路とログを実際に拾えるか確認する。',
        en: 'Confirm that the monitoring captures the relevant delivery path and logs.',
      },
    ],
    unmodeled: [
      {
        ja: '委託先との契約・監査権限',
        en: 'Contracts and audit rights for vendors',
      },
      {
        ja: '送信停止の連絡体制',
        en: 'Contacts and procedures for stopping delivery',
      },
      {
        ja: '顧客への事前の注意喚起',
        en: 'Advance customer communication',
      },
    ],
  },
  {
    incidentId: 'yojiya-2026-11',
    theme: {
      ja: 'API 認証キーの漏えいを前提にした利用元の制限',
      en: 'Restricting where an API key can be used, assuming the key may leak',
    },
    model: {
      ja: '実事故の「会員情報取得 API への外部からの不正アクセスと API 認証キーの不正利用」を、教材用に API の到達範囲のモデルへ置き換えた。Before はインターネットから到達可能、After は特定環境からのみ到達可能にした状態。',
      en: 'The published “external unauthorised access to the member information API and misuse of an API authentication key” is recast, for learning, as the reach of an API. Before is reachable from the internet; After is reachable only from a specific environment.',
    },
    fictional: {
      ja: '実事故では認証キーが流出した具体的な経路は調査中。このモデルの「特定環境」は、公表された対応方針を学習用に単純化したもので、実際の設定を再現しない。',
      en: 'The specific route by which the key leaked remains under investigation. The “specific environment” here is a simplified learning representation of the published response direction, not an actual setting.',
    },
    before: { ...BASE },
    after: { ...BASE, exposure: 'intranet' },
    changes: [
      {
        ja: '仮想モデルでは、API の到達範囲を外部から社内の特定環境へ限定することを、公開範囲の変更として After に置き換えた。',
        en: 'In the virtual model, limiting API reach from the internet to a specific internal environment is represented as a change in exposure in After.',
      },
    ],
    recovery: {
      ja: '実事故では API 認証キーの無効化と新キー発行、不正アクセス元 IP の遮断、当局への報告、対象者への連絡が行われた。仮想モデルでは、失効や通知の成否は判定しない。',
      en: 'In the real incident, the API key was revoked and reissued, source IPs blocked, authorities notified and affected people contacted. The virtual model does not judge whether revocation or notification succeeded.',
    },
    checks: [
      {
        ja: 'API 認証キーの発行・保管・失効手順と、利用元を限定できるかを確認する。',
        en: 'Confirm how API keys are issued, stored and revoked, and whether caller restrictions are possible.',
      },
      {
        ja: '退会した会員の情報をどこまで、いつまで保持しているかを確認する。',
        en: 'Confirm how much withdrawn-member data is retained and for how long.',
      },
      {
        ja: '公開範囲を限定しても、認証キーが使える範囲そのものが最小か確認する。',
        en: 'Even with reach restricted, confirm that the key itself can do no more than necessary.',
      },
    ],
    unmodeled: [
      {
        ja: '認証キーの利用条件と発行手順',
        en: 'Key usage conditions and issuance procedures',
      },
      {
        ja: '退会者データの保持期間と削除方針',
        en: 'Retention periods and deletion policy for withdrawn members',
      },
      {
        ja: '検知後の失効・遮断手順',
        en: 'Revocation and blocking procedures after detection',
      },
    ],
  },
  {
    incidentId: 'bandai-logipal-2026-10',
    theme: {
      ja: '物流委託先の侵害に備えた業務停止と顧客通知',
      en: 'Business continuity and customer notification for a logistics vendor compromise',
    },
    model: {
      ja: '実事故の「物流システムへの不正アクセスと出荷システムの一時停止」を、教材用に委託先との接続を分離するネットワークモデルへ置き換えた。Before は単一のフラットなネットワーク、After は分離と監視を追加した状態。',
      en: 'The published “unauthorised access to a logistics system and temporary suspension of the shipping system” is recast, for learning, as separation of the connection to the vendor. Before is a flat network; After adds segmentation and monitoring.',
    },
    fictional: {
      ja: '実事故では漏えい件数・範囲・侵入経路が調査中。このモデルのネットワーク分離は実際に採用された対策を再現するものではなく、委託先の侵害を前提とした学習用モデル。',
      en: 'The number, scope and intrusion path remain under investigation. The segmentation here does not reproduce the actual measures; it is a learning model that assumes a vendor compromise.',
    },
    before: { ...BASE, network: 'flat', defenses: [] },
    after: { ...BASE, network: 'segmented', defenses: ['monitoring'] },
    changes: [
      {
        ja: '仮想モデルでは、委託先との接続を隔離し、不正アクセスの痕跡を検知する監視を After に追加した。到達できる範囲は狭まるが、原因は残る。',
        en: 'In the virtual model, After isolates the vendor connection and adds monitoring to detect traces of unauthorised access. Reach narrows, but the cause remains.',
      },
    ],
    recovery: {
      ja: '実事故では出荷システムの一時停止、不正アクセス痕跡サーバーの停止、ネットワーク経路の遮断、顧客への通知が行われた。仮想モデルでは、停止期間や通知の成否は判定しない。',
      en: 'In the real incident, the shipping system was suspended, the server with traces was stopped, network paths blocked and customers notified. The virtual model does not judge the outage length or whether notification succeeded.',
    },
    checks: [
      {
        ja: '委託先に渡しているデータの種類と範囲を棚卸しする。',
        en: 'Inventory the kinds and scope of data shared with the vendor.',
      },
      {
        ja: '委託先システムの停止時に、代替の出荷・受付手順があるか確認する。',
        en: 'Confirm whether alternate shipping and intake procedures exist if the vendor system stops.',
      },
      {
        ja: '監視が対象のログと経路を実際に拾えるか確認する。',
        en: 'Confirm that the monitoring actually captures the relevant logs and paths.',
      },
    ],
    unmodeled: [
      {
        ja: '委託先とのデータ範囲の棚卸し',
        en: 'Inventory of data shared with the vendor',
      },
      {
        ja: '業務継続手順と顧客通知',
        en: 'Business continuity procedures and customer notification',
      },
      {
        ja: '委託先の監査',
        en: 'Vendor audits',
      },
    ],
  },
  {
    incidentId: 'sagawa-tracking-2026-09',
    theme: {
      ja: '公開問い合わせインターフェースの認可と悪用速度の制限',
      en: 'Authorisation and rate limiting for a public inquiry interface',
    },
    model: {
      ja: '実事故の「お荷物問い合わせサービスへの不正アクセス」を、教材用に公開インターフェースの認可モデルへ置き換えた。Before は認証なしで問い合わせ番号だけで引ける状態、After は認証の必須化とレート制限を追加した状態。',
      en: 'The published “unauthorised access to the parcel inquiry service” is recast, for learning, as authorisation for a public interface. Before allows lookup by tracking number with no authentication; After requires authentication and adds rate limiting.',
    },
    fictional: {
      ja: '実事故では侵入経路・悪用の有無が調査中。認可やレート制限が実際の原因だったと公表されたわけではなく、公開問い合わせ機能の設計を学ぶための仮想モデル。',
      en: 'The intrusion path and whether data was misused remain under investigation. Authorisation or rate limiting was not published as the actual cause; this is a virtual model for learning the design of a public inquiry feature.',
    },
    before: { ...BASE, auth: 'none', defenses: [] },
    after: { ...BASE, auth: 'mfa', defenses: ['rate-limit'] },
    changes: [
      {
        ja: '仮想モデルでは、問い合わせのたびに利用者を確認する認証必須化と、大量の問い合わせを抑えるレート制限を After に追加した。',
        en: 'In the virtual model, After adds authentication for each inquiry and rate limiting to curb bulk lookups.',
      },
    ],
    recovery: {
      ja: '実事故では外部からのアクセス遮断、一部 Web サービスの停止、第三者専門機関による点検、問い合わせサービスの再開が行われた。仮想モデルでは、再開までの期間や成否は判定しない。',
      en: 'In the real incident, external access was blocked, some web services stopped, a third-party specialist reviewed the systems and the inquiry service resumed. The virtual model does not judge the time to resumption or whether it succeeded.',
    },
    checks: [
      {
        ja: '問い合わせ番号だけで他人の情報を引けないか、リクエストごとに持ち主を照合しているか確認する。',
        en: 'Confirm that a tracking number alone cannot retrieve another person’s data, and that ownership is checked on every request.',
      },
      {
        ja: 'レート制限が分散した試行や 1 回で成立する要求に効くか確認する。',
        en: 'Confirm whether rate limiting works against distributed attempts or single-request attacks.',
      },
      {
        ja: '停止時の代替の問い合わせ手段と業務継続手順を確認する。',
        en: 'Confirm alternate inquiry channels and business continuity procedures for outages.',
      },
    ],
    unmodeled: [
      {
        ja: '問い合わせデータの保持と公開範囲',
        en: 'Retention and exposure of inquiry data',
      },
      {
        ja: '停止時の業務継続手順',
        en: 'Business continuity during outages',
      },
      {
        ja: '検知と遮断の運用',
        en: 'Detection and blocking operations',
      },
    ],
  },
  {
    incidentId: 'digital-agency-gss-files-2026-11',
    theme: {
      ja: 'ファイル共有の公開範囲と外部共有権限の見直し',
      en: 'Reviewing file-sharing exposure and external sharing permissions',
    },
    model: {
      ja: '実事故の「ファイル共有サービスへの正規の共有相手先以外からのアクセスの可能性」を、教材用にファイル共有の公開範囲のモデルへ置き換えた。Before はインターネットから到達可能、After は外部から到達できない状態にした。',
      en: 'The published “possible access from outside the authorised sharing partners to the file-sharing service” is recast, for learning, as the exposure of file sharing. Before is reachable from the internet; After is not reachable from outside.',
    },
    fictional: {
      ja: '実事故ではアクセスされたファイルの詳細・範囲・主体が調査中。このモデルの公開範囲の変更は実際の設定を再現せず、外部共有の権限設計を学ぶための仮想モデル。',
      en: 'The details, scope and actor of the accessed files remain under investigation. The exposure change here does not reproduce the actual settings; it is a virtual model for learning external-sharing permissions.',
    },
    before: { ...BASE },
    after: { ...BASE, exposure: 'intranet' },
    changes: [
      {
        ja: '仮想モデルでは、ファイル共有を外部から到達できない範囲に限定することを、公開範囲の変更として After に置き換えた。',
        en: 'In the virtual model, limiting file sharing to a range not reachable from outside is represented as a change in exposure in After.',
      },
    ],
    recovery: {
      ja: '実事故では検知後すぐにサービスと外部の通信を遮断し、外部からのアクセス防止と調査が行われた。仮想モデルでは、遮断や調査の成否は判定しない。',
      en: 'In the real incident, the service and external communication were blocked immediately after detection, followed by prevention of external access and an investigation. The virtual model does not judge whether blocking or investigation succeeded.',
    },
    checks: [
      {
        ja: 'ファイル共有の公開範囲と外部共有の権限を、共有リンクごとに確認する。',
        en: 'Confirm file-sharing exposure and external sharing permissions for each shared link.',
      },
      {
        ja: '共有相手先の範囲と、共有の有効期限・失効手順を確認する。',
        en: 'Confirm the range of sharing partners and the expiry and revocation procedures for shares.',
      },
      {
        ja: '監視と遮断が、対象の共有経路を実際に拾えるか確認する。',
        en: 'Confirm that monitoring and blocking actually cover the relevant sharing path.',
      },
    ],
    unmodeled: [
      {
        ja: '共有リンクの棚卸しと失効',
        en: 'Inventory and expiration of shared links',
      },
      {
        ja: '外部共有の承認手順',
        en: 'Approval procedures for external sharing',
      },
      {
        ja: '検知後の遮断と調査体制',
        en: 'Blocking and investigation structure after detection',
      },
    ],
  },


];
