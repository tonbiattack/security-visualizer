import type { IncidentDiagram } from './incidentDiagrams.ts';

const ARARA_SOURCE = 'https://tdnet-pdf.kabutan.jp/20261106/140120261106568143.pdf';
const ARARA_SOURCE_2 =
  'https://ismg-cdn.nyc3.cdn.digitaloceanspaces.com/asset_files/external/arara20261102.pdf';
const YOJIYA_SOURCE = 'https://www.yojiya.co.jp/261109-01';
const SAGAWA_TRACKING_SOURCE = 'https://www2.sagawa-exp.co.jp/information/detail/430/';
const DIGITAL_AGENCY_SOURCE = 'https://digital.go.jp/press/a966ee61-478c-4194-8f13-f97599fae986';
const BANDAI_SOURCE_1 = 'https://bandai-a.akamaihd.net/corp/press/100001496525137.pdf';
const BANDAI_SOURCE_2 = 'https://bandai-a.akamaihd.net/corp/press/100001500720464.pdf';

/**
 * 追加事故（#100）のうち、公開資料から構成要素と関係を確認できる 5 件の図解。
 * 実在事故の図に教材用の仮想モデルは入れない。未確認の点は unknown として残す。
 */
export const EXTRA_INCIDENT_DIAGRAMS: Record<string, IncidentDiagram> = {
  'arara-2026-11': {
    title: {
      ja: 'アララのメール配信サービス不正アクセス（2026-10）',
      en: 'ARARA email delivery service incident (October 2026)',
    },
    summary: {
      ja: 'メール配信サービスの環境が第三者により不正利用され、契約企業をかたる不審メールの送信につながった構成です。',
      en: 'A structure in which a third party misused environments of an email delivery service, leading to suspicious emails impersonating contracting companies.',
    },
    layers: [
      { id: 'origin', label: { ja: '配信の委託元', en: 'Companies on whose behalf mail is sent' }, nodeIds: ['customer'] },
      { id: 'vendor', label: { ja: 'アララの配信環境', en: 'ARARA delivery environments' }, nodeIds: ['service', 'shared-env', 'other-env'] },
      { id: 'misuse', label: { ja: '不正利用と影響', en: 'Misuse and impact' }, nodeIds: ['attacker', 'emails'] },
      { id: 'unknown', label: { ja: '不明', en: 'Unknown' }, nodeIds: ['scope'] },
    ],
    nodes: [
      {
        id: 'customer',
        label: { ja: '契約企業', en: 'Contracting company' },
        detail: {
          ja: 'アララメッセージで自社の顧客へメールを配信する企業。',
          en: 'A company that delivers email to its own customers through ARARA Message.',
        },
        kind: 'actor',
        evidence: 'read',
        sourceUrls: [ARARA_SOURCE],
      },
      {
        id: 'service',
        label: { ja: 'アララメッセージ', en: 'ARARA Message' },
        detail: {
          ja: 'メール配信サービス。2026 年 10 月 28 日 3 時 59 分頃から不正利用（不審メールの送信）が始まり、同日 7 時に外部アクセスを停止しました。',
          en: 'Email delivery service. Misuse (sending suspicious emails) began around 03:59 on 28 October 2026, and external access was stopped at 07:00 that day.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE_2, ARARA_SOURCE],
      },
      {
        id: 'shared-env',
        label: { ja: '共用環境', en: 'Shared environment' },
        detail: {
          ja: '第 1 報で公表された環境。メールアドレス 2,842,400 件が含まれました。',
          en: 'The environment named in the first report. It contained 2,842,400 email addresses.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE_2, ARARA_SOURCE],
      },
      {
        id: 'other-env',
        label: { ja: '別のクラウド環境', en: 'Another cloud environment' },
        detail: {
          ja: '第 3 報で判明した環境。2026 年 10 月 30 日に不正利用を確認し通信を遮断、10 月 31 日にサービスを全面停止しました。',
          en: 'The environment found in the third report. Misuse was found on 30 October 2026 and its communication was blocked; the service was fully stopped on 31 October.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE],
      },
      {
        id: 'attacker',
        label: { ja: '第三者（攻撃者）', en: 'Third party (attacker)' },
        detail: {
          ja: '外部から不正アクセスし、メール配信の不正利用を行ったと公表されています。',
          en: 'Published as having gained unauthorised external access and misused email delivery.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE_2, ARARA_SOURCE],
      },
      {
        id: 'emails',
        label: { ja: '契約企業を装う不審メール', en: 'Suspicious emails impersonating contracting companies' },
        detail: {
          ja: '2026 年 10 月 28 日から 30 日にかけて、クレジットカード会社など契約企業を装う不審メールが送信されました。',
          en: 'From 28 to 30 October 2026, suspicious emails impersonating contracting companies such as credit card companies were sent.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE_2, ARARA_SOURCE],
      },
      {
        id: 'scope',
        label: { ja: '侵入経路・影響範囲の最終確定', en: 'Detailed intrusion path and final scope' },
        detail: {
          ja: '侵入経路の詳細、攻撃者の特定、影響範囲の最終確定は調査中です。',
          en: 'The detailed intrusion path, attacker identity and final scope remain under investigation.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    links: [
      {
        from: 'customer',
        to: 'service',
        label: { ja: '顧客へのメール配信を委託', en: 'Entrusts customer mail delivery' },
        evidence: 'read',
        sourceUrls: [ARARA_SOURCE],
        boundary: true,
      },
      {
        from: 'attacker',
        to: 'shared-env',
        label: { ja: '不正アクセス', en: 'Unauthorised access' },
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE_2],
        boundary: true,
      },
      {
        from: 'attacker',
        to: 'other-env',
        label: { ja: '不正アクセス', en: 'Unauthorised access' },
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE],
        boundary: true,
      },
      {
        from: 'service',
        to: 'emails',
        label: { ja: '不正利用により送信', en: 'Sent through misuse' },
        evidence: 'confirmed',
        sourceUrls: [ARARA_SOURCE_2, ARARA_SOURCE],
      },
      {
        from: 'attacker',
        to: 'scope',
        label: { ja: '詳細は調査中', en: 'Details under investigation' },
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    impact: {
      ja: '本サービス経由で 78,102,937 件、共用環境で 2,842,400 件、別のクラウド環境で 3,249,492 件のメールアドレス（区分間の重複を除く、人数ではない）。契約企業によっては氏名等の会員情報も含まれます。',
      en: '78,102,937 email addresses through the service, 2,842,400 in the shared environment and 3,249,492 in another cloud environment (deduplicated across categories; not a count of people). Depending on the contracting company, names and other member information were also included.',
    },
    unknown: {
      ja: '侵入経路の詳細、攻撃者の特定、影響範囲の最終確定。サービス再開時期は未定です。',
      en: 'The detailed intrusion path, attacker identity and final scope remain under investigation. The restart date is undecided.',
    },
  },
  'yojiya-2026-11': {
    title: {
      ja: 'よーじやの会員情報取得 API への不正アクセス（2026-11）',
      en: 'Yojiya member-information API incident (November 2026)',
    },
    summary: {
      ja: '会員情報取得 API が外部から不正アクセスされ、API 認証キーの不正利用により会員情報の一部が取得された構成です。',
      en: 'A structure in which the member-information API was accessed without authorisation from outside and part of the member data was obtained through misuse of an API authentication key.',
    },
    layers: [
      { id: 'actors', label: { ja: '関与する主体', en: 'Actors' }, nodeIds: ['attacker', 'unknown-key'] },
      { id: 'company', label: { ja: 'よーじやの環境', en: 'Yojiya environment' }, nodeIds: ['api', 'members'] },
      { id: 'impact', label: { ja: '取得された情報', en: 'Obtained information' }, nodeIds: ['obtained'] },
    ],
    nodes: [
      {
        id: 'attacker',
        label: { ja: '第三者（攻撃者）', en: 'Third party (attacker)' },
        detail: {
          ja: '2026 年 11 月 7 日未明に会員情報取得 API へ外部から不正アクセスしました。',
          en: 'Accessed the member-information API from outside in the early hours of 7 November 2026.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
      },
      {
        id: 'unknown-key',
        label: { ja: 'API 認証キーの流出経路', en: 'How the API authentication key leaked' },
        detail: {
          ja: 'API 認証キーが流出した具体的な経路は調査中です。',
          en: 'The specific route by which the API authentication key leaked remains under investigation.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
      {
        id: 'api',
        label: { ja: '会員情報取得 API', en: 'Member-information API' },
        detail: {
          ja: '会員情報を取得する API。API 認証キーの不正利用が原因とみられています。',
          en: 'API that retrieves member information. Misuse of an API authentication key is believed to be the cause.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
      },
      {
        id: 'members',
        label: { ja: '会員情報', en: 'Member information' },
        detail: {
          ja: '氏名、フリガナ、住所、電話番号、生年月日、性別、メールアドレス、会員番号等、購買統計情報。決済情報とログインパスワードは保持していません。',
          en: 'Names, phonetic readings, addresses, phone numbers, dates of birth, sex, email addresses, member numbers and purchase statistics. Payment card data and login passwords were not stored.',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
      },
      {
        id: 'obtained',
        label: { ja: '取得された会員情報', en: 'Obtained member information' },
        detail: {
          ja: '確認済み 131,557 名、潜在的 134,344 名。退会済みの一部も含まれます。',
          en: '131,557 confirmed and up to 134,344 potentially affected people, including some who had already withdrawn.',
        },
        kind: 'impact',
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
      },
    ],
    links: [
      {
        from: 'attacker',
        to: 'api',
        label: { ja: '外部から不正アクセス', en: 'Unauthorised external access' },
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
        boundary: true,
      },
      {
        from: 'unknown-key',
        to: 'api',
        label: { ja: '認証キーの流出経路は不明', en: 'Key leak route unknown' },
        evidence: 'unknown',
        sourceUrls: [],
      },
      {
        from: 'api',
        to: 'members',
        label: { ja: '会員情報を取得', en: 'Retrieves member information' },
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
      },
      {
        from: 'api',
        to: 'obtained',
        label: { ja: '一部が取得された', en: 'Part of it was obtained' },
        evidence: 'confirmed',
        sourceUrls: [YOJIYA_SOURCE],
      },
    ],
    impact: {
      ja: '会員情報の一部。確認済み 131,557 名、潜在的 134,344 名。氏名・住所・電話番号・生年月日・メールアドレス・会員番号等の会員情報と購買統計情報。カード情報等の決済情報・ログインパスワードは保持していないと公表されています。',
      en: 'Part of the member information: 131,557 confirmed and up to 134,344 potentially affected people, including names, addresses, phone numbers, dates of birth, email addresses, member numbers and purchase statistics. Payment card data and login passwords were not stored, per the disclosure.',
    },
    unknown: {
      ja: 'API 認証キーが流出した具体的な経路は調査中です。',
      en: 'The specific route by which the API authentication key leaked remains under investigation.',
    },
  },

  'sagawa-tracking-2026-09': {
    title: {
      ja: '佐川急便のお荷物問い合わせサービスへの不正アクセス（2026-09）',
      en: 'Sagawa Express parcel-inquiry service incident (September 2026)',
    },
    summary: {
      ja: 'お荷物問い合わせサービスへの第三者による不正アクセスにより、送り状データや会員情報が影響を受けた可能性がある構成です。',
      en: 'A structure in which unauthorised third-party access to the parcel inquiry service may have affected waybill data and member information.',
    },
    layers: [
      { id: 'service', label: { ja: 'サービスとデータ', en: 'Service and data' }, nodeIds: ['inquiry', 'waybill', 'member'] },
      { id: 'actors', label: { ja: '関与する主体', en: 'Actors' }, nodeIds: ['attacker', 'unknown-path'] },
    ],
    nodes: [
      {
        id: 'inquiry',
        label: { ja: 'お荷物問い合わせサービス', en: 'Parcel inquiry service' },
        detail: {
          ja: '2026 年 9 月 30 日に不正アクセスを確認し、一部アクセス制限を行い調査を開始しました。10 月 1 日に個人情報流出の可能性を公表し、10 月 23 日にサービスを再開しました。',
          en: 'Unauthorised access was confirmed on 30 September 2026, access was partially restricted and an investigation began. A possible personal-data leak was disclosed on 1 October, and the service resumed on 23 October.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
      },
      {
        id: 'waybill',
        label: { ja: '送り状データ・契約者情報', en: 'Waybill and contract customer data' },
        detail: {
          ja: '送り状データ（依頼主・配送先の氏名、住所、電話番号）、運賃契約者の契約者情報（氏名、住所、電話番号）。',
          en: 'Waybill data (names, addresses and phone numbers of senders and recipients) and contract customer information (names, addresses and phone numbers).',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
      },
      {
        id: 'member',
        label: { ja: 'スマートクラブ会員情報', en: 'Smart Club member information' },
        detail: {
          ja: '氏名、住所、電話番号、メールアドレス、会員ID。',
          en: 'Names, addresses, phone numbers, email addresses and member IDs.',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
      },
      {
        id: 'attacker',
        label: { ja: '第三者（攻撃者）', en: 'Third party (attacker)' },
        detail: { ja: '第三者による不正アクセスと公表されています。', en: 'Published as unauthorised access by a third party.', },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
      },
      {
        id: 'unknown-path',
        label: { ja: '侵入経路・悪用の有無', en: 'Intrusion path and misuse' },
        detail: {
          ja: '侵入経路、最終的な件数（名寄せ後）、悪用の有無は調査中です。',
          en: 'The intrusion path, the final deduplicated count and whether the data was misused remain under investigation.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    links: [
      {
        from: 'attacker',
        to: 'inquiry',
        label: { ja: '不正アクセス', en: 'Unauthorised access' },
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
        boundary: true,
      },
      {
        from: 'inquiry',
        to: 'waybill',
        label: { ja: '参照する', en: 'References' },
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
      },
      {
        from: 'inquiry',
        to: 'member',
        label: { ja: '参照する', en: 'References' },
        evidence: 'confirmed',
        sourceUrls: [SAGAWA_TRACKING_SOURCE],
      },
      {
        from: 'attacker',
        to: 'unknown-path',
        label: { ja: '詳細は調査中', en: 'Details under investigation' },
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    impact: {
      ja: '最大約 5,323 万件（同一人物の重複を含む）。送り状データ、運賃契約者の契約者情報、スマートクラブ会員情報。クレジットカード情報・パスワードは含まれないと公表されています。',
      en: 'Up to about 53.23 million records (including duplicates of the same person): waybill data, contract customer information and Smart Club member information. Credit card data and passwords were not included, per the disclosure.',
    },
    unknown: {
      ja: '流出した可能性のある個人情報の最終的な件数（名寄せ後）、侵入経路、悪用の有無は調査中です。',
      en: 'The final deduplicated number of potentially leaked records after deduplication, the intrusion path and whether the data was misused remain under investigation.',
    },
  },

  'digital-agency-gss-files-2026-11': {
    title: {
      ja: 'デジタル庁 GSS ファイル共有サービスの不正アクセス（2026-11）',
      en: 'Digital Agency GSS file-sharing service incident (November 2026)',
    },
    summary: {
      ja: 'GSS のファイル共有サービスで、正規の共有相手先以外からのファイルアクセスの可能性が検知された構成です。',
      en: 'A structure in which the GSS file-sharing service detected possible file access from outside the authorised sharing partners.',
    },
    layers: [
      { id: 'agency', label: { ja: 'デジタル庁の環境', en: 'Digital Agency environment' }, nodeIds: ['gss', 'files'] },
      { id: 'actors', label: { ja: '関与する主体', en: 'Actors' }, nodeIds: ['attacker', 'unknown'] },
    ],
    nodes: [
      {
        id: 'gss',
        label: { ja: 'GSS ファイル共有サービス', en: 'GSS file-sharing service' },
        detail: {
          ja: '2026 年 11 月 12 日に正規の共有相手先以外からのファイルアクセスの可能性を検知し、サービスを停止しました。',
          en: 'On 12 November 2026, possible file access from outside the authorised sharing partners was detected and the service was stopped.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [DIGITAL_AGENCY_SOURCE],
      },
      {
        id: 'files',
        label: { ja: 'GSS 上のファイル', en: 'Files on GSS' },
        detail: {
          ja: '個人情報が含まれている可能性のあるファイル。2026 年 7 月 30 日から 11 月 12 日の間にアクセスがあったことを確認しています。',
          en: 'Files that may contain personal information. Access was confirmed to have occurred between 30 July and 12 November 2026.',
        },
        kind: 'data',
        evidence: 'confirmed',
        sourceUrls: [DIGITAL_AGENCY_SOURCE],
      },
      {
        id: 'attacker',
        label: { ja: '正規Juniorの共有相手先以外のアクセス', en: 'Access from outside the authorised sharing partners' },
        detail: {
          ja: '正規の共有相手先以外からのファイルアクセスの可能性が検知されました。',
          en: 'Possible file access from outside the authorised sharing partners was detected.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [DIGITAL_AGENCY_SOURCE],
      },
      {
        id: 'unknown',
        label: { ja: 'アクセス主体・影響範囲', en: 'Actor and scope of impact' },
        detail: {
          ja: 'アクセスされたファイルの詳細、漏えい件数・範囲、アクセス主体は調査中です。',
          en: 'The details of the files accessed, the number and scope of any leak and the actor remain under investigation.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    links: [
      {
        from: 'attacker',
        to: 'files',
        label: { ja: 'ファイルにアクセスした可能性', en: 'Possible access to files' },
        evidence: 'confirmed',
        sourceUrls: [DIGITAL_AGENCY_SOURCE],
        boundary: true,
      },
      {
        from: 'gss',
        to: 'files',
        label: { ja: 'ファイルを共有', en: 'Shares files' },
        evidence: 'confirmed',
        sourceUrls: [DIGITAL_AGENCY_SOURCE],
      },
      {
        from: 'attacker',
        to: 'unknown',
        label: { ja: '詳細は調査中', en: 'Details under investigation' },
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    impact: {
      ja: 'GSS のファイル共有サービス上のファイルの一部。個人情報が含まれている可能性がありますが、件数・範囲は調査中です。',
      en: 'Some files on the GSS file-sharing service. They may contain personal information, but the number and scope are under investigation.',
    },
    unknown: {
      ja: 'アクセスされたファイルの詳細、漏えい件数・範囲、アクセス主体は調査中です。',
      en: 'The details of the accessed files, the number and scope of the leak and the actor remain under investigation.',
    },
  },

  'bandai-logipal-2026-10': {
    title: {
      ja: 'バンダイロジパルの物流システム不正アクセス（2026-10）',
      en: 'Bandai Logipal logistics-system incident (October 2026)',
    },
    summary: {
      ja: '物流委託先の配送情報サーバーで不正アクセスの疑いのある痕跡が確認され、出荷システムが一時停止された構成です。',
      en: 'A structure in which traces of suspected unauthorised access were found on a logistics vendor’s delivery-information server and the shipping system was suspended.',
    },
    layers: [
      { id: 'vendor', label: { ja: 'バンダイロジパルの環境', en: 'Bandai Logipal environment' }, nodeIds: ['delivery', 'shipping'] },
      { id: 'data', label: { ja: '情報', en: 'Information' }, nodeIds: ['delivery-info'] },
      { id: 'actors', label: { ja: '関与する主体', en: 'Actors' }, nodeIds: ['attacker', 'unknown'] },
    ],
    nodes: [
      {
        id: 'delivery',
        label: { ja: '配送情報サーバー', en: 'Delivery-information server' },
        detail: {
          ja: '不正アクセスの疑いのある痕跡が確認されたサーバー。2026 年 10 月 22 日の対策本部設置後に停止されました。',
          en: 'The server on which traces of suspected unauthorised access were found. It was stopped after the response team was set up on 22 October 2026.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [BANDAI_SOURCE_1, BANDAI_SOURCE_2],
      },
      {
        id: 'shipping',
        label: { ja: '出荷システム', en: 'Shipping system' },
        detail: {
          ja: '2026 年 10 月 24 日から 28 日にかけて一時停止しました。',
          en: 'Suspended from 24 to 28 October 2026.',
        },
        kind: 'system',
        evidence: 'confirmed',
        sourceUrls: [BANDAI_SOURCE_2],
      },
      {
        id: 'delivery-info',
        label: { ja: '配送情報', en: 'Delivery information' },
        detail: {
          ja: 'BANDAI SPIRITS の「一番くじ ONLINE」「一番くじ倶楽部」の配送情報（氏名・住所・電話番号）の一部。クレジットカード情報は含まれません。',
          en: 'Some delivery information (names, addresses and phone numbers) for BANDAI SPIRITS’s Ichiban Kuji ONLINE and Ichiban Kuji Club. Credit card data was not included.',
        },
        kind: 'data',
        evidence: 'read',
        sourceUrls: [BANDAI_SOURCE_1, BANDAI_SOURCE_2],
      },
      {
        id: 'attacker',
        label: { ja: '第三者（攻撃者）', en: 'Third party (attacker)' },
        detail: {
          ja: '第三者による物流システムへの不正アクセスとされています。',
          en: 'Described as unauthorised access by a third party to the logistics system.',
        },
        kind: 'actor',
        evidence: 'confirmed',
        sourceUrls: [BANDAI_SOURCE_2],
      },
      {
        id: 'unknown',
        label: { ja: '侵入経路・件数・範囲', en: 'Intrusion path, count and scope' },
        detail: {
          ja: '漏えいした個人情報の件数・範囲、侵入経路は調査中です。',
          en: 'The number and scope of leaked personal information and the intrusion path remain under investigation.',
        },
        kind: 'unknown',
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    links: [
      {
        from: 'attacker',
        to: 'delivery',
        label: { ja: '不正アクセス', en: 'Unauthorised access' },
        evidence: 'confirmed',
        sourceUrls: [BANDAI_SOURCE_2],
        boundary: true,
      },
      {
        from: 'delivery',
        to: 'delivery-info',
        label: { ja: '配送情報を保持', en: 'Holds delivery information' },
        evidence: 'read',
        sourceUrls: [BANDAI_SOURCE_1, BANDAI_SOURCE_2],
      },
      {
        from: 'shipping',
        to: 'delivery-info',
        label: { ja: '出荷に使用', en: 'Used for shipping' },
        evidence: 'read',
        sourceUrls: [BANDAI_SOURCE_2],
      },
      {
        from: 'attacker',
        to: 'unknown',
        label: { ja: '詳細は調査中', en: 'Details under investigation' },
        evidence: 'unknown',
        sourceUrls: [],
      },
    ],
    impact: {
      ja: 'BANDAI SPIRITS の「一番くじ ONLINE」「一番くじ倶楽部」の配送情報（氏名・住所・電話番号）の一部。件数・範囲は調査中。クレジットカード情報は含まれず、不正使用は確認されていません。',
      en: 'Some delivery information (names, addresses and phone numbers) for BANDAI SPIRITS’s Ichiban Kuji ONLINE and Ichiban Kuji Club. The count and scope are under investigation. Credit card data was not included and no fraudulent use has been confirmed.',
    },
    unknown: {
      ja: '漏えいした個人情報の件数・範囲、侵入経路は調査中です。',
      en: 'The number and scope of leaked personal information and the intrusion path remain under investigation.',
    },
  },
};
