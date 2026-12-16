/**
 * 追加の実在事故レコード（Issue #100）。
 *
 * 既存の `cases.ts` の型・ヘルパーを再利用し、一次資料で確認できた事実だけを
 * 記録する。未確認の事項は `unknown` に残し、推測で補わない。
 */

import type { RealIncident } from './cases.ts';
import { INCIDENT_DIAGRAMS } from './incidentDiagrams.ts';
import { INCIDENT_LESSON_TAG_LINKS } from './incidentLessonTags.ts';

export const EXTRA_INCIDENTS: RealIncident[] = [
  {
    id: 'arara-2026-11',
    diagram: INCIDENT_DIAGRAMS['arara-2026-11'],
    organization: 'アララ株式会社',
    organizationEn: 'ARARA, Inc.',
    role: 'vendor',
    kind: 'supply-chain',
    occurredOn: '2026-10-28',
    detectedOn: '2026-10-28',
    disclosedOn: '2026-10-29',
    lastChecked: '2026-12-16',
    eventGroup: 'arara-2026-11',
    affected: {
      ja: 'メール配信サービス「アララメッセージ」のメールアドレス。第 3 報時点で、本サービス経由の不正アクセス 78,102,937 件、第 1 報で公表した共用環境 2,842,400 件、第 3 報で判明した別のクラウド環境 3,249,492 件（区分間の重複を除く）。メールアドレス数であり人数ではない。契約企業により氏名等の会員情報を含む顧客データも含まれる。',
      en: 'Email addresses in the email delivery service ARARA Message. As of the third report: 78,102,937 through the service, 2,842,400 in the shared environment disclosed in the first report, and 3,249,492 in another cloud environment found in the third report (deduplicated across categories). These are email addresses, not people. Customer data including names and other member information was also included, depending on the contracting company.',
    },
    confirmed: {
      ja: '2026 年 10 月 28 日 3 時 59 分頃から不正利用（不審メールの送信）が始まり、同日 7 時に外部アクセスを停止したこと。10 月 30 日に別環境での不正利用を確認し通信を遮断したこと。10 月 31 日にサービスを全面停止したこと。10 月 28 日から 30 日にかけて、クレジットカード会社を装う不審メールが送信されたこと。',
      en: 'Misuse (sending suspicious emails) began around 03:59 on 28 October 2026 and external access was stopped at 07:00 that day. Another environment was found misused on 30 October and its communication was blocked. The service was fully stopped on 31 October. Suspicious emails impersonating credit card companies were sent from 28 to 30 October.',
    },
    unknown: {
      ja: '侵入経路の詳細、攻撃者の特定、影響範囲の最終確定は調査中。サービス再開時期は未定。',
      en: 'The detailed intrusion path, attacker identity and final scope remain under investigation. The restart date is undecided.',
    },
    cause: {
      ja: '第三者による不正アクセス。プログラム脆弱性等の詳細は第 3 報時点で調査中。',
      en: 'Unauthorised access by a third party. Details such as the program vulnerability were under investigation as of the third report.',
    },
    response: {
      ja: '不正アクセス環境の遮断、サービス全面停止、外部専門家による調査、認証情報の全面的な変更、再開時期の判断。',
      en: 'Blocked the abused environments, fully stopped the service, commissioned an external expert investigation, planned a full credential change and will decide when to restart.',
    },
    takeaway: {
      ja: 'メール配信サービスは送信元として信頼される。委託先の侵害は、顧客企業をかたる不審メールの送信に直結する。委託先の停止・侵害時に、自社のメール配信経路をどう止め、顧客にどう知らせるかを事前に決める。',
      en: 'An email delivery service is trusted as a sender. A vendor compromise can directly lead to suspicious emails impersonating customer companies. Decide in advance how to stop your own email delivery path and how to inform customers if a vendor is compromised or suspended.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['email-security', 'phishing-human', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'メール配信サービスという委託先の侵害が、顧客企業をかたる不審メールの送信に直結した。委託先の信頼境界と侵害時の停止手順を学ぶ材料になる。',
          en: 'A vendor compromise at an email delivery service directly led to suspicious emails impersonating customer companies. It illustrates vendor trust boundaries and stop procedures.',
        },
      },
      'email-security': {
        type: 'learning',
        reason: {
          ja: '送信ドメイン認証だけでは、正規の配信基盤から送られる不審メールを止められない。配信経路の侵害を前提にした対策を学ぶ。',
          en: 'Sender authentication alone cannot stop suspicious mail sent from a legitimate delivery platform. It illustrates defenses that assume the delivery path is compromised.',
        },
      },
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: 'クレジットカード会社を装う不審メールが実際に送信された。送信元が正規の配信サービスでも本文の要求を疑う必要がある。',
          en: 'Suspicious emails impersonating credit card companies were actually sent. Even when the sender is a legitimate delivery service, the request in the body must be questioned.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の侵害を前提に、自社の配信停止・顧客告知・監視を組み合わせる多層防御の例。',
          en: 'An example of layered defense that combines stopping your own delivery, customer notification and monitoring, assuming a vendor compromise.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['arara-2026-11'],
    timeline: [
      { date: '2026-10-28', ja: '3 時 59 分頃から不正利用、7 時に外部アクセスを停止', en: 'Misuse began around 03:59; external access stopped at 07:00' },
      { date: '2026-10-29', ja: '第 1 報を公表', en: 'First report published' },
      { date: '2026-10-30', ja: '別環境での不正利用を確認し通信を遮断', en: 'Another environment found misused; communication blocked' },
      { date: '2026-10-31', ja: 'サービスを全面停止', en: 'Service fully stopped' },
      { date: '2026-11-02', ja: '第 2 報を公表', en: 'Second report published' },
      { date: '2026-11-06', ja: '第 3 報を公表', en: 'Third report published' },
    ],
    sources: [
      {
        publisher: 'アララ株式会社',
        title: 'メール配信サービスにおける不正アクセスに関するお知らせ（第 3 報）',
        date: '2026-11-06',
        url: 'https://tdnet-pdf.kabutan.jp/20261106/140120261106568143.pdf',
        kind: 'primary',
      },
      {
        publisher: 'アララ株式会社',
        title: 'メール配信サービスにおける不正アクセスに関するお知らせ（第 2 報）',
        date: '2026-11-02',
        url: 'https://ismg-cdn.nyc3.cdn.digitaloceanspaces.com/asset_files/external/arara20261102.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'matsui-sec-arara',
    organization: '松井証券株式会社',
    organizationEn: 'Matsui Securities Co., Ltd.',
    role: 'customer',
    kind: 'supply-chain',
    occurredOn: '2026-10-28',
    detectedOn: '2026-10-28',
    disclosedOn: '2026-11-05',
    lastChecked: '2026-12-16',
    eventGroup: 'arara-2026-11',
    affected: {
      ja: 'メールアドレス最大 83 万件（アララメッセージの配信先）。ログイン ID・パスワード・取引暗証番号・取引情報・資産情報・出金先口座はアララに提供していないため漏えいなし。当社システムへの不正アクセスなし。',
      en: 'Up to 830,000 email addresses (ARARA Message recipients). Login IDs, passwords, trading PINs, transaction and asset information and withdrawal accounts were not provided to ARARA, so they were not leaked. No unauthorised access to Matsui Securities systems.',
    },
    confirmed: {
      ja: '2026 年 11 月 5 日にアララから本件の報告を受け、メールアドレスが漏えいした可能性を確認したこと。アララメッセージの利用を停止したこと。',
      en: 'On 5 November 2026, ARARA reported the incident and Matsui confirmed that email addresses may have leaked. Matsui stopped using ARARA Message.',
    },
    unknown: {
      ja: '漏えいしたメールアドレスの最終件数、悪用の有無は調査中。',
      en: 'The final number of leaked email addresses and whether they have been misused remain under investigation.',
    },
    cause: {
      ja: '委託先アララのメール配信サービスへの不正アクセス。',
      en: 'Unauthorised access to the email delivery service of vendor ARARA.',
    },
    response: {
      ja: 'アララメッセージの利用停止、対象者への連絡、当局への報告、再発防止策の要請。',
      en: 'Stopped using ARARA Message, contacted affected people, reported to authorities and requested preventive measures.',
    },
    takeaway: {
      ja: '委託先に渡すデータの範囲を最小化する。メールアドレスだけでも、フィッシングの標的になる。',
      en: 'Minimise the data shared with vendors. Even email addresses alone can become phishing targets.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['email-security', 'phishing-human', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '委託先に渡したメールアドレスが漏えいした。委託先に渡すデータの最小化と、侵害時の利用停止を学ぶ。',
          en: 'Email addresses shared with a vendor leaked. It illustrates data minimisation for vendors and stopping use after a breach.',
        },
      },
      'email-security': {
        type: 'learning',
        reason: {
          ja: '正規の配信サービス経由でメールアドレスが漏えいした。配信経路の侵害を前提にした対策を学ぶ。',
          en: 'Email addresses leaked through a legitimate delivery service. It illustrates defenses that assume the delivery path is compromised.',
        },
      },
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: '漏えいしたメールアドレスはフィッシングの標的になり得る。メールアドレスだけでも標的化に使われる。',
          en: 'Leaked email addresses can become phishing targets. Even email addresses alone can be used for targeting.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の侵害を前提に、自社の利用停止・顧客連絡・当局報告を組み合わせる例。',
          en: 'An example of combining stopping use, customer notification and regulatory reporting, assuming a vendor compromise.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['matsui-sec-arara'],
    timeline: [
      { date: '2026-10-28', ja: 'アララのメール配信サービスで不正利用が始まる', en: 'Misuse began at ARARA email delivery service' },
      { date: '2026-11-05', ja: 'アララから報告を受け、メールアドレスの漏えい可能性を確認', en: 'ARARA reported; possible email address leak confirmed' },
    ],
    sources: [
      {
        publisher: '松井証券株式会社',
        title: 'アララ株式会社のメール配信サービスへの不正アクセスに関するお知らせ',
        date: '2026-11-05',
        url: 'https://www.matsui.co.jp/company/press/pdf/pr261105.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'sega-arara',
    organization: '株式会社セガ',
    organizationEn: 'SEGA Corporation',
    role: 'customer',
    kind: 'supply-chain',
    occurredOn: '2026-10-28',
    detectedOn: '2026-10-28',
    disclosedOn: '2026-11-09',
    lastChecked: '2026-12-16',
    eventGroup: 'arara-2026-11',
    affected: {
      ja: 'メールマガジン配信先のメールアドレス 2,196,044 件（うち配信付随情報 92,273 件）。氏名・生年月日・性別・住所・電話番号・カード情報・ログインパスワードは含まれない。SEGA Account は別配信システムで対象外。',
      en: '2,196,044 email addresses for newsletter recipients (including 92,273 with delivery metadata). Names, dates of birth, gender, addresses, phone numbers, card data and login passwords were not included. SEGA Account uses a separate delivery system and was not affected.',
    },
    confirmed: {
      ja: '2026 年 10 月 29 日にアララへ確認し流出なしの報告を受けたが、11 月 1 日にアララが不正アクセスを公表、11 月 3 日に流出確認のメール、11 月 5 日から 8 日に追加確認・正式報告を受けたこと。',
      en: 'On 29 October 2026 ARARA told SEGA there was no leak, but on 1 November ARARA disclosed unauthorised access, on 3 November SEGA received an email confirming a leak, and from 5 to 8 November received further confirmation and a formal report.',
    },
    unknown: {
      ja: '漏えいしたメールアドレスの悪用状況は不明。',
      en: 'Whether the leaked email addresses have been misused is unknown.',
    },
    cause: {
      ja: '委託先アララのメール配信サービスへの不正アクセス。',
      en: 'Unauthorised access to the email delivery service of vendor ARARA.',
    },
    response: {
      ja: 'アララのメール配信システムの使用を再開まで見合わせ、対象者へ個別連絡、個人情報保護委員会へアララと連名で報告予定。',
      en: 'Suspended use of ARARA email delivery until restart, contacted affected people individually and planned a joint report with ARARA to the Personal Information Protection Commission.',
    },
    takeaway: {
      ja: '委託先の一次報告を鵜呑みにせず、続報で確認する。配信先メールアドレスだけでも、フィッシングの標的になる。',
      en: 'Do not take a vendor\'s first report at face value; confirm with follow-up reports. Even delivery email addresses alone can become phishing targets.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['email-security', 'phishing-human', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '委託先の一次報告と続報が食い違った。委託先の報告を検証し、続報を待つ姿勢を学ぶ。',
          en: 'The vendor\'s first report and follow-up differed. It illustrates verifying vendor reports and waiting for follow-ups.',
        },
      },
      'email-security': {
        type: 'learning',
        reason: {
          ja: '正規の配信サービス経由でメールアドレスが漏えいした。配信経路の侵害を前提にした対策を学ぶ。',
          en: 'Email addresses leaked through a legitimate delivery service. It illustrates defenses that assume the delivery path is compromised.',
        },
      },
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: '漏えいしたメールアドレスはフィッシングの標的になり得る。',
          en: 'Leaked email addresses can become phishing targets.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の侵害を前提に、自社の利用停止・顧客連絡・当局報告を組み合わせる例。',
          en: 'An example of combining stopping use, customer notification and regulatory reporting, assuming a vendor compromise.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['sega-arara'],
    timeline: [
      { date: '2026-10-28', ja: 'アララのメール配信サービスで不正利用が始まる', en: 'Misuse began at ARARA email delivery service' },
      { date: '2026-10-29', ja: 'アララへ確認、流出なしの報告を受ける', en: 'SEGA asked ARARA; told there was no leak' },
      { date: '2026-11-01', ja: 'アララが不正アクセスを公表', en: 'ARARA disclosed unauthorised access' },
      { date: '2026-11-03', ja: '流出確認のメールを受信', en: 'Received email confirming a leak' },
      { date: '2026-11-09', ja: '第 1 報を公表', en: 'First report published' },
    ],
    sources: [
      {
        publisher: '株式会社セガ',
        title: 'メール配信サービスにおける不正アクセスに関するお知らせ',
        date: '2026-11-09',
        url: 'https://www.sega.co.jp/release/261109_1.html',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'smbc-cf-2026-11',
    organization: 'SMBCコンシューマーファイナンス株式会社',
    organizationEn: 'SMBC Consumer Finance Co., Ltd.',
    role: 'vendor',
    kind: 'supply-chain',
    occurredOn: '2026-11-02',
    detectedOn: '2026-11-02',
    disclosedOn: '2026-11-05',
    lastChecked: '2026-12-16',
    eventGroup: 'smbc-cf-2026-11',
    affected: {
      ja: '保証業務システムの顧客個人情報。件数・範囲は調査中。保証提携先の金融機関（福岡銀行など）の顧客情報を含む。',
      en: 'Customer personal information in the guarantee business system. The number and scope are under investigation. It includes customer information of partner financial institutions such as Fukuoka Bank.',
    },
    confirmed: {
      ja: '2026 年 11 月 2 日に不正アクセスを検知し、同日中に保証業務システムへのアクセスを遮断したこと。外部へ送信されたデータに顧客個人情報が含まれていたことを確認したこと。',
      en: 'Unauthorised access was detected on 2 November 2026 and access to the guarantee business system was blocked the same day. Data sent externally was confirmed to contain customer personal information.',
    },
    unknown: {
      ja: '漏えい件数・範囲、侵入経路、原因は調査中。',
      en: 'The number and scope of the leak, the intrusion path and the cause remain under investigation.',
    },
    cause: {
      ja: '第三者による保証業務システムへの不正アクセス。',
      en: 'Unauthorised access by a third party to the guarantee business system.',
    },
    response: {
      ja: 'アクセス遮断、保証システムの一時停止、専門家・関係機関と連携した調査、対象者への個別案内、再発防止。',
      en: 'Blocked access, temporarily stopped the guarantee system, investigated with experts and relevant bodies, notified affected people individually and planned preventive measures.',
    },
    takeaway: {
      ja: '保証業務のように複数金融機関の顧客データを集約するシステムは、侵害時の影響が広い。委託先・提携先と連携した通知手順を事前に決める。',
      en: 'A system that aggregates customer data from multiple financial institutions, like a guarantee business, has wide impact when compromised. Decide notification procedures with partners in advance.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['defense-in-depth', 'session-idor'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '保証業務システムの侵害が、複数の提携金融機関の顧客に波及した。委託先・提携先の侵害時の影響範囲を学ぶ。',
          en: 'A compromise of the guarantee system affected customers of multiple partner financial institutions. It illustrates the scope of a partner compromise.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '提携先と連携した通知・調査・再発防止を組み合わせる例。',
          en: 'An example of combining notification, investigation and prevention with partners.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '顧客データを集約するシステムでは、認可の不備が広範囲の情報取得につながる。認可設計の重要性を学ぶ。',
          en: 'In a system that aggregates customer data, an authorisation flaw can lead to wide data access. It illustrates the importance of authorisation design.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['smbc-cf-2026-11'],
    timeline: [
      { date: '2026-11-02', ja: '不正アクセスを検知し、同日中にアクセスを遮断', en: 'Unauthorised access detected and blocked the same day' },
      { date: '2026-11-05', ja: '第 1 報を公表', en: 'First report published' },
    ],
    sources: [
      {
        publisher: 'SMBCコンシューマーファイナンス株式会社',
        title: '保証業務システムへの不正アクセスに関するお知らせ',
        date: '2026-11-05',
        url: 'https://smbc-cf.com/news/data/2026/11/news_20261105.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'fukuoka-bank-smbc-cf',
    organization: '株式会社福岡銀行',
    organizationEn: 'The Fukuoka Bank, Ltd.',
    role: 'customer',
    kind: 'supply-chain',
    occurredOn: '2026-11-02',
    detectedOn: '2026-11-02',
    disclosedOn: '2026-11-18',
    lastChecked: '2026-12-16',
    eventGroup: 'smbc-cf-2026-11',
    affected: {
      ja: '福岡銀行の保証提携先である SMBCコンシューマーファイナンスの保証システム不正アクセスにより、福岡銀行の顧客 8,132 名の個人情報が漏えいした可能性。申込期間 2005 年 1 月〜2021 年 3 月。',
      en: 'Personal information of 8,132 Fukuoka Bank customers may have leaked through unauthorised access to the guarantee system of partner SMBC Consumer Finance. Application period: January 2005 to March 2021.',
    },
    confirmed: {
      ja: '2026 年 11 月 18 日の第 2 報で、保証システムから外部へ送信されたデータに福岡銀行の顧客情報が含まれていたことを確認したこと。',
      en: 'In the second report on 18 November 2026, Fukuoka Bank confirmed that data sent externally from the guarantee system contained its customer information.',
    },
    unknown: {
      ja: '漏えいした情報の詳細な範囲、悪用の有無は調査中。',
      en: 'The detailed scope of the leaked information and whether it has been misused remain under investigation.',
    },
    cause: {
      ja: '委託先 SMBCコンシューマーファイナンスの保証システムへの不正アクセス。',
      en: 'Unauthorised access to the guarantee system of partner SMBC Consumer Finance.',
    },
    response: {
      ja: '対象者への連絡、専用窓口の設置、当局への報告。',
      en: 'Contacted affected people, set up a dedicated contact point and reported to authorities.',
    },
    takeaway: {
      ja: '提携先のシステム侵害が自社顧客に及ぶことを前提に、提携先のインシデント通知・顧客連絡の分担を決めておく。',
      en: 'Assume that a partner\'s system compromise can reach your own customers. Decide in advance how incident notification and customer contact are shared with partners.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['defense-in-depth', 'session-idor'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '提携先の保証システム侵害が自社顧客に波及した。提携先の侵害時の通知・連絡分担を学ぶ。',
          en: 'A partner\'s guarantee system compromise reached the bank\'s own customers. It illustrates notification and contact roles with partners.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '提携先と連携した顧客連絡・当局報告を組み合わせる例。',
          en: 'An example of combining customer notification and regulatory reporting with partners.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '顧客データを集約するシステムでは、認可の不備が広範囲の情報取得につながる。',
          en: 'In a system that aggregates customer data, an authorisation flaw can lead to wide data access.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['fukuoka-bank-smbc-cf'],
    timeline: [
      { date: '2026-11-02', ja: 'SMBCコンシューマーファイナンスの保証システムで不正アクセス', en: 'Unauthorised access to SMBC Consumer Finance guarantee system' },
      { date: '2026-11-18', ja: '第 2 報で福岡銀行の顧客情報の漏えい可能性を確認', en: 'Second report confirmed possible leak of Fukuoka Bank customer data' },
    ],
    sources: [
      {
        publisher: '株式会社福岡銀行',
        title: '保証提携先における不正アクセスに関するお知らせ（第 2 報）',
        date: '2026-11-18',
        url: 'https://www.fukuokabank.co.jp/announcement/important/y2026/20261118.html',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'ymirlink-2026-10',
    organization: 'ユミルリンク株式会社',
    organizationEn: 'YmirLink, Inc.',
    role: 'vendor',
    kind: 'supply-chain',
    occurredOn: '2026-10-16',
    detectedOn: '2026-10-16',
    disclosedOn: '2026-10-19',
    lastChecked: '2026-12-16',
    eventGroup: 'ymirlink-2026-10',
    affected: {
      ja: 'メール配信サービス「Cuenote FC」等の配信先情報。第 3 報時点で Cuenote FC 49 システムで延べ 47,864,147 件（メールアドレス、氏名等の属性情報）、Cuenote BASE 190 件（契約企業名、氏名、電話番号、メールアドレス）。',
      en: 'Recipient information in email delivery services such as Cuenote FC. As of the third report: 47,864,147 records across 49 Cuenote FC systems (email addresses and attributes such as names) and 190 Cuenote BASE records (contracting company names, names, phone numbers and email addresses).',
    },
    confirmed: {
      ja: '2026 年 10 月 16 日未明に一部システムで不正アクセスを確認したこと。プログラム脆弱性、サポート・品質管理担当者の認証情報取得、不正プログラム設置による DB からのデータ出力、他システムへの認証試行を確認したこと。サーバをネットワークから切り離し、脆弱性修正プログラムを作成・適用し、担当者情報を削除したこと。',
      en: 'Unauthorised access was confirmed in some systems in the early hours of 16 October 2026. A program vulnerability, acquisition of support and quality-control staff credentials, data export from databases via malware and authentication attempts against other systems were confirmed. Servers were isolated from the network, a vulnerability fix was created and applied, and staff information was deleted.',
    },
    unknown: {
      ja: '侵入経路の詳細、攻撃者の特定、影響範囲の最終確定は調査中。',
      en: 'The detailed intrusion path, attacker identity and final scope remain under investigation.',
    },
    cause: {
      ja: 'プログラム脆弱性を突いた不正アクセス。',
      en: 'Unauthorised access exploiting a program vulnerability.',
    },
    response: {
      ja: 'サーバのネットワーク切り離し、脆弱性修正、担当者情報の削除、外部専門機関によるフォレンジック調査、一部システムの稼働停止。',
      en: 'Isolated servers from the network, fixed the vulnerability, deleted staff information, commissioned an external forensic investigation and stopped some systems.',
    },
    takeaway: {
      ja: 'メール配信サービスの脆弱性は、配信先情報の漏えいと不審メール送信に直結する。委託先の脆弱性管理と、侵害時の配信停止手順を確認する。',
      en: 'A vulnerability in an email delivery service directly leads to recipient data leaks and suspicious email sending. Check the vendor\'s vulnerability management and the stop procedure for a breach.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['email-security', 'phishing-human', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'メール配信サービスの脆弱性が配信先情報の漏えいと不審メール送信に直結した。委託先の脆弱性管理を学ぶ。',
          en: 'A vulnerability in an email delivery service directly led to recipient data leaks and suspicious email sending. It illustrates vendor vulnerability management.',
        },
      },
      'email-security': {
        type: 'learning',
        reason: {
          ja: '正規の配信基盤の侵害が、不審メール送信と配信先情報の漏えいに直結する。配信経路の侵害を前提にした対策を学ぶ。',
          en: 'A compromise of a legitimate delivery platform directly leads to suspicious email sending and recipient data leaks. It illustrates defenses that assume the delivery path is compromised.',
        },
      },
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: '配信先情報が漏えいし、不審メールの送信に使われた。送信元が正規の配信サービスでも本文の要求を疑う必要がある。',
          en: 'Recipient data leaked and was used to send suspicious emails. Even when the sender is a legitimate delivery service, the request in the body must be questioned.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の侵害を前提に、自社の配信停止・顧客告知・監視を組み合わせる多層防御の例。',
          en: 'An example of layered defense that combines stopping your own delivery, customer notification and monitoring, assuming a vendor compromise.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['ymirlink-2026-10'],
    timeline: [
      { date: '2026-10-16', ja: '未明に一部システムで不正アクセスを確認', en: 'Unauthorised access confirmed in some systems in the early hours' },
      { date: '2026-10-19', ja: '第 1 報を公表', en: 'First report published' },
      { date: '2026-11-11', ja: '第 3 報を公表', en: 'Third report published' },
    ],
    sources: [
      {
        publisher: 'ユミルリンク株式会社',
        title: '不正アクセスに関するお知らせ（第 1 報）',
        date: '2026-10-19',
        url: 'https://ymir.co.jp/info/ymir-information20261019.html',
        kind: 'primary',
      },
      {
        publisher: 'ユミルリンク株式会社',
        title: '不正アクセスに関するお知らせ（第 3 報）',
        date: '2026-11-11',
        url: 'https://ymir.co.jp/info/ymir-information20261111.html',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'peach-ymirlink',
    organization: 'Peach Aviation株式会社',
    organizationEn: 'Peach Aviation Limited',
    role: 'customer',
    kind: 'supply-chain',
    occurredOn: '2026-10-16',
    detectedOn: '2026-10-16',
    disclosedOn: '2026-11-20',
    lastChecked: '2026-12-16',
    eventGroup: 'ymirlink-2026-10',
    affected: {
      ja: 'メールマガジン・通知メールの配信先メールアドレス等、約 899 万件。',
      en: 'About 8.99 million records, including email addresses for newsletters and notification emails.',
    },
    confirmed: {
      ja: '2026 年 11 月 20 日に、委託先ユミルリンクの「Cuenote FC」への不正アクセスにより、メールマガジン・通知メール配信先の情報が漏えいした可能性を確認したこと。サーバー OS 停止・サービス全面停止。',
      en: 'On 20 November 2026, Peach confirmed that recipient information for newsletters and notification emails may have leaked through unauthorised access to vendor YmirLink\'s Cuenote FC. The server OS was stopped and the service fully suspended.',
    },
    unknown: {
      ja: '漏えいした情報の詳細な範囲、悪用の有無は調査中。',
      en: 'The detailed scope of the leaked information and whether it has been misused remain under investigation.',
    },
    cause: {
      ja: '委託先ユミルリンクのメール配信サービスへの不正アクセス。',
      en: 'Unauthorised access to the email delivery service of vendor YmirLink.',
    },
    response: {
      ja: 'サービス停止、対象者への連絡、当局への報告、再発防止。',
      en: 'Stopped the service, contacted affected people, reported to authorities and planned preventive measures.',
    },
    takeaway: {
      ja: '委託先のメール配信停止が自社の通知・マーケティングに直結する。代替経路と顧客告知の手順を事前に決める。',
      en: 'A vendor\'s email delivery suspension directly affects your notifications and marketing. Decide alternative paths and customer notification procedures in advance.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['email-security', 'phishing-human', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '委託先のメール配信停止が自社の通知・マーケティングに直結した。委託先の侵害時の代替経路を学ぶ。',
          en: 'A vendor\'s email delivery suspension directly affected notifications and marketing. It illustrates alternative paths during a vendor breach.',
        },
      },
      'email-security': {
        type: 'learning',
        reason: {
          ja: '正規の配信サービス経由で配信先情報が漏えいした。配信経路の侵害を前提にした対策を学ぶ。',
          en: 'Recipient data leaked through a legitimate delivery service. It illustrates defenses that assume the delivery path is compromised.',
        },
      },
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: '漏えいした配信先情報はフィッシングの標的になり得る。',
          en: 'Leaked recipient data can become phishing targets.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の侵害を前提に、自社の配信停止・顧客告知・監視を組み合わせる多層防御の例。',
          en: 'An example of layered defense that combines stopping your own delivery, customer notification and monitoring, assuming a vendor compromise.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['peach-ymirlink'],
    timeline: [
      { date: '2026-10-16', ja: 'ユミルリンクのメール配信サービスで不正アクセス', en: 'Unauthorised access at YmirLink email delivery service' },
      { date: '2026-11-20', ja: '配信先情報の漏えい可能性を確認し公表', en: 'Possible leak of recipient data confirmed and disclosed' },
    ],
    sources: [
      {
        publisher: 'Peach Aviation株式会社',
        title: 'メール配信サービスにおける不正アクセスに関するお知らせ',
        date: '2026-11-20',
        url: 'https://www.flypeach.com/application/files/3617/9515/4415/20261120_INFO_JP.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'bandai-logipal-2026-10',
    diagram: INCIDENT_DIAGRAMS['bandai-logipal-2026-10'],
    organization: '株式会社バンダイロジパル',
    organizationEn: 'Bandai Logipal Inc.',
    role: 'victim',
    kind: 'supply-chain',
    occurredOn: '2026-10-21',
    detectedOn: '2026-10-21',
    disclosedOn: '2026-10-26',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'BANDAI SPIRITS がロジパルに配送業務を委託する「一番くじ ONLINE」および「一番くじ倶楽部」の配送情報（氏名・住所・電話番号）の一部。クレジットカード情報は含まれず、不正使用は確認されていない。',
      en: 'Some delivery information (names, addresses and phone numbers) for Ichiban Kuji ONLINE and Ichiban Kuji Club, whose delivery BANDAI SPIRITS outsources to Logipal. Credit card data was not included and no fraudulent use has been confirmed.',
    },
    confirmed: {
      ja: '2026 年 10 月 21 日に不正アクセスが発覚したこと。10 月 22 日に対策本部を設置し、配送情報サーバーに不正アクセスの疑いのある痕跡を確認したこと。10 月 24 日から 28 日に出荷システムを一時停止したこと。10 月 26 日に警察・個人情報保護委員会へ報告したこと。',
      en: 'Unauthorised access was discovered on 21 October 2026. A response team was set up on 22 October and traces of suspected unauthorised access were found on the delivery information server. The shipping system was suspended from 24 to 28 October. The police and the Personal Information Protection Commission were notified on 26 October.',
    },
    unknown: {
      ja: '漏えいした個人情報の件数・範囲、侵入経路は調査中。',
      en: 'The number and scope of leaked personal information and the intrusion path remain under investigation.',
    },
    cause: {
      ja: '第三者による物流システムへの不正アクセス。',
      en: 'Unauthorised access by a third party to the logistics system.',
    },
    response: {
      ja: '出荷システムの一時停止、不正アクセス痕跡サーバーの停止、ネットワーク経路の遮断、セキュリティ強化、対象者への通知。',
      en: 'Suspended the shipping system, stopped the server with traces of unauthorised access, blocked network paths, strengthened security and notified affected people.',
    },
    takeaway: {
      ja: '物流委託先のシステム侵害は、顧客の氏名・住所・電話番号に及ぶ。委託先の配送システムの停止に備え、業務継続と顧客通知の手順を決める。',
      en: 'A compromise at a logistics vendor can reach customers\' names, addresses and phone numbers. Prepare business continuity and customer notification procedures for a vendor shipping-system outage.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['defense-in-depth', 'logging-monitoring'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '物流委託先のシステム侵害が、顧客の氏名・住所・電話番号に及んだ。委託先の侵害時の業務継続と顧客通知を学ぶ。',
          en: 'A compromise at a logistics vendor reached customers\' names, addresses and phone numbers. It illustrates business continuity and customer notification during a vendor breach.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の侵害を前提に、自社の出荷停止・ネットワーク遮断・顧客通知を組み合わせる例。',
          en: 'An example of combining shipping suspension, network blocking and customer notification, assuming a vendor compromise.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '不正アクセスの痕跡をサーバーで確認し、検知から遮断までを追った。ログ監視の重要性を学ぶ。',
          en: 'Traces of unauthorised access were found on the server and the path from detection to blocking was traced. It illustrates the importance of log monitoring.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['bandai-logipal-2026-10'],
    timeline: [
      { date: '2026-10-21', ja: '不正アクセスが発覚', en: 'Unauthorised access discovered' },
      { date: '2026-10-22', ja: '対策本部を設置、痕跡を確認', en: 'Response team set up; traces confirmed' },
      { date: '2026-10-24', ja: '出荷システムを一時停止', en: 'Shipping system suspended' },
      { date: '2026-10-26', ja: '警察・個人情報保護委員会へ報告', en: 'Reported to police and the PIPC' },
    ],
    sources: [
      {
        publisher: 'バンダイナムコホールディングス',
        title: '当社グループ会社における不正アクセスに関するお知らせ（第 1 報）',
        date: '2026-10-26',
        url: 'https://bandai-a.akamaihd.net/corp/press/100001496525137.pdf',
        kind: 'primary',
      },
      {
        publisher: 'バンダイナムコホールディングス',
        title: '当社グループ会社における不正アクセスに関するお知らせ（第 2 報）',
        date: '2026-10-28',
        url: 'https://bandai-a.akamaihd.net/corp/press/100001500720464.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'digital-agency-gss-files-2026-11',
    diagram: INCIDENT_DIAGRAMS['digital-agency-gss-files-2026-11'],
    organization: 'デジタル庁',
    organizationEn: 'Digital Agency',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-07-30',
    detectedOn: '2026-11-12',
    disclosedOn: '2026-11-20',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'GSS のファイル共有サービス上のファイルの一部。個人情報が含まれている可能性。件数・範囲は調査中。',
      en: 'Some files on the GSS file-sharing service. They may contain personal information. The number and scope are under investigation.',
    },
    confirmed: {
      ja: '2026 年 11 月 12 日に正規の共有相手先以外からのファイルアクセスの可能性を検知し、サービスを停止したこと。2026 年 7 月 30 日から 11 月 12 日の間に当該アクセスがあったことを確認したこと。',
      en: 'On 12 November 2026, possible file access from outside the authorised sharing partners was detected and the service was stopped. The access was confirmed to have occurred between 30 July and 12 November 2026.',
    },
    unknown: {
      ja: 'アクセスされたファイルの詳細、漏えい件数・範囲、アクセス主体は調査中。',
      en: 'The details of the accessed files, the number and scope of the leak and the actor remain under investigation.',
    },
    cause: {
      ja: 'ファイル共有サービスへの不正アクセス。詳細は調査中。',
      en: 'Unauthorised access to the file-sharing service. Details are under investigation.',
    },
    response: {
      ja: '検知後すぐにサービスと外部の通信を遮断、外部からのアクセス防止、調査。',
      en: 'Immediately after detection, blocked the service\'s external communication, prevented external access and investigated.',
    },
    takeaway: {
      ja: 'ファイル共有の公開範囲設定と、外部共有の権限を見直す。行政機関のファイル共有は、設定ミスが個人情報の漏えいに直結する。',
      en: 'Review file-sharing visibility settings and external sharing permissions. In government file sharing, a misconfiguration can directly lead to a personal data leak.',
    },
    primaryLesson: 'cloud-iam',
    relatedLessons: ['session-idor', 'defense-in-depth'],
    lessonRelations: {
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: 'ファイル共有の公開範囲・権限設定が侵害の入口になった。クラウドの権限設計を学ぶ。',
          en: 'File-sharing visibility and permission settings became the entry point. It illustrates cloud permission design.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '正規の共有相手先以外からファイルにアクセスできた。認可の不備を学ぶ。',
          en: 'Files could be accessed from outside the authorised sharing partners. It illustrates authorisation flaws.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '検知後の通信遮断・外部アクセス防止・調査を組み合わせる例。',
          en: 'An example of combining communication blocking, external access prevention and investigation after detection.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['digital-agency-gss-files-2026-11'],
    timeline: [
      { date: '2026-07-30', ja: '不正アクセスが始まったと推定', en: 'Unauthorised access is believed to have begun' },
      { date: '2026-11-12', ja: '不正アクセスの可能性を検知しサービスを停止', en: 'Possible unauthorised access detected; service stopped' },
      { date: '2026-11-20', ja: '公表', en: 'Disclosed' },
    ],
    sources: [
      {
        publisher: 'デジタル庁',
        title: 'GSS のファイル共有サービスにおける不正アクセスに関するお知らせ',
        date: '2026-11-20',
        url: 'https://digital.go.jp/press/a966ee61-478c-4194-8f13-f97599fae986',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'digital-agency-gss-vpn-2026-06',
    organization: 'デジタル庁',
    organizationEn: 'Digital Agency',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-06-25',
    detectedOn: '2026-06-25',
    disclosedOn: '2026-09-11',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'GSS 上で取り扱っていた個人情報を含むファイル。漏えいした可能性のある個人情報は約 24.6 万件（氏名、メールアドレス、電話番号、住所など）。マイナンバー・金融機関口座情報・年金番号は含まれない。',
      en: 'Files containing personal information handled on GSS. About 246,000 records may have leaked (names, email addresses, phone numbers, addresses and so on). My Number, bank account and pension numbers were not included.',
    },
    confirmed: {
      ja: '2026 年 6 月 25 日に GSS の保守運用担当者のアカウントを利用した不審なアクセスを検知したこと。第三者が VPN 機器の脆弱性を悪用してシステムに侵入したと判明したこと。同日、当該アカウントを停止し、侵害された機器と外部との通信を遮断したこと。',
      en: 'On 25 June 2026, suspicious access using a GSS maintenance account was detected. A third party was found to have entered the system by exploiting a VPN appliance vulnerability. The account was suspended and the compromised device\'s external communication was blocked the same day.',
    },
    unknown: {
      ja: '侵入経路の詳細、アクセス主体、悪用の有無は調査中。',
      en: 'The detailed intrusion path, the actor and whether the data has been misused remain under investigation.',
    },
    cause: {
      ja: 'VPN 機器の脆弱性を悪用した不正アクセス。',
      en: 'Unauthorised access exploiting a VPN appliance vulnerability.',
    },
    response: {
      ja: '保守運用担当者のアカウント停止、侵害機器と外部との通信遮断、脆弱性管理方法の見直し、外部からの接続方法の改善。',
      en: 'Suspended the maintenance account, blocked external communication from the compromised device, reviewed vulnerability management and improved external connection methods.',
    },
    takeaway: {
      ja: 'VPN 機器の脆弱性は、既知でも放置すると侵入経路になる。VPN の認証・監視・パッチ適用を優先する。',
      en: 'A VPN appliance vulnerability, even a known one, becomes an intrusion path if left unpatched. Prioritise VPN authentication, monitoring and patching.',
    },
    primaryLesson: 'cloud-iam',
    relatedLessons: ['zero-trust', 'mfa-passkeys'],
    lessonRelations: {
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: 'VPN 機器の脆弱性と保守運用アカウントの悪用が侵入につながった。クラウド・リモート接続の権限管理を学ぶ。',
          en: 'A VPN appliance vulnerability and misuse of a maintenance account led to the intrusion. It illustrates permission management for cloud and remote access.',
        },
      },
      'zero-trust': {
        type: 'learning',
        reason: {
          ja: 'VPN を境界防御の唯一の手段にせず、接続ごとの認証・監視を強化する必要性を示す。',
          en: 'It shows the need not to rely on VPN as the only perimeter defense, but to strengthen per-connection authentication and monitoring.',
        },
      },
      'mfa-passkeys': {
        type: 'learning',
        reason: {
          ja: '保守運用アカウントの認証情報が侵入に使われた。多要素認証・パスキーの重要性を学ぶ。',
          en: 'Maintenance account credentials were used for the intrusion. It illustrates the importance of multi-factor authentication and passkeys.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['digital-agency-gss-vpn-2026-06'],
    timeline: [
      { date: '2026-06-25', ja: '保守運用担当者のアカウントを利用した不審なアクセスを検知', en: 'Suspicious access using a maintenance account detected' },
      { date: '2026-07-09', ja: 'VPN 機器の脆弱性を悪用した侵入と判明、アカウント停止・通信遮断', en: 'Intrusion via VPN appliance vulnerability confirmed; account suspended and communication blocked' },
      { date: '2026-09-11', ja: '公表', en: 'Disclosed' },
    ],
    sources: [
      {
        publisher: 'デジタル庁',
        title: 'ガバメントソリューションサービスへの不正アクセスによる職員等の個人情報の漏えいの可能性について',
        date: '2026-09-11',
        url: 'https://digital.go.jp/news/2026-0911-01',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'sagawa-tracking-2026-09',
    diagram: INCIDENT_DIAGRAMS['sagawa-tracking-2026-09'],
    organization: '佐川急便株式会社',
    organizationEn: 'Sagawa Express Co., Ltd.',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-09-30',
    detectedOn: '2026-09-30',
    disclosedOn: '2026-10-01',
    lastChecked: '2026-12-16',
    affected: {
      ja: '「お荷物問い合わせサービス」の送り状データ（依頼主・配送先の氏名、住所、電話番号）、運賃契約者の契約者情報（氏名、住所、電話番号）、「スマートクラブ」会員情報（氏名、住所、電話番号、メールアドレス、会員ID）。最大約 5,323 万件（同一人物の重複を含む）。クレジットカード情報・パスワードは含まれない。',
      en: 'Waybill data (names, addresses and phone numbers of senders and recipients), contract customer information (names, addresses and phone numbers) and Smart Club member information (names, addresses, phone numbers, email addresses and member IDs) for the parcel inquiry service. Up to about 53.23 million records, including duplicates of the same person. Credit card data and passwords were not included.',
    },
    confirmed: {
      ja: '2026 年 9 月 30 日に「お荷物問い合わせサービス」への不正アクセスを確認し、一部アクセス制限を行い調査を開始したこと。10 月 1 日に個人情報流出の可能性を公表したこと。10 月 23 日にサービスを再開したこと。',
      en: 'On 30 September 2026, unauthorised access to the parcel inquiry service was confirmed; access was partially restricted and an investigation began. On 1 October, a possible personal data leak was disclosed. The service resumed on 23 October.',
    },
    unknown: {
      ja: '流出した可能性のある個人情報の最終的な件数（名寄せ後）、侵入経路、悪用の有無は調査中。',
      en: 'The final number of potentially leaked records after deduplication, the intrusion path and whether the data has been misused remain under investigation.',
    },
    cause: {
      ja: '第三者による不正アクセス。詳細は調査中。',
      en: 'Unauthorised access by a third party. Details are under investigation.',
    },
    response: {
      ja: '外部からのアクセス遮断、一部 Web サービスの停止、第三者専門機関による点検・セキュリティ対策、お荷物問い合わせサービスの再開。',
      en: 'Blocked external access, stopped some web services, had a third-party specialist inspect and secure systems, and resumed the parcel inquiry service.',
    },
    takeaway: {
      ja: '問い合わせサービスは氏名・住所・電話番号の集約点になる。公開インターフェースの認可とレート制限を設計し、停止時の業務継続を決める。',
      en: 'An inquiry service aggregates names, addresses and phone numbers. Design authorisation and rate limits for public interfaces, and plan business continuity for outages.',
    },
    primaryLesson: 'defense-in-depth',
    relatedLessons: ['session-idor', 'logging-monitoring'],
    lessonRelations: {
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '公開問い合わせサービスの侵害で、複数の顧客情報がまとめて影響を受けた。多層防御の必要性を学ぶ。',
          en: 'A compromise of a public inquiry service affected multiple kinds of customer data at once. It illustrates the need for layered defense.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '問い合わせ番号などで他人の荷物情報を引ける設計は、認可の不備が情報取得につながる。',
          en: 'A design where tracking numbers can retrieve others\' parcel information can turn an authorisation flaw into data access.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '不正アクセスの検知から遮断・調査・再開までを追った。ログ監視と検知の重要性を学ぶ。',
          en: 'The path from detection to blocking, investigation and resumption was traced. It illustrates the importance of log monitoring and detection.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['sagawa-tracking-2026-09'],
    timeline: [
      { date: '2026-09-30', ja: '不正アクセスを確認し、一部アクセス制限・調査開始', en: 'Unauthorised access confirmed; partial access restriction and investigation began' },
      { date: '2026-10-01', ja: '個人情報流出の可能性を公表', en: 'Possible personal data leak disclosed' },
      { date: '2026-10-23', ja: '第 5 報を公表し、お荷物問い合わせサービスを再開', en: 'Fifth report published; parcel inquiry service resumed' },
    ],
    sources: [
      {
        publisher: '佐川急便株式会社',
        title: '「お荷物問い合わせサービス」への不正アクセスに関するお知らせ（第 5 報）',
        date: '2026-10-23',
        url: 'https://www2.sagawa-exp.co.jp/information/detail/430/',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'sagawa-baggage-2026-10',
    organization: '佐川急便株式会社',
    organizationEn: 'Sagawa Express Co., Ltd.',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-11-14',
    detectedOn: '2026-11-16',
    disclosedOn: '2026-11-20',
    lastChecked: '2026-12-16',
    affected: {
      ja: '「SAGAWA手ぶらサービス」の「手荷物一時預かりのWeb事前予約」で、2026 年 4 月 1 日から 11 月 14 日までに予約した 13,059 件（予約件数）。予約番号、氏名、電話番号、メールアドレス。うち 36 件はクレジットカード番号の下 4 桁を含む。住所・カード番号全体は含まれない。',
      en: '13,059 reservations made between 1 April and 14 November 2026 for the SAGAWA Tebura Service temporary baggage storage web advance reservation. Reservation numbers, names, phone numbers and email addresses. Of these, 36 included the last four digits of a credit card number. Addresses and full card numbers were not included.',
    },
    confirmed: {
      ja: '2026 年 11 月 14 日に不正アクセスが発生し、11 月 16 日に全システムの確認の過程で判明したこと。11 月 20 日に第 7 報を公表したこと。9 月の「お荷物問い合わせサービス」の事案とは別のシステム・別の手法であり、当該システムは脆弱性診断で問題が確認されていなかったこと。Web 事前予約を停止し、カウンターでの預かりは継続していること。',
      en: 'Unauthorised access occurred on 14 November 2026 and was discovered on 16 November during a review of all systems. The seventh report was published on 20 November. It was a different system and method from the September parcel inquiry service incident, and vulnerability assessments had found no issue in this system. Web advance reservations were suspended while counter drop-off continued.',
    },
    unknown: {
      ja: '侵入経路の詳細、9 月の事案との関連、悪用の有無は調査中。Web 事前予約の再開時期は未定。',
      en: 'The detailed intrusion path, any relation to the September incident and whether the data has been misused remain under investigation. The restart date for web reservations is undecided.',
    },
    cause: {
      ja: '第三者による不正アクセス。詳細は調査中。',
      en: 'Unauthorised access by a third party. Details are under investigation.',
    },
    response: {
      ja: 'Web 事前予約の停止、対象者へのメール連絡、個人情報保護委員会への報告、第三者専門機関と連携した調査、脆弱性診断の範囲と手法の検証。',
      en: 'Suspended web advance reservations, emailed affected people, reported to the Personal Information Protection Commission, investigated with an external specialist and reviewed the scope and method of vulnerability assessments.',
    },
    takeaway: {
      ja: '脆弱性診断で問題が確認されていなくても侵入は起こり得る。予約・決済情報を扱うサービスでは、認可・監視・停止手順を組み合わせ、停止時の代替手段を決める。',
      en: 'An intrusion can occur even when vulnerability assessments find no issue. For services handling reservation and payment data, combine authorisation, monitoring and stop procedures, and decide fallback options for outages.',
    },
    primaryLesson: 'defense-in-depth',
    relatedLessons: ['session-idor', 'logging-monitoring'],
    lessonRelations: {
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '決済情報を扱うサービスへの侵害で、認可・監視・停止手順の組み合わせが重要になる。',
          en: 'A compromise of a service handling payment data shows the importance of combining authorisation, monitoring and stop procedures.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '予約・預かり情報を扱うサービスでは、認可の不備が他人の情報取得につながる。',
          en: 'In services handling reservations and stored items, an authorisation flaw can lead to access to others\' information.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '不正アクセスの検知とサービス停止を追った。ログ監視の重要性を学ぶ。',
          en: 'Detection of unauthorised access and the service stop were traced. It illustrates the importance of log monitoring.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['sagawa-baggage-2026-10'],
    timeline: [
      { date: '2026-11-14', ja: '不正アクセスが発生', en: 'Unauthorised access occurred' },
      { date: '2026-11-16', ja: '全システムの確認の過程で判明', en: 'Discovered during a review of all systems' },
      { date: '2026-11-20', ja: '第 7 報を公表、Web 事前予約を停止', en: 'Seventh report published; web reservations suspended' },
    ],
    sources: [
      {
        publisher: '佐川急便株式会社',
        title: '「手荷物一時預かりのWeb事前予約」への不正アクセスによる個人情報流出の可能性について（第 7 報）',
        date: '2026-11-20',
        url: 'https://www2.sagawa-exp.co.jp/information/detail/438/',
        kind: 'primary',
      },
    ],
  },  {
    id: 'doordash-2026-11',
    organization: 'DoorDash, Inc.',
    organizationEn: 'DoorDash, Inc.',
    role: 'victim',
    kind: 'ai-vendor',
    disclosedOn: '2026-11-20',
    lastChecked: '2026-12-16',
    affected: {
      ja: '利用者の連絡先情報（氏名、メールアドレス、電話番号、配送先住所・受け渡し場所など）。完全な銀行口座情報・カード情報・パスワードは取得されていない。',
      en: 'User contact information such as names, email addresses, phone numbers and delivery addresses or drop-off locations. No full bank account information, payment card information or passwords were accessed.',
    },
    confirmed: {
      ja: '2026 年 11 月に、不正なアクターが AI ツールを使って利用者情報にアクセスしたことを発見したこと。不正アクセスを遮断し、調査を開始し、影響を受けたシステムにパッチを適用したこと。',
      en: 'In November 2026, DoorDash discovered that unauthorised actors used AI tools to access user information. It shut down the unauthorised access, launched an investigation and patched the affected systems.',
    },
    unknown: {
      ja: '影響を受けた利用者の正確な人数、アクセスの詳細な手口、悪用の有無は不明。',
      en: 'The exact number of affected users, the detailed method of access and whether the data has been misused are unknown.',
    },
    cause: {
      ja: 'AI ツールを使った自動化された不正アクセス。',
      en: 'Automated unauthorised access using AI tools.',
    },
    response: {
      ja: '不正アクセスの遮断、調査、影響システムへのパッチ、法執行機関への連絡、外部専門家の起用、AI 攻撃への防御強化。',
      en: 'Shut down unauthorised access, investigated, patched affected systems, contacted law enforcement, engaged outside experts and strengthened defenses against AI-driven attacks.',
    },
    takeaway: {
      ja: 'AI ツールで自動化された攻撃は、従来のレート制限や監視をすり抜けることがある。AI を使った防御と監視を強化する。',
      en: 'Attacks automated with AI tools can bypass conventional rate limits and monitoring. Strengthen AI-assisted defense and monitoring.',
    },
    primaryLesson: 'ai-data-handling',
    relatedLessons: ['phishing-human', 'defense-in-depth'],
    lessonRelations: {
      'ai-data-handling': {
        type: 'learning',
        reason: {
          ja: 'AI ツールを使った不正アクセスで連絡先情報が取得された。AI を攻撃に使うリスクとデータの扱いを学ぶ。',
          en: 'Contact information was accessed through unauthorised access using AI tools. It illustrates the risk of AI used for attacks and how data is handled.',
        },
      },
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: '取得された連絡先情報はフィッシングに使われ得る。DoorDash も不審なメール・電話への注意を呼びかけている。',
          en: 'The accessed contact information could be used for phishing. DoorDash also warns about suspicious emails and calls.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '遮断・パッチ・調査・法執行機関連絡・外部専門家を組み合わせた対応の例。',
          en: 'An example of combining blocking, patching, investigation, law enforcement contact and outside experts.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['doordash-2026-11'],
    timeline: [
      { date: '2026-11-20', ja: '不正アクセスを発見し、公表', en: 'Unauthorised access discovered and disclosed' },
    ],
    sources: [
      {
        publisher: 'DoorDash, Inc.',
        title: 'What to know about a recent DoorDash security incident',
        date: '2026-11-20',
        url: 'https://help.doordash.com/en-us/dashers/article/dx-november-2026-security-incident',
        kind: 'primary',
      },
      {
        publisher: 'DoorDash, Inc.',
        title: 'November 2026 security incident',
        date: '2026-11-20',
        url: 'https://help.doordash.com/en-us/consumers/article/november-2026-security-incident',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'turnitin-2026-11',
    organization: 'Turnitin, LLC',
    organizationEn: 'Turnitin, LLC',
    role: 'vendor',
    kind: 'cloud',
    occurredOn: '2026-10-01',
    detectedOn: '2026-11-23',
    disclosedOn: '2026-11-23',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'Similarity、SimCheck、iThenticate、Turnitin Feedback Studio のアカウント情報（一部ユーザーの氏名・メールアドレス）。学生の提出物（論文等）へのアクセスは確認されていない。ExamSoft、Gradescope、LiftUpp、ProctorExam は影響なし。',
      en: 'Account information for Similarity, SimCheck, iThenticate and Turnitin Feedback Studio (names and email addresses for a subset of users). No indication that student submissions such as papers were accessed. ExamSoft, Gradescope, LiftUpp and ProctorExam were not impacted.',
    },
    confirmed: {
      ja: '2026 年 10 月 1 日から 11 月 23 日の間に、整合性製品を支える一部の Turnitin システムへの不正アクセスがあったこと。アプリケーション機能の脆弱性が悪用されたと調査で判明したこと。',
      en: 'Between 1 October and 23 November 2026, there was unauthorised access to certain Turnitin systems supporting its integrity products. The investigation found exploitation of vulnerabilities affecting certain application functionalities.',
    },
    unknown: {
      ja: '影響を受けた利用者の正確な人数、影響範囲の詳細は調査中。',
      en: 'The exact number of affected users and the detailed scope remain under investigation.',
    },
    cause: {
      ja: 'アプリケーション機能の脆弱性の悪用。',
      en: 'Exploitation of vulnerabilities affecting application functionalities.',
    },
    response: {
      ja: 'インシデント対応計画の実施、外部専門家による調査、法執行機関・規制当局への通知、影響顧客への個別通知、封じ込め策の検証。',
      en: 'Activated the incident response plan, investigated with external specialists, notified law enforcement and regulators, sent institution-specific notifications and validated containment measures.',
    },
    takeaway: {
      ja: '教育系 SaaS のアカウント情報も標的になる。学生提出物へのアクセスが確認されなくても、アカウント情報の漏えいはフィッシングに使われ得る。',
      en: 'Account information in education SaaS is also a target. Even without confirmed access to student submissions, leaked account information can be used for phishing.',
    },
    primaryLesson: 'defense-in-depth',
    relatedLessons: ['session-idor', 'logging-monitoring'],
    lessonRelations: {
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'SaaS の一部システム侵害で、アカウント情報が影響を受けた。多層防御と封じ込めを学ぶ。',
          en: 'A compromise of some SaaS systems affected account information. It illustrates layered defense and containment.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: 'アプリケーション機能の脆弱性が悪用された。認可・入力検証の重要性を学ぶ。',
          en: 'Vulnerabilities in application functionalities were exploited. It illustrates the importance of authorisation and input validation.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '10 月 1 日から 11 月 23 日までの不正アクセスを検知・調査した。ログ監視と検知の重要性を学ぶ。',
          en: 'Unauthorised access from 1 October to 23 November was detected and investigated. It illustrates the importance of log monitoring and detection.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['turnitin-2026-11'],
    timeline: [
      { date: '2026-10-01', ja: '不正アクセスが始まる', en: 'Unauthorised access began' },
      { date: '2026-11-23', ja: '不正アクセスを検知し、顧客へ通知', en: 'Unauthorised access detected; customers notified' },
      { date: '2026-12-10', ja: '追加の更新を公表', en: 'Further update published' },
    ],
    sources: [
      {
        publisher: 'Turnitin, LLC',
        title: '10 December Security Incident Update',
        date: '2026-12-10',
        url: 'https://helpcenter.turnitin.com/hc/en-us/articles/50603173309197-10-December-Security-Incident-Update',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'mixpanel-2026-11',
    organization: 'Mixpanel, Inc.',
    organizationEn: 'Mixpanel, Inc.',
    role: 'vendor',
    kind: 'cloud',
    occurredOn: '2026-11-26',
    detectedOn: '2026-11-30',
    disclosedOn: '2026-12-04',
    lastChecked: '2026-12-16',
    affected: {
      ja: '一部顧客のデータ。影響範囲は個別通知で案内。',
      en: 'Data of some customers. The scope is provided in individual notifications.',
    },
    confirmed: {
      ja: '2026 年 11 月 26 日から、メディアアップロード機能の脆弱性が悪用されたこと。11 月 30 日に検知し、12 月 1 日に原因へ対処したこと。12 月 4 日に公表したこと。',
      en: 'From 26 November 2026, a vulnerability in the media upload function was exploited. It was detected on 30 November and addressed on 1 December. It was disclosed on 4 December.',
    },
    unknown: {
      ja: '影響を受けた顧客の範囲、取得されたデータの詳細は個別通知のとおり。',
      en: 'The scope of affected customers and details of accessed data are as stated in individual notifications.',
    },
    cause: {
      ja: 'サードパーティ製オープンソースソフトウェアの脆弱性の悪用。',
      en: 'Exploitation of a vulnerability in third-party open-source software.',
    },
    response: {
      ja: 'パッチ適用、不正アクセス遮断、全ユーザーの強制ログアウト、内部認証情報の更新、Export API・Query API の認証方式変更、OAuth 接続のアクセス権失効、キャッシュ消去。',
      en: 'Applied patches, blocked unauthorised access, forced logout of all users, rotated internal credentials, changed authentication for the Export and Query APIs, revoked OAuth connection access and cleared caches.',
    },
    takeaway: {
      ja: 'サードパーティ OSS の脆弱性が SaaS の侵害につながる。依存関係の脆弱性管理と、侵害時の認証情報ローテーションを準備する。',
      en: 'A third-party OSS vulnerability can lead to a SaaS compromise. Prepare dependency vulnerability management and credential rotation for a breach.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['defense-in-depth', 'logging-monitoring'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'サードパーティ OSS の脆弱性が SaaS の侵害につながった。依存関係の脆弱性管理を学ぶ。',
          en: 'A third-party OSS vulnerability led to a SaaS compromise. It illustrates dependency vulnerability management.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'パッチ・遮断・強制ログアウト・認証情報更新・API 認証変更を組み合わせた対応の例。',
          en: 'An example of combining patching, blocking, forced logout, credential rotation and API authentication changes.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '11 月 26 日の攻撃開始から 11 月 30 日の検知までを追った。ログ監視と検知の重要性を学ぶ。',
          en: 'The path from attack start on 26 November to detection on 30 November was traced. It illustrates the importance of log monitoring and detection.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['mixpanel-2026-11'],
    timeline: [
      { date: '2026-11-26', ja: 'メディアアップロード機能の脆弱性が悪用され始める', en: 'Exploitation of media upload vulnerability began' },
      { date: '2026-11-30', ja: '検知', en: 'Detected' },
      { date: '2026-12-01', ja: '原因へ対処', en: 'Cause addressed' },
      { date: '2026-12-04', ja: '公表', en: 'Disclosed' },
    ],
    sources: [
      {
        publisher: 'Mixpanel, Inc.',
        title: 'Security incident update',
        date: '2026-12-04',
        url: 'https://trust.mixpanel.com/updates',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'tokai-univ-2025-11',
    organization: '学校法人東海大学',
    organizationEn: 'Tokai University',
    role: 'customer',
    kind: 'supply-chain',
    occurredOn: '2025-11-14',
    detectedOn: '2025-11-14',
    disclosedOn: '2025-11-14',
    lastChecked: '2026-12-16',
    affected: {
      ja: '2020 年度〜2025 年度の東海大学学生 7 万 6,314 人の個人情報（氏名、性別、生年月日、住所、電話番号、学籍番号、学校システムの ID・パスワード、メールアドレスなど）、のべ最大 19 万 3,118 人分。',
      en: 'Personal information of 76,314 Tokai University students from academic years 2020 to 2025 (names, gender, dates of birth, addresses, phone numbers, student numbers, school system IDs and passwords, email addresses and so on), up to 193,118 person-records in total.',
    },
    confirmed: {
      ja: '2025 年 11 月 14 日に第 1 報を公表したこと。2026 年 2 月 3 日に委託先から調査報告書が提出され、攻撃者が委託先のネットワークへの認証情報を不正に入手してシステム内に侵入し、サーバへのランサムウェア攻撃を行ったとの報告を受けたこと。2026 年 2 月 18 日に第 2 報を公表したこと。',
      en: 'The first report was published on 14 November 2025. On 3 February 2026, the vendor submitted its investigation report: an attacker obtained credentials to the vendor\'s network, entered the system and launched a ransomware attack on servers. The second report was published on 18 February 2026.',
    },
    unknown: {
      ja: '学内ネットワークへの直接的な侵入の形跡は確認されていない。漏えいした個人情報の悪用の有無は不明。',
      en: 'No direct intrusion into the university network has been confirmed. Whether the leaked personal information has been misused is unknown.',
    },
    cause: {
      ja: '委託先のネットワーク認証情報の不正入手と、サーバへのランサムウェア攻撃。',
      en: 'Unauthorised acquisition of vendor network credentials and a ransomware attack on servers.',
    },
    response: {
      ja: '委託先・専門機関と連携した被害状況の確認、被害拡大防止、調査報告書の提出、再発防止。',
      en: 'Confirmed the damage with the vendor and specialists, prevented spread, submitted an investigation report and planned preventive measures.',
    },
    takeaway: {
      ja: '委託先の認証情報が侵害されると、委託先サーバとその先のデータがまとめて狙われる。委託先の認証情報管理と、ランサムウェア対策を確認する。',
      en: 'When vendor credentials are compromised, vendor servers and the data behind them are targeted together. Check the vendor\'s credential management and ransomware defenses.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['ransomware-backup', 'defense-in-depth'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '委託先の認証情報が侵害され、委託先サーバのデータがランサムウェアで狙われた。委託先の認証情報管理を学ぶ。',
          en: 'Vendor credentials were compromised and data on vendor servers was targeted by ransomware. It illustrates vendor credential management.',
        },
      },
      'ransomware-backup': {
        type: 'learning',
        reason: {
          ja: '委託先サーバへのランサムウェア攻撃で、学生の個人情報が影響を受けた。バックアップと復旧の重要性を学ぶ。',
          en: 'A ransomware attack on vendor servers affected student personal information. It illustrates the importance of backups and recovery.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先・専門機関と連携した被害確認・拡大防止・再発防止を組み合わせる例。',
          en: 'An example of combining damage confirmation, containment and prevention with the vendor and specialists.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['tokai-univ-2025-11'],
    timeline: [
      { date: '2025-11-14', ja: '第 1 報を公表', en: 'First report published' },
      { date: '2026-02-03', ja: '委託先から調査報告書が提出', en: 'Vendor submitted investigation report' },
      { date: '2026-02-18', ja: '第 2 報を公表', en: 'Second report published' },
    ],
    sources: [
      {
        publisher: '学校法人東海大学',
        title: '業務委託先サーバへの不正アクセスに関する調査状況と対応について（第 2 報）',
        date: '2026-02-18',
        url: 'https://shinjoho.com/wp-content/uploads/2026/02/260218-u-tokai-1.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'anabuki-housing-2026-02',
    organization: '穴吹ハウジングサービス株式会社',
    organizationEn: 'Anabuki Housing Service Co., Ltd.',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-02-03',
    detectedOn: '2026-02-03',
    disclosedOn: '2026-02-03',
    lastChecked: '2026-12-16',
    affected: {
      ja: '「あなぶきの賃貸」の会員情報（氏名、住所、電話番号、メールアドレス、生年月日、物件情報など）。件数・範囲は調査中。',
      en: 'Member information for Anabuki no Chintai (names, addresses, phone numbers, email addresses, dates of birth, property information and so on). The number and scope are under investigation.',
    },
    confirmed: {
      ja: '2026 年 2 月 3 日に不正アクセスを確認したこと。',
      en: 'Unauthorised access was confirmed on 3 February 2026.',
    },
    unknown: {
      ja: '漏えいした個人情報の件数・範囲、侵入経路、悪用の有無は調査中。',
      en: 'The number and scope of leaked personal data, the intrusion path and whether it has been misused remain under investigation.',
    },
    cause: {
      ja: '第三者による不正アクセス。詳細は調査中。',
      en: 'Unauthorised access by a third party. Details are under investigation.',
    },
    response: {
      ja: '不正アクセスの遮断、調査、再発防止。',
      en: 'Blocked unauthorised access, investigated and planned preventive measures.',
    },
    takeaway: {
      ja: '会員情報を扱う Web サービスは、認可・監視・バックアップを組み合わせる。侵害時の復旧手順を決める。',
      en: 'Web services handling member information should combine authorisation, monitoring and backups. Decide recovery procedures for a breach.',
    },
    primaryLesson: 'ransomware-backup',
    relatedLessons: ['mfa-passkeys', 'defense-in-depth'],
    lessonRelations: {
      'ransomware-backup': {
        type: 'learning',
        reason: {
          ja: '会員情報を扱うサービスへの不正アクセスで、復旧とバックアップの重要性が問われる。',
          en: 'A compromise of a service handling member information raises the importance of recovery and backups.',
        },
      },
      'mfa-passkeys': {
        type: 'learning',
        reason: {
          ja: '管理アカウントの認証情報が侵害された可能性があり、多要素認証の重要性を学ぶ。',
          en: 'Administrative credentials may have been compromised, illustrating the importance of multi-factor authentication.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '遮断・調査・再発防止を組み合わせる例。',
          en: 'An example of combining blocking, investigation and prevention.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['anabuki-housing-2026-02'],
    timeline: [
      { date: '2026-02-03', ja: '不正アクセスを確認し、公表', en: 'Unauthorised access confirmed and disclosed' },
    ],
    sources: [
      {
        publisher: '穴吹ハウジングサービス株式会社',
        title: '不正アクセスに関するお知らせ',
        date: '2026-02-03',
        url: 'https://www.anabuki-housing.co.jp/news/content.php?news_id=512',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'yojiya-2026-11',
    diagram: INCIDENT_DIAGRAMS['yojiya-2026-11'],
    organization: '株式会社よーじや',
    organizationEn: 'Yojiya Co., Ltd.',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2026-11-07',
    detectedOn: '2026-11-07',
    disclosedOn: '2026-11-09',
    lastChecked: '2026-12-16',
    affected: {
      ja: '会員情報の一部。確認済み 131,557 名、潜在的 134,344 名（2026 年 11 月 7 日時点で会員サービスに登録していた一部、退会済みの一部を含む）。氏名、フリガナ、住所、電話番号、生年月日、性別、メールアドレス、会員番号等の会員情報、購買統計情報。クレジットカード情報等の決済情報・会員ログインパスワードは保持していないため流出の危険性なし。',
      en: 'Some member information: 131,557 confirmed and up to 134,344 potentially affected people (including some registered in the member service as of 7 November 2026 and some who had already withdrawn). Names, phonetic readings, addresses, phone numbers, dates of birth, sex, email addresses, member numbers and purchase statistics. Payment card data and member login passwords were not stored, so they were not at risk.',
    },
    confirmed: {
      ja: '2026 年 11 月 7 日未明に会員情報取得 API への外部からの不正アクセスを確認し、会員情報の一部が取得されたこと。API 認証キーの不正利用が原因とみられること。クレジットカード情報等の決済情報・会員ログインパスワードは保持していないこと。',
      en: 'In the early hours of 7 November 2026, unauthorised external access to the member information API was confirmed and some member information was obtained. Misuse of an API authentication key is believed to be the cause. Payment card data and member login passwords were not stored.',
    },
    unknown: {
      ja: 'API 認証キーが流出した具体的な経路、調査継続中。',
      en: 'The specific route by which the API authentication key leaked remains under investigation.',
    },
    cause: {
      ja: '会員情報取得 API に対する外部からの不正アクセス、API 認証キーの不正利用。',
      en: 'Unauthorised external access to the member information API and misuse of an API authentication key.',
    },
    response: {
      ja: 'API 認証キーの無効化と新キー発行、不正アクセス元 IP の完全遮断、API への一定条件のアクセス制限追加、外部セキュリティ調査機関と連携、個人情報保護委員会・警察へ報告、対象者へのメール連絡、店頭の会員番号・電話番号の口頭申告によるポイント利用の一時停止、アプリの強制アップデート。API 認証キーが不正取得された場合も特定環境下以外ではアクセスを遮断する仕組みを導入完了。',
      en: 'Revoked the API authentication key and issued a new one, blocked the source IPs completely, added access restrictions to the API, engaged an external security investigation firm, reported to the Personal Information Protection Commission and police, emailed affected people, temporarily stopped point use by verbal member number or phone number at stores, and forced an app update. A mechanism was also deployed so that even a misused API key cannot access the API outside a specific environment.',
    },
    takeaway: {
      ja: 'API 認証キーは漏えいを前提に、利用元の制限・条件付きアクセス・失効手順を設計する。退会者情報の保持期間と削除方針も事前に決める。',
      en: 'Assume API authentication keys can leak: design caller restrictions, conditional access and revocation procedures. Decide retention periods and deletion policies for withdrawn members in advance.',
    },
    primaryLesson: 'cloud-iam',
    relatedLessons: ['session-idor', 'defense-in-depth'],
    lessonRelations: {
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: 'API 認証キーの不正利用で会員情報が取得された。クラウドの認証情報管理と権限設計を学ぶ。',
          en: 'Member information was obtained through misuse of an API authentication key. It illustrates cloud credential management and authorisation design.',
        },
      },
      'session-idor': {
        type: 'learning',
        reason: {
          ja: '会員情報取得 API の認可と認証キーの扱いが、情報取得の可否を分けた。認可の不備を学ぶ。',
          en: 'Authorisation and API key handling determined whether member information could be retrieved. It illustrates authorisation flaws.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'キー失効・IP 遮断・アクセス制限・監視を組み合わせた対応の例。',
          en: 'An example of combining key revocation, IP blocking, access restrictions and monitoring.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['yojiya-2026-11'],
    timeline: [
      { date: '2026-11-07', ja: '会員情報取得 API への不正アクセスを確認', en: 'Unauthorised access to the member information API confirmed' },
      { date: '2026-11-09', ja: '第 1 報を公表', en: 'First report published' },
      { date: '2026-12-03', ja: '第 2 報を公表（退会者情報の扱いと削除方針）', en: 'Second report published (withdrawn-member data and deletion policy)' },
      { date: '2026-12-08', ja: '更新情報を公表', en: 'Update published' },
    ],
    sources: [
      {
        publisher: '株式会社よーじや',
        title: '会員情報取得 API への不正アクセスに関するお知らせ（第二報）',
        date: '2026-12-08',
        url: 'https://www.yojiya.co.jp/261109-01',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'toyota-2023-05',
    organization: 'トヨタ自動車株式会社',
    organizationEn: 'Toyota Motor Corporation',
    role: 'victim',
    kind: 'cloud',
    occurredOn: '2015-02-09',
    detectedOn: '2023-05-12',
    disclosedOn: '2023-05-31',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'クラウド環境に誤って公開されていた車両データ。約 215 万台分（車両の ID、車台番号、位置情報、走行時間など）。',
      en: 'Vehicle data mistakenly exposed in a cloud environment. About 2.15 million vehicles (vehicle IDs, chassis numbers, location information, driving times and so on).',
    },
    confirmed: {
      ja: '2015 年 2 月 9 日から 2023 年 5 月 12 日まで、クラウド環境のデータが誤って公開されていたこと。2023 年 5 月 12 日に発見し、同日中に公開を停止したこと。2023 年 5 月 31 日に公表したこと。',
      en: 'Data in a cloud environment was mistakenly exposed from 9 February 2015 to 12 May 2023. It was discovered on 12 May 2023 and exposure was stopped the same day. It was disclosed on 31 May 2023.',
    },
    unknown: {
      ja: '第三者によるアクセスの有無は確認されていない。',
      en: 'No third-party access has been confirmed.',
    },
    cause: {
      ja: 'クラウド環境の設定ミスによる誤公開。',
      en: 'Misconfiguration in a cloud environment caused the exposure.',
    },
    response: {
      ja: '公開の停止、調査、再発防止。',
      en: 'Stopped the exposure, investigated and planned preventive measures.',
    },
    takeaway: {
      ja: 'クラウドの設定ミスは、長期間にわたってデータを公開し得る。公開範囲の設定レビューと、定期的な設定監査を行う。',
      en: 'A cloud misconfiguration can expose data for a long time. Review visibility settings and audit configurations regularly.',
    },
    primaryLesson: 'cloud-iam',
    relatedLessons: ['defense-in-depth', 'logging-monitoring'],
    lessonRelations: {
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: 'クラウド環境の設定ミスで車両データが長期間公開された。クラウドの設定と権限管理を学ぶ。',
          en: 'A cloud misconfiguration exposed vehicle data for a long period. It illustrates cloud configuration and permission management.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '公開停止・調査・再発防止を組み合わせる例。',
          en: 'An example of combining stopping exposure, investigation and prevention.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '2015 年から 2023 年まで公開が続いた。設定監査と監視の重要性を学ぶ。',
          en: 'The exposure continued from 2015 to 2023. It illustrates the importance of configuration audits and monitoring.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['toyota-2023-05'],
    timeline: [
      { date: '2015-02-09', ja: 'クラウド環境でデータが誤って公開され始める', en: 'Data mistakenly exposed in cloud environment' },
      { date: '2023-05-12', ja: '発見し、公開を停止', en: 'Discovered and exposure stopped' },
      { date: '2023-05-31', ja: '公表', en: 'Disclosed' },
    ],
    sources: [
      {
        publisher: 'トヨタ自動車株式会社',
        title: 'クラウド環境における車両データの取扱いに関するお詫びとお知らせ',
        date: '2023-05-31',
        url: 'https://global.toyota/jp/newsroom/corporate/39241571.html',
        kind: 'primary',
      },
    ],
  },
];
