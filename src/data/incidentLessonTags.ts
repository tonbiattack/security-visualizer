import type { Localized } from './cases.ts';

export type IncidentLessonTagId =
  | 'least-privilege'
  | 'data-minimization'
  | 'vendor-management'
  | 'environment-isolation'
  | 'monitoring'
  | 'recovery'
  | 'credential-management'
  | 'access-review'
  | 'authentication'
  | 'incident-response';

export type LessonTagBasis = 'published' | 'learning';

export interface IncidentLessonTag {
  id: IncidentLessonTagId;
  label: Localized;
  summary: Localized;
  /** 関連する教材の slug。 */
  lessons: string[];
  /** 関連する設計レビュー項目の id（src/lib/review.ts）。 */
  reviewItems: string[];
  /** 関連するクイズ問題の id（src/data/quiz.ts / quizNew.ts）。 */
  quizIds: string[];
  /** 関連する OWASP Top 10:2025 のカテゴリ id。 */
  owasp: string[];
  /** 関連する CWE 番号。 */
  cwes: string[];
}

export interface IncidentLessonTagLink {
  tagId: IncidentLessonTagId;
  /** published: 公表された原因・対策に基づく。learning: 一般的な学習上の教訓。 */
  basis: LessonTagBasis;
  reason: Localized;
}

export const LESSON_TAG_BASIS_LABELS: Record<LessonTagBasis, Localized> = {
  published: { ja: '公表された原因・対策', en: 'Published cause or response' },
  learning: { ja: '学習上の教訓', en: 'Learning takeaway' },
};

export const INCIDENT_LESSON_TAGS: IncidentLessonTag[] = [
  {
    id: 'least-privilege',
    label: { ja: '最小権限', en: 'Least privilege' },
    summary: {
      ja: '権限・鍵・トークンを、その処理に必要な範囲だけに絞る。侵害されても単独で大きな操作やデータ取得に使えないようにする。',
      en: 'Limit permissions, keys and tokens to what the task needs, so a single compromise cannot perform broad actions or read unrelated data.',
    },
    lessons: ['session-idor', 'cloud-iam', 'zero-trust', 'mcp-tool-security'],
    reviewItems: ['authz-admin', 'db-privilege'],
    quizIds: ['q2', 'q13', 'q16', 'q19'],
    owasp: ['A01'],
    cwes: ['CWE-639'],
  },
  {
    id: 'data-minimization',
    label: { ja: 'データ最小化', en: 'Data minimisation' },
    summary: {
      ja: '集める・保存する・外部に渡すデータを必要な範囲に絞る。テスト環境や委託先、生成AIへの入力に本番データを置かない。',
      en: 'Collect, store and share only the data you need. Do not put production data in test environments, vendor systems or generative AI prompts.',
    },
    lessons: ['cloud-iam', 'rag-security', 'ai-data-handling', 'logging-monitoring'],
    reviewItems: ['data-personal', 'external-calls'],
    quizIds: ['q15', 'q16'],
    owasp: [],
    cwes: [],
  },
  {
    id: 'vendor-management',
    label: { ja: '委託先管理', en: 'Vendor management' },
    summary: {
      ja: '委託先・再委託先の権限、契約終了後のデータ削除、侵害時の連絡と影響範囲の確認を事前に決める。',
      en: 'Agree in advance on vendor and subprocessor access, data deletion after contract end, and how incidents and impact are reported.',
    },
    lessons: ['dependency-risk', 'software-supply-chain', 'mcp-tool-security', 'ai-data-handling'],
    reviewItems: ['external-calls'],
    quizIds: ['q13', 'q18'],
    owasp: ['A03'],
    cwes: ['CWE-1104', 'CWE-1395'],
  },
  {
    id: 'environment-isolation',
    label: { ja: '環境分離', en: 'Environment isolation' },
    summary: {
      ja: 'テスト環境・開発環境・本番環境を分け、テスト環境に本番同等のデータや権限を持ち込まない。',
      en: 'Separate test, development and production environments, and avoid carrying production-equivalent data or permissions into test systems.',
    },
    lessons: ['defense-in-depth', 'reverse-proxy-tls', 'container-kubernetes-security', 'zero-trust'],
    reviewItems: ['exposure-intranet', 'network-flat'],
    quizIds: ['q17', 'q19'],
    owasp: ['A02'],
    cwes: [],
  },
  {
    id: 'monitoring',
    label: { ja: '監視', en: 'Monitoring' },
    summary: {
      ja: '異常を検知できるログとアラートを用意し、検知から確認・公表までの時間を測る。',
      en: 'Keep logs and alerts that can detect anomalies, and measure the time from detection to confirmation and disclosure.',
    },
    lessons: ['logging-monitoring', 'error-information-leak'],
    reviewItems: [],
    quizIds: ['q25'],
    owasp: ['A09'],
    cwes: [],
  },
  {
    id: 'recovery',
    label: { ja: '復旧', en: 'Recovery' },
    summary: {
      ja: 'バックアップと復旧手順を、復元できることまで確認する。身代金要求時も復旧できる状態を保つ。',
      en: 'Verify that backups and recovery procedures actually restore the service, including after a ransomware demand.',
    },
    lessons: ['ransomware-backup', 'logging-monitoring'],
    reviewItems: [],
    quizIds: ['q27'],
    owasp: [],
    cwes: [],
  },
  {
    id: 'credential-management',
    label: { ja: '認証情報管理', en: 'Credential management' },
    summary: {
      ja: 'パスワード・トークン・鍵を最小限にし、漏えい時に失効・再発行できるようにする。生成AIやチャットに認証情報を貼らない。',
      en: 'Keep passwords, tokens and keys to a minimum and make them revocable and rotatable. Do not paste credentials into generative AI or chat.',
    },
    lessons: ['mfa-passkeys', 'jwt', 'session-idor', 'cloud-iam'],
    reviewItems: ['auth-none', 'authz-admin'],
    quizIds: ['q12', 'q20', 'q2'],
    owasp: ['A07'],
    cwes: ['CWE-287'],
  },
  {
    id: 'access-review',
    label: { ja: '権限・アクセス見直し', en: 'Access review' },
    summary: {
      ja: '誰がどのデータ・管理画面・クラウドファイルに読めるかを定期的に見直し、不要な権限を外す。',
      en: 'Regularly review who can read which data, admin screens and cloud files, and remove permissions that are no longer needed.',
    },
    lessons: ['session-idor', 'cloud-iam', 'zero-trust'],
    reviewItems: ['authz-admin', 'exposure-intranet'],
    quizIds: ['q2', 'q16'],
    owasp: ['A01'],
    cwes: ['CWE-639'],
  },
  {
    id: 'authentication',
    label: { ja: '認証強化', en: 'Authentication' },
    summary: {
      ja: 'パスキー・多要素認証・招待コードの強化など、認証情報の奪取だけでは侵入できない仕組みを増やす。',
      en: 'Add passkeys, multi-factor authentication and stronger recovery codes so stolen credentials alone are not enough to get in.',
    },
    lessons: ['mfa-passkeys', 'jwt', 'session-idor'],
    reviewItems: ['auth-none'],
    quizIds: ['q20', 'q12'],
    owasp: ['A07'],
    cwes: ['CWE-287'],
  },
  {
    id: 'incident-response',
    label: { ja: '検知・対応・公表', en: 'Detection, response and disclosure' },
    summary: {
      ja: '検知、遮断、影響範囲の確認、当局への報告、対象者への連絡、第三者検証、再発防止を分けて記録する。',
      en: 'Record detection, containment, impact assessment, regulator reporting, user notification, independent review and prevention separately.',
    },
    lessons: ['logging-monitoring', 'ransomware-backup', 'phishing-human'],
    reviewItems: [],
    quizIds: ['q25', 'q27'],
    owasp: [],
    cwes: [],
  },
];

export const INCIDENT_LESSON_TAG_LINKS: Record<string, IncidentLessonTagLink[]> = {
  'suntory-cloud-files': [
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'クラウド上のファイルは「誰が持っているか」ではなく「誰が読めるか」で点検する。侵入経路は公表されていないため、IDOR 等の原因を断定しない。',
        en: 'Review cloud files by who can read them, not by who owns them. The intrusion path is not published, so this does not establish IDOR or another cause.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '2026-10-28 に異常を検知し、10-29 に個人情報の含有を確認、11-02 に報告したと公表されている。',
        en: 'The company states it detected the anomaly on 28 October 2026, confirmed personal data on 29 October and reported on 2 November.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセスの遮断、被害拡大の防止、個人情報保護委員会への報告、対象者への個別連絡、再発防止の強化が公表されている。',
        en: 'The disclosure lists blocking access, containment, reporting to the regulator, notifying affected people and strengthening prevention.',
      },
    },
    {
      tagId: 'recovery',
      basis: 'learning',
      reason: {
        ja: '遮断・再発防止は公表されているが、バックアップからの復旧手順や復旧時間は公表されていない。復旧手順を事前に確認する学習テーマ。',
        en: 'Containment and prevention are published, but backup restoration steps and recovery time are not. This is a learning theme for checking recovery procedures in advance.',
      },
    },
  ],
  'rakuten-sec-test-env': [
    {
      tagId: 'environment-isolation',
      basis: 'learning',
      reason: {
        ja: 'テスト環境に本番同等の個人情報を置く場合は、権限・分離・監視を本番同等にすることが学習上の教訓。',
        en: 'When a test environment holds production-equivalent personal data, permissions, isolation and monitoring should match production.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'learning',
      reason: {
        ja: 'テスト環境に本番同等の個人情報を置かないことが学習上の教訓。',
        en: 'Avoid placing production-equivalent personal data in test environments.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '検知の遅れが記録されている。監視を本番同等にすることが学習上の教訓。',
        en: 'The disclosure records a delay in detection; matching production monitoring is the learning takeaway.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセスの遮断、影響範囲の確認、個人情報保護委員会への報告、対象者への連絡、再発防止が公表されている。',
        en: 'The disclosure lists blocking access, assessing the impact, reporting to the regulator, notifying affected people and preventing recurrence.',
      },
    },
    {
      tagId: 'authentication',
      basis: 'published',
      reason: {
        ja: 'パスキー認証の導入を推奨すると公表されている。',
        en: 'The company states it recommends introducing passkey authentication.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'テスト環境の権限を本番同等に見直すことが学習上の教訓。',
        en: 'Review test-environment permissions to the same standard as production.',
      },
    },
  ],
  'plaid-karte': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先の内部処理の脆弱性を悪用され、管理画面へのアクセスに認証情報が使われた。契約終了後の削除がされていなかったと公表されている。',
        en: 'A vulnerability in the vendor’s internal processing was abused and credentials were used to access an admin screen. The disclosure states data was not deleted after the contract ended.',
      },
    },
    {
      tagId: 'least-privilege',
      basis: 'learning',
      reason: {
        ja: '連携鍵を最小権限・短命にすることが学習上の教訓。',
        en: 'Limit integration keys to the minimum scope and a short lifetime.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: '認証情報の失効・再発行、アクセス元の遮断が公表されている。',
        en: 'The disclosure lists revoking and reissuing credentials and blocking the source of access.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'published',
      reason: {
        ja: '契約終了後に削除すべきデータが残っていたと公表されている。',
        en: 'The disclosure states that data which should have been deleted after the contract ended remained.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '全サービス停止、第三者検証、再発防止が公表されている。',
        en: 'The disclosure lists suspending all services, an independent review and prevention measures.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '管理画面へのアクセス権限を見直すことが学習上の教訓。',
        en: 'Review who can access admin screens.',
      },
    },
  ],
  'nikkei-karte': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先 KARTE の侵害によりデータが漏えいしたと公表されている。',
        en: 'The disclosure states that data leaked through a compromise of the vendor KARTE.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'learning',
      reason: {
        ja: '委託前に「自社の何が漏れるか」を列挙する。変換済みメール・電話も属性と組み合わせると再識別リスクがある。',
        en: 'Before outsourcing, list what data of yours could leak. Masked email addresses and phone numbers can still be re-identified when combined with attributes.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '共同で公表・報告・対象者への連絡、委託先管理の強化が公表されている。',
        en: 'The disclosure lists joint disclosure and reporting, notifying affected people and strengthening vendor management.',
      },
    },
  ],
  'smarthr-notion-ai': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '再委託先 Fireworks AI の侵害により Notion AI のチャット履歴が漏えいしたと公表されている。',
        en: 'The disclosure states that Notion AI chat history leaked through a compromise of the subprocessor Fireworks AI.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'learning',
      reason: {
        ja: '生成AIに貼った内容は再委託先に渡る。入力範囲を決め、認証情報は貼らない。',
        en: 'Content pasted into generative AI reaches subprocessors. Decide what may be entered and never paste credentials.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'learning',
      reason: {
        ja: '認証情報は貼らない。',
        en: 'Do not paste credentials.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'Notion が再委託先を切り離し、データ削除、対象者への連絡を行ったと公表されている。',
        en: 'The disclosure states that Notion disconnected the subprocessor, deleted data and notified affected people.',
      },
    },
  ],
  '1password-github': [
    {
      tagId: 'least-privilege',
      basis: 'learning',
      reason: {
        ja: 'CI/CD 権限が顧客データへの到達経路になる。漏えい鍵・トークンが単独で悪用できない設計か確認する。',
        en: 'CI/CD permissions can become a path to customer data. Check whether a leaked key or token can be abused on its own.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: '侵害されたアカウントの無効化、トークン失効、認証情報のローテーションが公表されている。',
        en: 'The disclosure lists disabling compromised accounts, revoking tokens and rotating credentials.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'published',
      reason: {
        ja: 'GitHub・CI/CD・端末の管理を強化したと公表されている。',
        en: 'The disclosure states that management of GitHub, CI/CD and devices was strengthened.',
      },
    },
    {
      tagId: 'environment-isolation',
      basis: 'learning',
      reason: {
        ja: '配布経路と CI/CD 権限を分離することが学習上の教訓。',
        en: 'Separate distribution paths from CI/CD permissions.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '独立した第三者による検証が公表されている。',
        en: 'The disclosure states that an independent third party reviewed the incident.',
      },
    },
    {
      tagId: 'authentication',
      basis: 'published',
      reason: {
        ja: '招待・復旧コードを6桁から10桁に拡張したと公表されている。',
        en: 'The disclosure states that invitation and recovery codes were extended from six to ten digits.',
      },
    },
  ],
  'arara-2026-11': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先アララのメール配信サービスの侵害により、顧客企業をかたる不審メールが送信されたと公表されている。',
        en: 'The disclosure states that a compromise of vendor ARARA email delivery service led to suspicious emails impersonating customer companies.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: '認証情報の全面的な変更が公表されている。',
        en: 'The disclosure lists a full credential change.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセス環境の遮断、サービス全面停止、外部専門家による調査が公表されている。',
        en: 'The disclosure lists blocking the abused environments, fully stopping the service and an external expert investigation.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '不正利用の開始から停止までの検知・対応を追う学習テーマ。',
        en: 'A learning theme tracing detection and response from the start of misuse to the stop.',
      },
    },
  ],
  'matsui-sec-arara': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先アララの侵害によりメールアドレスが漏えいした可能性を確認したと公表されている。',
        en: 'The disclosure states that a vendor ARARA compromise may have leaked email addresses.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'learning',
      reason: {
        ja: '委託先に渡すデータの範囲を最小化する学習テーマ。',
        en: 'A learning theme for minimising the data shared with vendors.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'アララメッセージの利用停止、対象者への連絡、当局への報告が公表されている。',
        en: 'The disclosure lists stopping use of ARARA Message, contacting affected people and reporting to authorities.',
      },
    },
  ],
  'sega-arara': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先アララの侵害によりメールアドレスが漏えいしたと公表されている。',
        en: 'The disclosure states that email addresses leaked through a vendor ARARA compromise.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '配信システムの利用見合わせ、対象者への個別連絡、当局への報告予定が公表されている。',
        en: 'The disclosure lists suspending the delivery system, contacting affected people individually and a planned regulatory report.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '委託先の一次報告と続報が食い違った。続報を確認する学習テーマ。',
        en: 'The vendor\'s first report and follow-up differed. A learning theme for confirming follow-ups.',
      },
    },
  ],
  'smbc-cf-2026-11': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '保証業務システムへの不正アクセスで、提携金融機関の顧客情報を含む可能性が公表されている。',
        en: 'The disclosure states that unauthorised access to the guarantee system may include customer information of partner financial institutions.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'アクセス遮断、保証システムの一時停止、専門家・関係機関と連携した調査が公表されている。',
        en: 'The disclosure lists blocking access, temporarily stopping the guarantee system and investigating with experts and relevant bodies.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '複数金融機関の顧客データを集約するシステムの権限を見直す学習テーマ。',
        en: 'A learning theme for reviewing permissions in a system that aggregates customer data from multiple financial institutions.',
      },
    },
  ],
  'fukuoka-bank-smbc-cf': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '提携先 SMBCコンシューマーファイナンスの保証システム侵害により、福岡銀行の顧客情報が漏えいした可能性が公表されている。',
        en: 'The disclosure states that a compromise of partner SMBC Consumer Finance guarantee system may have leaked Fukuoka Bank customer information.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '対象者への連絡、専用窓口の設置、当局への報告が公表されている。',
        en: 'The disclosure lists contacting affected people, setting up a dedicated contact point and reporting to authorities.',
      },
    },
  ],
  'ymirlink-2026-10': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: 'メール配信サービスのプログラム脆弱性を突いた不正アクセスが公表されている。',
        en: 'The disclosure states unauthorised access exploiting a program vulnerability in the email delivery service.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: 'サポート・品質管理担当者の認証情報取得と、担当者情報の削除が公表されている。',
        en: 'The disclosure lists acquisition of support and quality-control staff credentials and deletion of staff information.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'サーバのネットワーク切り離し、脆弱性修正、外部専門機関によるフォレンジック調査が公表されている。',
        en: 'The disclosure lists isolating servers from the network, fixing the vulnerability and an external forensic investigation.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '侵害の検知から遮断・調査までの流れを追う学習テーマ。',
        en: 'A learning theme tracing the flow from detection to containment and investigation.',
      },
    },
  ],
  'peach-ymirlink': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先ユミルリンクの侵害により配信先情報が漏えいした可能性が公表されている。',
        en: 'The disclosure states that recipient data may have leaked through a vendor YmirLink compromise.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'サービス停止、対象者への連絡、当局への報告が公表されている。',
        en: 'The disclosure lists stopping the service, contacting affected people and reporting to authorities.',
      },
    },
  ],
  'bandai-logipal-2026-10': [
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '配送情報サーバーに不正アクセスの疑いのある痕跡を確認したと公表されている。',
        en: 'The disclosure states that traces of suspected unauthorised access were found on the delivery information server.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '出荷システムの一時停止、痕跡サーバーの停止、ネットワーク経路の遮断、当局への報告が公表されている。',
        en: 'The disclosure lists suspending the shipping system, stopping the server with traces, blocking network paths and reporting to authorities.',
      },
    },
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: '物流委託先のシステム侵害に備えた業務継続と顧客通知を学ぶ学習テーマ。',
        en: 'A learning theme for business continuity and customer notification during a logistics vendor compromise.',
      },
    },
  ],
  'digital-agency-gss-files-2026-11': [
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'ファイル共有の公開範囲と外部共有の権限を見直す学習テーマ。',
        en: 'A learning theme for reviewing file-sharing visibility and external sharing permissions.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '正規の共有相手先以外からのファイルアクセスの可能性を検知したと公表されている。',
        en: 'The disclosure states that possible file access from outside authorised sharing partners was detected.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '検知後すぐにサービスと外部の通信を遮断したと公表されている。',
        en: 'The disclosure states that the service\'s external communication was blocked immediately after detection.',
      },
    },
  ],
  'digital-agency-gss-vpn-2026-06': [
    {
      tagId: 'authentication',
      basis: 'learning',
      reason: {
        ja: '保守運用担当者のアカウントが侵入に使われた。多要素認証・パスキーの重要性を学ぶ学習テーマ。',
        en: 'A maintenance account was used for the intrusion. A learning theme for multi-factor authentication and passkeys.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: '保守運用担当者のアカウント停止が公表されている。',
        en: 'The disclosure lists suspending the maintenance account.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '保守運用担当者のアカウントを利用した不審なアクセスを検知したと公表されている。',
        en: 'The disclosure states that suspicious access using a maintenance account was detected.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '侵害機器と外部との通信遮断、脆弱性管理方法の見直しが公表されている。',
        en: 'The disclosure lists blocking external communication from the compromised device and reviewing vulnerability management.',
      },
    },
  ],
  'sagawa-tracking-2026-09': [
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '不正アクセスを確認し、一部アクセス制限・調査開始、サービス再開が公表されている。',
        en: 'The disclosure lists confirming unauthorised access, restricting access, starting an investigation and resuming the service.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '外部からのアクセス遮断、一部 Web サービスの停止、第三者専門機関による点検が公表されている。',
        en: 'The disclosure lists blocking external access, stopping some web services and a third-party specialist review.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '公開インターフェースの認可とレート制限を見直す学習テーマ。',
        en: 'A learning theme for reviewing authorisation and rate limits on public interfaces.',
      },
    },
  ],
  'sagawa-baggage-2026-10': [
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '全システムの確認の過程で不正アクセスが判明したと公表されている。',
        en: 'The disclosure states that unauthorised access was discovered during a review of all systems.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'Web 事前予約の停止、対象者へのメール連絡、当局への報告、第三者専門機関と連携した調査が公表されている。',
        en: 'The disclosure lists suspending web reservations, emailing affected people, reporting to authorities and investigating with an external specialist.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '予約・決済情報を扱うサービスの認可と監視を見直す学習テーマ。',
        en: 'A learning theme for reviewing authorisation and monitoring in a service handling reservation and payment data.',
      },
    },
  ],
  'doordash-2026-11': [
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: 'AI ツールを使った自動化された不正アクセスの検知を学ぶ学習テーマ。',
        en: 'A learning theme for detecting automated unauthorised access using AI tools.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセスの遮断、調査、影響システムへのパッチ、法執行機関への連絡が公表されている。',
        en: 'The disclosure lists shutting down access, investigating, patching affected systems and contacting law enforcement.',
      },
    },
    {
      tagId: 'authentication',
      basis: 'learning',
      reason: {
        ja: 'AI ツールによる自動化攻撃に対する認証・レート制限の強化を学ぶ学習テーマ。',
        en: 'A learning theme for strengthening authentication and rate limits against AI-automated attacks.',
      },
    },
  ],
  'turnitin-2026-11': [
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '2026 年 10 月 1 日から 11 月 23 日までの不正アクセスを検知・調査したと公表されている。',
        en: 'The disclosure states that unauthorised access from 1 October to 23 November 2026 was detected and investigated.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'インシデント対応計画の実施、外部専門家による調査、法執行機関・規制当局への通知が公表されている。',
        en: 'The disclosure lists activating the incident response plan, investigating with external specialists and notifying law enforcement and regulators.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'アプリケーション機能の脆弱性が悪用された。認可・入力検証の見直しを学ぶ学習テーマ。',
        en: 'Vulnerabilities in application functionalities were exploited. A learning theme for reviewing authorisation and input validation.',
      },
    },
  ],
  'mixpanel-2026-11': [
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: '全ユーザーの強制ログアウト、内部認証情報の更新、API 認証方式の変更が公表されている。',
        en: 'The disclosure lists forced logout of all users, rotation of internal credentials and changes to API authentication.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'パッチ適用、不正アクセス遮断、OAuth 接続のアクセス権失効、キャッシュ消去が公表されている。',
        en: 'The disclosure lists patching, blocking unauthorised access, revoking OAuth connection access and clearing caches.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '11 月 30 日に検知し、12 月 1 日に原因へ対処したと公表されている。',
        en: 'The disclosure states that the incident was detected on 30 November and the cause addressed on 1 December.',
      },
    },
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: 'サードパーティ OSS の脆弱性管理を学ぶ学習テーマ。',
        en: 'A learning theme for managing vulnerabilities in third-party open-source software.',
      },
    },
  ],
  'tokai-univ-2025-11': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: '委託先のネットワーク認証情報が不正入手され、サーバへのランサムウェア攻撃が行われたと公表されている。',
        en: 'The disclosure states that vendor network credentials were obtained and a ransomware attack was launched on servers.',
      },
    },
    {
      tagId: 'recovery',
      basis: 'published',
      reason: {
        ja: '委託先サーバへのランサムウェア攻撃が公表されている。バックアップと復旧の重要性を学ぶ。',
        en: 'A ransomware attack on vendor servers is disclosed. It illustrates the importance of backups and recovery.',
      },
    },
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: '委託先のネットワーク認証情報の不正入手が公表されている。',
        en: 'The disclosure states that vendor network credentials were obtained.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '委託先・専門機関と連携した被害状況の確認、被害拡大防止、調査報告書の提出が公表されている。',
        en: 'The disclosure lists confirming the damage with the vendor and specialists, preventing spread and submitting an investigation report.',
      },
    },
  ],
  'anabuki-housing-2026-02': [
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセスの遮断、調査、再発防止が公表されている。',
        en: 'The disclosure lists blocking unauthorised access, investigating and preventive measures.',
      },
    },
    {
      tagId: 'recovery',
      basis: 'learning',
      reason: {
        ja: '会員情報を扱うサービスへの不正アクセスで、復旧とバックアップの重要性を学ぶ学習テーマ。',
        en: 'A learning theme for recovery and backups after a compromise of a service handling member information.',
      },
    },
    {
      tagId: 'authentication',
      basis: 'learning',
      reason: {
        ja: '管理アカウントの認証情報が侵害された可能性があり、多要素認証の重要性を学ぶ学習テーマ。',
        en: 'Administrative credentials may have been compromised. A learning theme for multi-factor authentication.',
      },
    },
  ],
  'toyota-2023-05': [
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'クラウド環境の公開範囲と権限を見直す学習テーマ。',
        en: 'A learning theme for reviewing cloud visibility and permissions.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '2023 年 5 月 12 日に発見し、公開を停止したと公表されている。',
        en: 'The disclosure states that the exposure was discovered and stopped on 12 May 2023.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '2023 年 5 月 31 日に公表したと公表されている。',
        en: 'The disclosure states that the incident was disclosed on 31 May 2023.',
      },
    },
  ],
  'yojiya-2026-11': [
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: 'API 認証キーの無効化と新キー発行、認証キーが不正取得された場合も特定環境下以外ではアクセスを遮断する仕組みの導入が公表されている。',
        en: 'The disclosure lists revoking the API authentication key, issuing a new one and deploying a mechanism that blocks access outside a specific environment even if a key is misused.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'API の認可と認証キーの利用元制限を見直す学習テーマ。',
        en: 'A learning theme for reviewing API authorisation and caller restrictions on authentication keys.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセス元 IP の完全遮断、外部セキュリティ調査機関と連携、当局への報告、対象者へのメール連絡が公表されている。',
        en: 'The disclosure lists blocking the source IPs completely, engaging an external security investigation firm, reporting to authorities and emailing affected people.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: 'API への不正アクセスの検知と、対策後の再発確認を学ぶ学習テーマ。',
        en: 'A learning theme for detecting unauthorised API access and confirming no recurrence after remediation.',
      },
    },
  ],
  'target-2013': [
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: '後年の米上院報告では第三者ベンダーの認証情報を経由したアクセスと分析されている。委託先の権限管理を学ぶ学習テーマ。',
        en: 'A later US Senate report analyses the access as coming through a third-party vendor. A learning theme for managing vendor access.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '不正アクセスの検知と調査に時間がかかったことが公表されている。監視とログの有効性を点検する。',
        en: 'The disclosure indicates that detecting the intrusion took time. Review the effectiveness of monitoring and logging.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '第三者フォレンジック調査、対象者への連絡、無料クレジットモニタリングの提供が公表されている。',
        en: 'The disclosure lists a third-party forensic investigation, contacting affected people and free credit monitoring.',
      },
    },
  ],
  'marriott-2018': [
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '2018 年 9 月 8 日に内部セキュリティツールがアクセス試行を検知し、11 月 19 日に不正アクセスを確認したと公表されている。',
        en: 'Marriott disclosed that an internal security tool alerted to an access attempt on 8 September 2018 and that unauthorised access was confirmed on 19 November.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '買収した Starwood の予約データベースへのアクセス権限を確認する学習テーマ。',
        en: 'A learning theme for reviewing access to the acquired Starwood reservation database.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'learning',
      reason: {
        ja: '予約データに保持する個人情報の範囲を点検する学習テーマ。',
        en: 'A learning theme for reviewing how much personal data reservation systems retain.',
      },
    },
  ],
  'equifax-2017': [
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'パッチ適用、フォレンジック調査、対象者への通知、和解と情報セキュリティプログラムの改善が公表されている。',
        en: 'The disclosure and settlement record patching, a forensic investigation, notification and improvements to the information-security programme.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '既知の脆弱性の未適用とネットワーク分離・監視の不備が重なった。点検項目を学ぶ学習テーマ。',
        en: 'An unpatched known vulnerability combined with weak segmentation and monitoring. A learning theme for review checklists.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'published',
      reason: {
        ja: '監視装置の証明書が失効していたためデータ持ち出しを検知できなかったとされる。監視の有効性を点検する。',
        en: 'The monitoring device certificate had expired, so exfiltration went undetected. Check the effectiveness of monitoring.',
      },
    },
  ],
  'capital-one-2019': [
    {
      tagId: 'least-privilege',
      basis: 'learning',
      reason: {
        ja: '設定不備の WAF を経由した SSRF とされる。クラウドのメタデータへのアクセス制限を学ぶ学習テーマ。',
        en: 'Described as an SSRF through a misconfigured WAF. A learning theme for restricting access to cloud metadata.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'published',
      reason: {
        ja: 'WAF の設定修正と対象者への通知が公表されている。設定レビューの重要性を確認する。',
        en: 'The disclosure lists fixing the WAF configuration and notifying affected people. It confirms the importance of configuration review.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '不正アクセスの確認、当局への報告、無料クレジットモニタリングの提供が公表されている。',
        en: 'The disclosure lists confirming the unauthorised access, reporting to authorities and offering free credit monitoring.',
      },
    },
  ],
  'solarwinds-2020': [
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: 'Orion 製品のビルドプロセスへの不正なコード挿入。ソフトウェアサプライチェーンの管理を学ぶ学習テーマ。',
        en: 'Malicious code inserted into the Orion build process. A learning theme for software supply-chain management.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '監視製品自体が侵害された。監視の信頼境界を点検する。',
        en: 'The monitoring product itself was compromised. Review the trust boundary of monitoring.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '侵害されたバージョンの配布停止、修正版の提供、顧客への通知、当局への報告が公表されている。',
        en: 'The disclosure lists stopping distribution of compromised versions, providing fixed versions, notifying customers and reporting to authorities.',
      },
    },
  ],
      'colonial-pipeline-2021': [
    {
      tagId: 'recovery',
      basis: 'published',
      reason: {
        ja: 'ランサムウェア攻撃の認識とパイプラインの停止、FBI への通報が公表されている。',
        en: 'The disclosure and FBI statement record awareness of the ransomware attack, the pipeline shutdown and notification to the FBI.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '侵害の検知と対応を点検する学習テーマ。',
        en: 'A learning theme for reviewing detection and response.',
      },
    },
    {
      tagId: 'least-privilege',
      basis: 'learning',
      reason: {
        ja: 'IT と OT の分離、ネットワーク分離と最小権限を学ぶ学習テーマ。',
        en: 'A learning theme for IT and OT separation, network segmentation and least privilege.',
      },
    },
  ],
  'moveit-2023': [
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: 'MOVEit Transfer の脆弱性が悪用された。外部公開されるファイル転送ソフトウェアの脆弱性管理を学ぶ学習テーマ。',
        en: 'A vulnerability in MOVEit Transfer was exploited. A learning theme for managing vulnerabilities in internet-facing file-transfer software.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '外部公開サービスの監視と侵害検知を学ぶ学習テーマ。',
        en: 'A learning theme for monitoring internet-facing services and detecting compromise.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'パッチの提供、影響調査、顧客への通知、当局への報告が公表されている。',
        en: 'Provided patches, investigated the impact, notified customers and reported to authorities.',
      },
    },
  ],
  'wannacry-2017': [
    {
      tagId: 'recovery',
      basis: 'published',
      reason: {
        ja: '感染端末の隔離、パッチ適用、バックアップからの復旧が報告されている。',
        en: 'The NAO report records isolating infected devices, applying patches and restoring from backups.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '感染の拡大と検知を点検する学習テーマ。',
        en: 'A learning theme for reviewing how the infection spread and was detected.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'learning',
      reason: {
        ja: 'インシデント対応計画の事前準備を学ぶ学習テーマ。',
        en: 'A learning theme for incident-response planning in advance.',
      },
    },
  ],
  'kaseya-2021': [
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: 'Kaseya VSA の脆弱性を悪用した MSP 経由の攻撃。委託先・サプライチェーンの管理を学ぶ学習テーマ。',
        en: 'A supply-chain attack through an MSP exploiting a Kaseya VSA vulnerability. A learning theme for managing MSP and supply-chain risk.',
      },
    },
    {
      tagId: 'recovery',
      basis: 'learning',
      reason: {
        ja: 'ランサムウェアの被害を受けた。バックアップと復旧手順を学ぶ学習テーマ。',
        en: 'A ransomware incident. A learning theme for backups and recovery procedures.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: 'VSA サーバーの停止、パッチの提供、顧客への通知、当局への報告が公表されている。',
        en: 'The disclosure lists shutting down VSA servers, providing patches, notifying customers and reporting to authorities.',
      },
    },
  ],
  'lastpass-2022': [
    {
      tagId: 'credential-management',
      basis: 'published',
      reason: {
        ja: 'パスワードの変更推奨と多要素認証の有効化が公表されている。',
        en: 'The disclosure recommends changing passwords and enabling multifactor authentication.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: 'クラウドストレージへの不正アクセスの検知を学ぶ学習テーマ。',
        en: 'A learning theme for detecting unauthorised access to cloud storage.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: 'クラウドストレージのアクセス制御と開発環境の分離を学ぶ学習テーマ。',
        en: 'A learning theme for reviewing cloud-storage access and separating development environments.',
      },
    },
  ],
  'change-healthcare-2024': [
    {
      tagId: 'recovery',
      basis: 'published',
      reason: {
        ja: 'システムの停止・隔離、復旧作業が公表されている。事業継続と復旧手順を確認する。',
        en: 'The disclosure records taking systems offline, isolating them and working on recovery. Review business continuity and recovery procedures.',
      },
    },
    {
      tagId: 'vendor-management',
      basis: 'learning',
      reason: {
        ja: '医療請求処理という依存サービスの停止が広範囲に影響した。サプライチェーン全体の事業継続を学ぶ学習テーマ。',
        en: 'The outage of a healthcare billing service had a wide impact. A learning theme for business continuity across the supply chain.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '当局への報告と復旧作業が公表されている。',
        en: 'Reported to authorities and worked on recovery.',
      },
    },
  ],
  'nenkin-2015': [
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '基礎年金番号の変更、第三者検証委員会の設置、再発防止策が公表されている。',
        en: 'The disclosure records changing basic pension numbers, setting up a third-party verification committee and preventive measures.',
      },
    },
    {
      tagId: 'monitoring',
      basis: 'learning',
      reason: {
        ja: '不正アクセスの検知と調査から学ぶ学習テーマ。',
        en: 'A learning theme that draws on the detection and investigation of the unauthorised access.',
      },
    },
    {
      tagId: 'data-minimization',
      basis: 'learning',
      reason: {
        ja: '個人情報の分散管理を学ぶ学習テーマ。',
        en: 'A learning theme for distributed management of personal data.',
      },
    },
  ],
  'benesse-2014': [
    {
      tagId: 'vendor-management',
      basis: 'published',
      reason: {
        ja: 'グループ会社の業務委託先元社員による不正アクセス。委託先の権限管理と契約終了後のアクセス削除を学ぶ。',
        en: 'Unauthorised access by a former employee of a subcontractor of a group company. A learning theme for vendor permission management and removing access after contract end.',
      },
    },
    {
      tagId: 'access-review',
      basis: 'learning',
      reason: {
        ja: '委託先の権限と監査を点検する学習テーマ。',
        en: 'A learning theme for reviewing vendor permissions and auditing.',
      },
    },
    {
      tagId: 'incident-response',
      basis: 'published',
      reason: {
        ja: '警視庁への刑事告訴、対象者への通知、経産省への改善報告が公表されている。',
        en: 'The disclosure records a criminal complaint, notifying affected people and an improvement report to the ministry.',
      },
    },
  ],
};

export function tagById(id: IncidentLessonTagId): IncidentLessonTag | undefined {
  return INCIDENT_LESSON_TAGS.find((tag) => tag.id === id);
}

export function tagsForIncident(incidentId: string): IncidentLessonTagLink[] {
  return INCIDENT_LESSON_TAG_LINKS[incidentId] ?? [];
}
