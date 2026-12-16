/**
 * 歴史的な実在事故レコード（Issue #101）。
 *
 * 直近の事故（cases.ts / casesExtra.ts）とは重複しない、過去の代表的な事故を
 * 年代別に追加する。公表当時の一次資料で確認できた事実だけを記録し、
 * 後年の調査・訂正は出典の種類（一次/二次）と `unknown` で区別する。
 */

import type { RealIncident } from './cases.ts';
import { INCIDENT_LESSON_TAG_LINKS } from './incidentLessonTags.ts';

export const HISTORY_INCIDENTS: RealIncident[] = [
  {
    id: 'target-2013',
    organization: 'ターゲット（Target Corporation）',
    organizationEn: 'Target Corporation',
    role: 'victim',
    kind: 'supply-chain',
    occurredOn: '2013-11-27',
    disclosedOn: '2013-12-19',
    lastChecked: '2026-12-16',
    affected: {
      ja: '約 4,000 万件のクレジット・デビットカードアカウント（2013 年 11 月 27 日〜12 月 15 日）。2014 年 1 月 10 日の追加発表で、カード情報とは別に最大 7,000 万人分の氏名・郵便住所・電話番号・メールアドレスが取得されたと公表。',
      en: 'About 40 million credit and debit card accounts (27 November to 15 December 2013). A further disclosure on 10 January 2014 said that, separately from the card data, names, mailing addresses, phone numbers or email addresses for up to 70 million individuals had been taken.',
    },
    confirmed: {
      ja: '2013 年 12 月 19 日に米国店舗での決済カードデータへの不正アクセスを確認したと公表。2014 年 1 月 10 日に、カード情報とは別に最大 7,000 万人分の氏名・住所・電話・メールが取得されたと追加公表。',
      en: 'On 19 December 2013 Target confirmed unauthorised access to payment card data in its US stores. On 10 January 2014 it added that names, addresses, phone numbers or email addresses for up to 70 million people had been taken separately from the card data.',
    },
    unknown: {
      ja: '侵入経路・原因は公表時点で不明。後年の米上院報告では、第三者ベンダーの認証情報を経由したアクセスと分析されている（二次資料）。',
      en: 'The intrusion path and cause were not published at the time. A later US Senate report analyses the access as having come through a third-party vendor’s credentials (secondary source).',
    },
    cause: {
      ja: '不正アクセス。公表時点では具体的な侵入経路は不明。',
      en: 'Unauthorised access. The specific intrusion path was not published at the time.',
    },
    response: {
      ja: '当局・金融機関への通報、第三者フォレンジック調査、対象者への連絡、1 年間の無料クレジットモニタリング提供。',
      en: 'Notified authorities and financial institutions, commissioned a third-party forensic investigation, contacted affected people and offered one year of free credit monitoring.',
    },
    takeaway: {
      ja: 'カード情報を扱うシステムは、第三者ベンダーの認証情報も含めて権限を分離し、監視する。',
      en: 'For systems that handle card data, separate and monitor third-party vendor credentials as well as internal access.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['defense-in-depth', 'logging-monitoring'],
    lessonRelations: {
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '後年の米上院報告では第三者ベンダーの認証情報を経由したアクセスと分析されている。委託先の権限管理を学ぶ材料になる（二次資料に基づく）。',
          en: 'A later US Senate report analyses the access as coming through a third-party vendor’s credentials. It is a learning example for managing vendor access (based on a secondary source).',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'カード情報の保護、ネットワーク分離、監視を組み合わせる多層防御の例。',
          en: 'An example of layered defense combining card-data protection, network segmentation and monitoring.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '不正アクセスの検知と調査に時間がかかった。監視とログの有効性を点検する学習材料。',
          en: 'Detection and investigation took time. It is a learning example for checking the effectiveness of monitoring and logs.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['target-2013'],
    timeline: [
      { date: '2013-11-27', ja: 'カード情報への不正アクセスが始まったとされる期間の開始', en: 'Start of the period in which card data was accessed' },
      { date: '2013-12-15', ja: 'カード情報への不正アクセス期間の終了', en: 'End of the card-data access period' },
      { date: '2013-12-19', ja: '不正アクセスを確認したと公表', en: 'Disclosed the unauthorised access' },
      { date: '2014-01-10', ja: '最大 7,000 万人分の個人情報取得を追加公表', en: 'Added that personal data for up to 70 million people was taken' },
    ],
    sources: [
      {
        publisher: 'Target Corporation',
        title: 'Target Confirms Unauthorized Access to Payment Card Data in U.S. Stores',
        date: '2013-12-19',
        url: 'https://corporate.target.com/press/release/2013/12/target-confirms-unauthorized-access-to-payment-card-data-in-u-s-stores',
        kind: 'primary',
      },
      {
        publisher: 'Target Corporation',
        title: 'Target Provides Update on Data Breach and Financial Performance',
        date: '2014-01-10',
        url: 'https://corporate.target.com/press/release/2014/01/target-provides-update-on-data-breach-and-financial-performance',
        kind: 'primary',
      },
      {
        publisher: 'U.S. Senate Committee on Commerce, Science, and Transportation',
        title: 'A “Kill Chain” Analysis of the 2013 Target Data Breach',
        date: '2014-03-25',
        url: 'https://www.commerce.senate.gov/wp-content/uploads/media/doc/2014%200325%20Target%20Kill%20Chain%20Analysis.pdf',
        kind: 'secondary',
      },
    ],
  },
  {
    id: 'marriott-2018',
    organization: 'マリオット・インターナショナル（Marriott International）',
    organizationEn: 'Marriott International, Inc.',
    role: 'victim',
    kind: 'web',
    detectedOn: '2018-09-08',
    disclosedOn: '2018-11-30',
    lastChecked: '2026-12-16',
    affected: {
      ja: '最大 5 億人（Starwood 予約データベース）。氏名、住所、メールアドレス、電話番号、パスポート番号、生年月日、到着・出発日、決済カード番号など。決済カード番号と一部のパスポート番号は AES-128 で暗号化されていた。',
      en: 'Up to 500 million guests (Starwood reservation database). Names, addresses, email addresses, phone numbers, passport numbers, dates of birth, arrival and departure dates, payment card numbers and more. Payment card numbers and some passport numbers were encrypted with AES-128.',
    },
    confirmed: {
      ja: '2018 年 9 月 8 日に内部セキュリティツールが Starwood 予約データベースへのアクセス試行を検知。2018 年 11 月 19 日に不正アクセスを確認し、データの復号により Starwood 予約データベースの情報と判明。2018 年 11 月 30 日に公表。',
      en: 'On 8 September 2018 an internal security tool alerted Marriott to an attempt to access the Starwood guest reservation database in the US. On 19 November 2018 Marriott confirmed unauthorised access and, after decrypting the data, determined it came from the Starwood reservation database. It disclosed the incident on 30 November 2018.',
    },
    unknown: {
      ja: '不正アクセスの開始時期・侵入経路・攻撃者の特定は公表時点で調査中。',
      en: 'The start of the unauthorised access, the intrusion path and the attacker’s identity were under investigation at the time of disclosure.',
    },
    cause: {
      ja: 'Starwood 予約データベースへの不正アクセス。',
      en: 'Unauthorised access to the Starwood guest reservation database.',
    },
    response: {
      ja: 'データベースの暗号化、調査、対象者への通知、無料の ID 保護サービス提供、Starwood システムの廃止とセキュリティ強化。',
      en: 'Encrypted the database, investigated, notified affected guests, offered free identity-protection services, and moved to phase out Starwood systems and strengthen security.',
    },
    takeaway: {
      ja: '買収したシステムも自社の監視・暗号化・アクセス制御の対象に含める。',
      en: 'Bring acquired systems under your own monitoring, encryption and access controls.',
    },
    primaryLesson: 'logging-monitoring',
    relatedLessons: ['defense-in-depth', 'cloud-iam'],
    lessonRelations: {
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '内部セキュリティツールのアラートから確認までに時間がかかった。検知と調査の体制を点検する学習材料。',
          en: 'It took time from the internal security tool alert to confirmation. It is a learning example for reviewing detection and investigation.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '暗号化・アクセス制御・監視を組み合わせる多層防御の例。',
          en: 'Encryption, access control and monitoring are combined in a layered approach.',
        },
      },
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: '予約データベースへのアクセス権限を最小化する学習材料。',
          en: 'It is a learning example for minimising access to the reservation database.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['marriott-2018'],
    timeline: [
      { date: '2018-09-08', ja: '内部セキュリティツールがアクセス試行を検知', en: 'Internal security tool alerted to an access attempt' },
      { date: '2018-11-19', ja: '不正アクセスを確認', en: 'Confirmed unauthorised access' },
      { date: '2018-11-30', ja: '公表', en: 'Disclosed' },
    ],
    sources: [
      {
        publisher: 'Marriott International',
        title: 'Marriott Announces Starwood Guest Reservation Database Security Incident',
        date: '2018-11-30',
        url: 'https://news.marriott.com/news/2018/11/30/marriott-announces-starwood-guest-reservation-database-security-incident',
        kind: 'primary',
      },
      {
        publisher: 'U.S. Federal Trade Commission',
        title: 'Marriott data breach',
        date: '2018-12-01',
        url: 'https://consumer.ftc.gov/consumer-alerts/2018/12/marriott-data-breach',
        kind: 'secondary',
      },
    ],
  },
  {
    id: 'equifax-2017',
    organization: 'エクイファックス（Equifax Inc.）',
    organizationEn: 'Equifax Inc.',
    role: 'victim',
    kind: 'web',
    occurredOn: '2017-05-13',
    detectedOn: '2017-07-29',
    disclosedOn: '2017-09-07',
    lastChecked: '2026-12-16',
    affected: {
      ja: '約 1 億 4,700 万人（米国）。氏名、生年月日、社会保障番号、住所、運転免許証番号など。',
      en: 'About 147 million people (US). Names, dates of birth, Social Security numbers, addresses, driver’s licence numbers and more.',
    },
    confirmed: {
      ja: '2017 年 5 月 13 日に Apache Struts の脆弱性（CVE-2017-5638）を悪用した不正アクセスが始まり、2017 年 7 月 29 日に不正な通信を検知、2017 年 9 月 7 日に公表。FTC は、合理的な保護措置の欠如を主張。',
      en: 'Unauthorised access exploiting the Apache Struts vulnerability (CVE-2017-5638) began on 13 May 2017; suspicious traffic was detected on 29 July 2017 and the breach was disclosed on 7 September 2017. The FTC alleged a failure to take reasonable steps to secure the network.',
    },
    unknown: {
      ja: '当時の公表時点では影響人数は約 1 億 4,300 万人とされ、後に約 1 億 4,700 万人に拡大。',
      en: 'At the time of disclosure the figure was about 143 million people; it later grew to about 147 million.',
    },
    cause: {
      ja: 'Apache Struts の既知の脆弱性（CVE-2017-5638）の未適用。ネットワーク分離・監視の不備。',
      en: 'Failure to patch the known Apache Struts vulnerability (CVE-2017-5638), plus weaknesses in network segmentation and monitoring.',
    },
    response: {
      ja: 'パッチ適用、フォレンジック調査、対象者への通知、和解金（最低 5 億 7,500 万ドル、最大 7 億ドル）と情報セキュリティプログラムの改善。',
      en: 'Patched, investigated, notified affected people, and agreed to a settlement of at least $575 million (up to $700 million) plus improvements to its information-security programme.',
    },
    takeaway: {
      ja: '既知の脆弱性のパッチ適用、ネットワーク分離、監視の有効性を定期的に確認する。',
      en: 'Regularly verify patch application for known vulnerabilities, network segmentation and the effectiveness of monitoring.',
    },
    primaryLesson: 'defense-in-depth',
    relatedLessons: ['dependency-risk', 'logging-monitoring'],
    lessonRelations: {
      'defense-in-depth': {
        type: 'direct',
        reason: {
          ja: '既知の脆弱性の未適用、ネットワーク分離の不備、監視の失効が重なった。多層防御の各層を点検する直接的な教材。',
          en: 'An unpatched known vulnerability, weak network segmentation and an expired monitoring certificate combined. It is a direct example for checking each layer of defense in depth.',
        },
      },
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'Apache Struts という依存コンポーネントの脆弱性が悪用された。依存関係の脆弱性管理を学ぶ学習材料。',
          en: 'A vulnerability in the Apache Struts dependency was exploited. It is a learning example for managing dependency vulnerabilities.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '監視装置の証明書が 19 か月間失効していたため、データ持ち出しを検知できなかった。監視の有効性を点検する学習材料。',
          en: 'The monitoring device’s certificate had been expired for 19 months, so data exfiltration went undetected. It is a learning example for checking monitoring effectiveness.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['equifax-2017'],
    timeline: [
      { date: '2017-05-13', ja: 'Apache Struts の脆弱性を悪用した不正アクセスが始まる', en: 'Unauthorised access exploiting Apache Struts began' },
      { date: '2017-07-29', ja: '不正な通信を検知', en: 'Suspicious traffic detected' },
      { date: '2017-09-07', ja: '公表', en: 'Disclosed' },
      { date: '2019-07-22', ja: 'FTC 等との和解を発表', en: 'Settlement with the FTC and others announced' },
    ],
    sources: [
      {
        publisher: 'U.S. Federal Trade Commission',
        title: 'Equifax to Pay $575 Million as Part of Settlement with FTC, CFPB, and States Related to 2017 Data Breach',
        date: '2019-07-22',
        url: 'https://www.ftc.gov/news-events/news/press-releases/2019/07/equifax-pay-575-million-part-settlement-ftc-cfpb-states-related-2017-data-breach',
        kind: 'primary',
      },
      {
        publisher: 'U.S. House Committee on Oversight and Government Reform',
        title: 'Equifax Report',
        date: '2018-12-10',
        url: 'https://oversight.house.gov/wp-content/uploads/2018/12/Equifax-Report.pdf',
        kind: 'secondary',
      },
      {
        publisher: 'U.S. Government Accountability Office',
        title: 'GAO-18-559, Data Protection: Actions Taken by Equifax and Federal Agencies in Response to the 2017 Breach',
        date: '2018-08-27',
        url: 'https://www.gao.gov/assets/gao-18-559.pdf',
        kind: 'secondary',
      },
    ],
  },
  {
    id: 'capital-one-2019',
    organization: 'キャピタル・ワン（Capital One Financial Corporation）',
    organizationEn: 'Capital One Financial Corporation',
    role: 'victim',
    kind: 'cloud',
    detectedOn: '2019-07-19',
    disclosedOn: '2019-07-29',
    lastChecked: '2026-12-16',
    affected: {
      ja: '約 1 億人（米国・カナダ）。氏名、住所、郵便番号、電話番号、メールアドレス、生年月日、自己申告の収入、信用スコア、口座番号、一部のクレジットカード申請情報。',
      en: 'About 100 million people (US and Canada). Names, addresses, postal codes, phone numbers, email addresses, dates of birth, self-reported income, credit scores, account numbers and some credit-card application data.',
    },
    confirmed: {
      ja: '2019 年 7 月 19 日に不正アクセスを確認、2019 年 7 月 29 日に公表。設定不備の Web アプリケーションファイアウォールを経由した SSRF とされる。',
      en: 'Unauthorised access was confirmed on 19 July 2019 and disclosed on 29 July 2019. It is described as an SSRF through a misconfigured web application firewall.',
    },
    unknown: {
      ja: '当時、攻撃者の特定・侵入経路の詳細は捜査中。',
      en: 'At the time, the attacker’s identity and the detailed intrusion path were under investigation.',
    },
    cause: {
      ja: '設定不備の WAF を経由した SSRF。',
      en: 'SSRF through a misconfigured WAF.',
    },
    response: {
      ja: 'WAF の設定修正、対象者への通知、無料のクレジットモニタリング提供、当局への報告。',
      en: 'Fixed the WAF configuration, notified affected people, offered free credit monitoring and reported to authorities.',
    },
    takeaway: {
      ja: 'クラウドの設定ミス（WAF・IAM）を定期的にレビューし、メタデータへのアクセスを制限する。',
      en: 'Regularly review cloud configuration mistakes (WAF, IAM) and restrict access to metadata.',
    },
    primaryLesson: 'ssrf',
    relatedLessons: ['cloud-iam', 'defense-in-depth'],
    lessonRelations: {
      ssrf: {
        type: 'direct',
        reason: {
          ja: '設定不備の WAF を経由した SSRF とされる。クラウドのメタデータへのアクセス制限を学ぶ直接的な教材。',
          en: 'It is described as an SSRF through a misconfigured WAF. It is a direct example for restricting access to cloud metadata.',
        },
      },
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: 'クラウドの権限設定とメタデータ保護を点検する学習材料。',
          en: 'It is a learning example for reviewing cloud permissions and metadata protection.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'WAF の設定ミスが SSRF につながった。境界防御の設定を多層で確認する学習材料。',
          en: 'A WAF misconfiguration led to SSRF. It is a learning example for checking boundary defenses in multiple layers.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['capital-one-2019'],
    timeline: [
      { date: '2019-07-19', ja: '不正アクセスを確認', en: 'Unauthorised access confirmed' },
      { date: '2019-07-29', ja: '公表', en: 'Disclosed' },
    ],
    sources: [
      {
        publisher: 'Capital One',
        title: 'Facts 2019',
        date: '2019-07-29',
        url: 'https://www.capitalone.com/digital/facts2019/',
        kind: 'primary',
      },
      {
        publisher: 'U.S. Department of Justice',
        title: 'Former Amazon Employee Charged in Capital One Data Breach',
        date: '2019-08-29',
        url: 'https://www.justice.gov/usao-wdwa/pr/former-amazon-employee-charged-hacking-capital-one',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'solarwinds-2020',
    organization: 'ソーラーウィンズ（SolarWinds Corporation）',
    organizationEn: 'SolarWinds Corporation',
    role: 'vendor',
    kind: 'supply-chain',
    detectedOn: '2020-12-13',
    disclosedOn: '2020-12-14',
    lastChecked: '2026-12-16',
    affected: {
      ja: '約 18,000 顧客が Orion 監視製品を導入。侵害された Orion プラットフォームのバージョンを利用していた顧客の一部で、メール等の侵害可能性。',
      en: 'About 18,000 customers had the Orion monitoring products installed. Some customers using compromised versions of the Orion platform may have had email and other data accessed.',
    },
    confirmed: {
      ja: '2020 年 12 月 13 日に SolarWinds が侵害を認識し、12 月 14 日に 8-K で開示。Orion 監視製品に不正なコードが挿入されていた。',
      en: 'SolarWinds became aware of the compromise on 13 December 2020 and disclosed it in an 8-K on 14 December. Malicious code had been inserted into the Orion monitoring products.',
    },
    unknown: {
      ja: '侵害の全容・影響を受けた顧客の範囲は調査中。',
      en: 'The full scope and the set of affected customers were under investigation.',
    },
    cause: {
      ja: 'Orion 製品のビルドプロセスへの不正なコード挿入（サプライチェーン攻撃）。',
      en: 'Malicious code inserted into the Orion product build process (a supply-chain attack).',
    },
    response: {
      ja: '侵害されたバージョンの配布停止、修正版の提供、調査、顧客への通知、当局への報告。',
      en: 'Stopped distributing the compromised versions, provided fixed versions, investigated, notified customers and reported to authorities.',
    },
    takeaway: {
      ja: 'ビルド・配布基盤の完全性を保護し、依存関係の検証と監視を行う。',
      en: 'Protect the integrity of build and distribution systems, and verify and monitor dependencies.',
    },
    primaryLesson: 'software-supply-chain',
    relatedLessons: ['dependency-risk', 'logging-monitoring', 'devsecops-ci'],
    lessonRelations: {
      'software-supply-chain': {
        type: 'direct',
        reason: {
          ja: 'Orion 製品のビルドプロセスに不正なコードが挿入されたサプライチェーン攻撃。ビルド・配布基盤の保護を学ぶ直接的な教材。',
          en: 'A supply-chain attack in which malicious code was inserted into the Orion build process. It is a direct example for protecting build and distribution systems.',
        },
      },
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '監視製品という依存コンポーネントの侵害が、顧客の広範囲に影響した。依存先の侵害を前提にした対策を学ぶ。',
          en: 'A compromise of a monitoring product as a dependency affected a wide range of customers. It is a learning example for defenses that assume a dependency may be compromised.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '監視製品自体が侵害された。監視の信頼境界を点検する学習材料。',
          en: 'The monitoring product itself was compromised. It is a learning example for reviewing the trust boundary of monitoring.',
        },
      },
      'devsecops-ci': {
        type: 'learning',
        reason: {
          ja: 'ビルド・配布のパイプラインの完全性を保護する学習材料。',
          en: 'It is a learning example for protecting the integrity of build and distribution pipelines.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['solarwinds-2020'],
    timeline: [
      { date: '2020-12-13', ja: '侵害を認識', en: 'Became aware of the compromise' },
      { date: '2020-12-14', ja: '8-K で開示', en: 'Disclosed in an 8-K' },
    ],
    sources: [
      {
        publisher: 'SolarWinds Corporation',
        title: 'Form 8-K',
        date: '2020-12-14',
        url: 'https://www.sec.gov/Archives/edgar/data/1739942/000162828020017451/swi-20201214.htm',
        kind: 'primary',
      },
      {
        publisher: 'U.S. Cybersecurity and Infrastructure Security Agency',
        title: 'CISA Issues Emergency Directive 21-01',
        date: '2020-12-13',
        url: 'https://www.cisa.gov/news-events/alerts/2020/12/13/cisa-issues-emergency-directive-21-01',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'colonial-pipeline-2021',
    organization: 'コロニアル・パイプライン（Colonial Pipeline Company）',
    organizationEn: 'Colonial Pipeline Company',
    role: 'victim',
    kind: 'ransomware',
    detectedOn: '2021-05-07',
    disclosedOn: '2021-05-07',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'パイプラインの操業停止（米国東海岸の燃料供給に影響）。個人情報の漏えいは確認されていない。',
      en: 'Pipeline operations were shut down (affecting fuel supply on the US East Coast). No personal data leak was confirmed.',
    },
    confirmed: {
      ja: '2021 年 5 月 7 日にランサムウェア攻撃を認識し、パイプラインの操業を停止。FBI は 2021 年 5 月 10 日に DarkSide ランサムウェアが原因と確認。',
      en: 'On 7 May 2021 the company became aware of a ransomware attack and shut down the pipeline. On 10 May 2021 the FBI confirmed that DarkSide ransomware was responsible.',
    },
    unknown: {
      ja: '攻撃者の特定・侵入経路の詳細は捜査中。',
      en: 'The attacker’s identity and the detailed intrusion path were under investigation.',
    },
    cause: {
      ja: 'DarkSide ランサムウェアによるネットワーク侵害。',
      en: 'A network compromise by DarkSide ransomware.',
    },
    response: {
      ja: 'パイプラインの停止、FBI への通報、復旧作業、身代金の支払い（報道あり）。',
      en: 'Shut down the pipeline, notified the FBI, worked on recovery and (per reports) paid a ransom.',
    },
    takeaway: {
      ja: 'OT と IT の分離、バックアップからの復旧手順、ランサムウェア対策を事前に確認する。',
      en: 'Verify OT/IT separation, recovery procedures from backups and ransomware defenses in advance.',
    },
    primaryLesson: 'ransomware-backup',
    relatedLessons: ['defense-in-depth', 'logging-monitoring', 'zero-trust'],
    lessonRelations: {
      'ransomware-backup': {
        type: 'learning',
        reason: {
          ja: 'ランサムウェア攻撃でパイプラインを停止した。バックアップと復旧手順の事前確認を学ぶ学習材料。',
          en: 'A ransomware attack shut down a pipeline. It is a learning example for checking backups and recovery procedures in advance.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'IT と OT の分離を含む多層防御の例。',
          en: 'An example of layered defense including IT/OT separation.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '侵害の検知と対応を点検する学習材料。',
          en: 'It is a learning example for reviewing detection and response.',
        },
      },
      'zero-trust': {
        type: 'learning',
        reason: {
          ja: 'ネットワーク分離と最小権限を学ぶ学習材料。',
          en: 'It is a learning example for network segmentation and least privilege.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['colonial-pipeline-2021'],
    timeline: [
      { date: '2021-05-07', ja: 'ランサムウェア攻撃を認識しパイプラインを停止', en: 'Became aware of the ransomware attack and shut down the pipeline' },
      { date: '2021-05-10', ja: 'FBI が DarkSide ランサムウェアと確認', en: 'FBI confirmed DarkSide ransomware' },
    ],
    sources: [
      {
        publisher: 'U.S. Federal Bureau of Investigation',
        title: 'FBI Statement on Compromise of Colonial Pipeline Networks',
        date: '2021-05-10',
        url: 'https://www.fbi.gov/news/press-releases/fbi-statement-on-compromise-of-colonial-pipeline-networks',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'moveit-2023',
    organization: 'プログレス・ソフトウェア（Progress Software Corporation）',
    organizationEn: 'Progress Software Corporation',
    role: 'vendor',
    kind: 'supply-chain',
    disclosedOn: '2023-06-15',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'MOVEit Transfer を利用する多数の組織。Cl0p ランサムウェアグループによるデータ窃取。影響組織数・被害者数は多数。',
      en: 'Many organisations using MOVEit Transfer. The Cl0p ransomware group stole data. The number of affected organisations and victims is large.',
    },
    confirmed: {
      ja: '2023 年 6 月 15 日に CISA が MOVEit Transfer の権限昇格脆弱性（CVE-2023-35708）に関するアドバイザリを公開。',
      en: 'On 15 June 2023 CISA published an advisory on the MOVEit Transfer privilege-escalation vulnerability (CVE-2023-35708).',
    },
    unknown: {
      ja: '影響を受けた組織・個人の全容は調査中。',
      en: 'The full scope of affected organisations and individuals was under investigation.',
    },
    cause: {
      ja: 'MOVEit Transfer の脆弱性（CVE-2023-35708）の悪用。',
      en: 'Exploitation of the MOVEit Transfer vulnerability (CVE-2023-35708).',
    },
    response: {
      ja: 'パッチの提供、影響調査、顧客への通知、当局への報告。',
      en: 'Provided patches, investigated the impact, notified customers and reported to authorities.',
    },
    takeaway: {
      ja: 'ファイル転送ソフトウェアの脆弱性管理と、外部公開サービスの監視・パッチ適用を徹底する。',
      en: 'Manage vulnerabilities in file-transfer software and ensure monitoring and patching of internet-facing services.',
    },
    primaryLesson: 'software-supply-chain',
    relatedLessons: ['dependency-risk', 'logging-monitoring', 'defense-in-depth'],
    lessonRelations: {
      'software-supply-chain': {
        type: 'direct',
        reason: {
          ja: 'MOVEit Transfer の脆弱性が悪用された。外部公開されるファイル転送ソフトウェアの脆弱性管理を学ぶ直接的な教材。',
          en: 'A vulnerability in MOVEit Transfer was exploited. It is a direct example for managing vulnerabilities in internet-facing file-transfer software.',
        },
      },
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'ファイル転送ソフトウェアという依存コンポーネントの脆弱性が広範囲に影響した。',
          en: 'A vulnerability in a file-transfer software dependency had a wide impact.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '外部公開サービスの監視と侵害検知を学ぶ学習材料。',
          en: 'It is a learning example for monitoring internet-facing services and detecting compromise.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '境界防御とパッチ管理を組み合わせる学習材料。',
          en: 'It is a learning example for combining boundary defenses and patch management.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['moveit-2023'],
    timeline: [
      { date: '2023-06-15', ja: 'CISA がアドバイザリを公開', en: 'CISA published an advisory' },
    ],
    sources: [
      {
        publisher: 'U.S. Cybersecurity and Infrastructure Security Agency',
        title: 'Progress Software Releases Security Advisory for MOVEit Transfer Vulnerability',
        date: '2023-06-15',
        url: 'https://www.cisa.gov/news-events/alerts/2023/06/15/progress-software-releases-security-advisory-moveit-transfer-vulnerability',
        kind: 'primary',
      },
      {
        publisher: 'Progress Software',
        title: 'MOVEit Transfer Critical Vulnerability',
        date: '2023-06-15',
        url: 'https://community.progress.com/s/article/MOVEit-Transfer-Critical-Vulnerability-15June2023',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'wannacry-2017',
    organization: '英国 NHS（National Health Service）',
    organizationEn: 'NHS (UK)',
    role: 'victim',
    kind: 'ransomware',
    occurredOn: '2017-05-12',
    disclosedOn: '2017-05-12',
    lastChecked: '2026-12-16',
    affected: {
      ja: '英国 NHS の 60 以上のトラストが影響。診療の延期・キャンセルなど。',
      en: 'More than 60 NHS trusts were affected. Appointments were postponed or cancelled.',
    },
    confirmed: {
      ja: '2017 年 5 月 12 日に WannaCry ランサムウェアが NHS を含む世界中の組織に拡大。NAO の報告書が 2017 年 10 月に公表。',
      en: 'On 12 May 2017 WannaCry ransomware spread to organisations worldwide, including the NHS. The NAO published its report in October 2017.',
    },
    unknown: {
      ja: '影響を受けた患者数・診療への影響の全容は報告書で分析。',
      en: 'The full impact on patients and services is analysed in the report.',
    },
    cause: {
      ja: 'WannaCry ランサムウェア（SMB の脆弱性 MS17-010 を悪用）。',
      en: 'WannaCry ransomware (exploiting the SMB vulnerability MS17-010).',
    },
    response: {
      ja: '感染端末の隔離、パッチ適用、バックアップからの復旧、NHS の対応計画の見直し。',
      en: 'Isolated infected devices, applied patches, restored from backups and reviewed NHS response plans.',
    },
    takeaway: {
      ja: 'パッチ適用とバックアップ、インシデント対応計画の事前準備を徹底する。',
      en: 'Ensure patch application, backups and incident-response planning are in place in advance.',
    },
    primaryLesson: 'ransomware-backup',
    relatedLessons: ['defense-in-depth', 'logging-monitoring', 'devsecops-ci'],
    lessonRelations: {
      'ransomware-backup': {
        type: 'direct',
        reason: {
          ja: 'WannaCry ランサムウェアが NHS に拡大した。パッチ適用とバックアップの重要性を学ぶ直接的な教材。',
          en: 'WannaCry ransomware spread through the NHS. It is a direct example for the importance of patching and backups.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'パッチ適用・ネットワーク分離・バックアップを組み合わせる多層防御の例。',
          en: 'It is a learning example for combining patching, network segmentation and backups.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '感染の拡大と検知を点検する学習材料。',
          en: 'It is a learning example for reviewing the spread and detection of the infection.',
        },
      },
      'devsecops-ci': {
        type: 'learning',
        reason: {
          ja: 'パッチ管理と脆弱性管理のプロセスを学ぶ学習材料。',
          en: 'It is a learning example for patch and vulnerability management processes.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['wannacry-2017'],
    timeline: [
      { date: '2017-05-12', ja: 'WannaCry が NHS を含む世界中の組織に拡大', en: 'WannaCry spread to organisations worldwide, including the NHS' },
      { date: '2017-10-27', ja: 'NAO が報告書を公表', en: 'NAO published its report' },
    ],
    sources: [
      {
        publisher: 'UK National Audit Office',
        title: 'Investigation: WannaCry cyber attack and the NHS',
        date: '2017-10-27',
        url: 'https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'kaseya-2021',
    organization: 'ケイセヤ（Kaseya Limited）',
    organizationEn: 'Kaseya Limited',
    role: 'vendor',
    kind: 'supply-chain',
    occurredOn: '2021-07-02',
    disclosedOn: '2021-07-02',
    lastChecked: '2026-12-16',
    affected: {
      ja: 'Kaseya VSA を利用する MSP とその顧客。REvil ランサムウェアグループによる攻撃。',
      en: 'MSPs using Kaseya VSA and their customers. The REvil ransomware group carried out the attack.',
    },
    confirmed: {
      ja: '2021 年 7 月 2 日に Kaseya VSA の脆弱性を悪用したランサムウェア攻撃が発生。FBI が 2021 年 7 月 4 日に声明を公表。',
      en: 'On 2 July 2021 a ransomware attack exploited a vulnerability in Kaseya VSA. The FBI published a statement on 4 July 2021.',
    },
    unknown: {
      ja: '影響を受けた組織数・被害の全容は調査中。',
      en: 'The number of affected organisations and the full scope were under investigation.',
    },
    cause: {
      ja: 'Kaseya VSA の脆弱性を悪用したサプライチェーン攻撃。',
      en: 'A supply-chain attack exploiting a vulnerability in Kaseya VSA.',
    },
    response: {
      ja: 'VSA サーバーの停止、パッチの提供、調査、顧客への通知、当局への報告。',
      en: 'Shut down VSA servers, provided patches, investigated, notified customers and reported to authorities.',
    },
    takeaway: {
      ja: 'MSP 向けソフトウェアのサプライチェーンリスクを評価し、多層防御を導入する。',
      en: 'Assess supply-chain risk in MSP software and adopt layered defenses.',
    },
    primaryLesson: 'software-supply-chain',
    relatedLessons: ['dependency-risk', 'ransomware-backup', 'logging-monitoring'],
    lessonRelations: {
      'software-supply-chain': {
        type: 'direct',
        reason: {
          ja: 'Kaseya VSA の脆弱性を悪用したサプライチェーン攻撃。MSP 経由の侵害を学ぶ直接的な教材。',
          en: 'A supply-chain attack exploiting a Kaseya VSA vulnerability. It is a direct example for compromise through MSPs.',
        },
      },
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: 'MSP 向けソフトウェアという依存コンポーネントの侵害が顧客に波及した。',
          en: 'A compromise of MSP software as a dependency spread to customers.',
        },
      },
      'ransomware-backup': {
        type: 'learning',
        reason: {
          ja: 'ランサムウェア攻撃の被害を受けた。バックアップと復旧手順を学ぶ学習材料。',
          en: 'It was a ransomware attack. It is a learning example for backups and recovery procedures.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: 'MSP 向けソフトウェアの監視と侵害検知を学ぶ学習教材。',
          en: 'It is a learning example for monitoring MSP software and detecting compromise.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['kaseya-2021'],
    timeline: [
      { date: '2021-07-02', ja: 'Kaseya VSA の脆弱性を悪用したランサムウェア攻撃が発生', en: 'Ransomware attack exploiting a Kaseya VSA vulnerability' },
      { date: '2021-07-04', ja: 'FBI が声明を公表', en: 'FBI published a statement' },
    ],
    sources: [
      {
        publisher: 'U.S. Federal Bureau of Investigation',
        title: 'FBI Statement on Kaseya Ransomware Attack',
        date: '2021-07-04',
        url: 'https://www.fbi.gov/news/press-releases/fbi-statement-on-kaseya-ransomware-attack',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'lastpass-2022',
    organization: 'ラストパス（LastPass）',
    organizationEn: 'LastPass',
    role: 'vendor',
    kind: 'cloud',
    disclosedOn: '2022-12-22',
    lastChecked: '2026-12-16',
    affected: {
      ja: '顧客のパスワード保管庫（暗号化されたデータ）。2022 年 8 月の開発環境への不正アクセスと、2022 年 11 月の第三者のクラウドストレージへの不正アクセス。',
      en: 'Customers’ password vaults (encrypted data). There was unauthorised access to the development environment in August 2022 and to a third-party cloud storage in November 2022.',
    },
    confirmed: {
      ja: '2022 年 8 月に開発環境への不正アクセス、2022 年 11 月に第三者のクラウドストレージへの不正アクセスを確認し、2022 年 12 月 22 日に公表。',
      en: 'Unauthorised access to the development environment in August 2022 and to a third-party cloud storage in November 2022 was confirmed and disclosed on 22 December 2022.',
    },
    unknown: {
      ja: '顧客のパスワード保管庫の復号可能性・影響範囲は調査中。',
      en: 'Whether customers’ password vaults can be decrypted and the full scope were under investigation.',
    },
    cause: {
      ja: '開発環境への不正アクセスと、クラウドストレージへの不正アクセス。',
      en: 'Unauthorised access to the development environment and to cloud storage.',
    },
    response: {
      ja: 'パスワードの変更推奨、MFA の有効化、調査、当局への報告。',
      en: 'Recommended changing passwords, enabling MFA, investigated and reported to authorities.',
    },
    takeaway: {
      ja: 'クラウドストレージのアクセス制御と監視、開発環境の分離を徹底する。',
      en: 'Ensure access control and monitoring for cloud storage, and separation of development environments.',
    },
    primaryLesson: 'cloud-iam',
    relatedLessons: ['defense-in-depth', 'logging-monitoring', 'secrets-management'],
    lessonRelations: {
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: 'クラウドストレージへの不正アクセスと開発環境の侵害。クラウドの権限管理を学ぶ学習材料。',
          en: 'Unauthorised access to cloud storage and a development-environment compromise. It is a learning example for cloud permission management.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '開発環境と本番環境の分離、監視、アクセス制御を組み合わせる学習材料。',
          en: 'It is a learning example for combining development/production separation, monitoring and access control.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: 'クラウドストレージへの不正アクセスの検知を学ぶ学習材料。',
          en: 'It is a learning example for detecting unauthorised access to cloud storage.',
        },
      },
      'secrets-management': {
        type: 'learning',
        reason: {
          ja: 'パスワード保管庫と認証情報の管理を学ぶ学習材料。',
          en: 'It is a learning example for managing password vaults and credentials.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['lastpass-2022'],
    timeline: [
      { date: '2022-08-25', ja: '開発環境への不正アクセスを公表', en: 'Disclosed unauthorised access to the development environment' },
      { date: '2022-12-22', ja: 'クラウドストレージへの不正アクセスを公表', en: 'Disclosed unauthorised access to cloud storage' },
    ],
    sources: [
      {
        publisher: 'LastPass',
        title: 'Notice of Recent Security Incident',
        date: '2022-12-22',
        url: 'https://blog.lastpass.com/posts/notice-of-recent-security-incident',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'change-healthcare-2024',
    organization: 'チェンジ・ヘルスケア（Change Healthcare）',
    organizationEn: 'Change Healthcare',
    role: 'victim',
    kind: 'ransomware',
    occurredOn: '2024-02-21',
    detectedOn: '2024-02-21',
    disclosedOn: '2024-02-21',
    lastChecked: '2026-12-16',
    affected: {
      ja: '米国の医療保険・請求処理システムの広範囲な停止。患者・医療提供者に影響。',
      en: 'Widespread disruption to US healthcare billing and claims processing, affecting patients and providers.',
    },
    confirmed: {
      ja: '2024 年 2 月 21 日に ALPHV/BlackCat ランサムウェアによる攻撃で Change Healthcare のシステムが停止。',
      en: 'On 21 February 2024 an ALPHV/BlackCat ransomware attack took Change Healthcare systems offline.',
    },
    unknown: {
      ja: '影響を受けた個人情報の範囲・件数は調査中。',
      en: 'The scope and number of affected personal records were under investigation.',
    },
    cause: {
      ja: 'ALPHV/BlackCat ランサムウェアによる攻撃。',
      en: 'An ALPHV/BlackCat ransomware attack.',
    },
    response: {
      ja: 'システムの停止・隔離、調査、当局への報告、復旧作業。',
      en: 'Took systems offline and isolated them, investigated, reported to authorities and worked on recovery.',
    },
    takeaway: {
      ja: '医療分野のサプライチェーン全体の事業継続計画とランサムウェア対策を確認する。',
      en: 'Review business-continuity plans and ransomware defenses across the healthcare supply chain.',
    },
    primaryLesson: 'ransomware-backup',
    relatedLessons: ['defense-in-depth', 'logging-monitoring', 'dependency-risk'],
    lessonRelations: {
      'ransomware-backup': {
        type: 'learning',
        reason: {
          ja: 'ランサムウェア攻撃で医療請求システムが停止した。事業継続と復旧手順を学ぶ学習材料。',
          en: 'A ransomware attack took healthcare billing systems offline. It is a learning example for business continuity and recovery procedures.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '医療分野のサプライチェーン全体の多層防御を学ぶ学習材料。',
          en: 'It is a learning example for layered defense across the healthcare supply chain.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '侵害の検知と対応を点検する学習材料。',
          en: 'It is a learning example for reviewing detection and response.',
        },
      },
      'dependency-risk': {
        type: 'learning',
        reason: {
          ja: '医療請求処理という依存サービスの停止が広範囲に影響した。',
          en: 'The outage of a healthcare billing service as a dependency had a wide impact.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['change-healthcare-2024'],
    timeline: [
      { date: '2024-02-21', ja: 'ランサムウェア攻撃でシステムが停止', en: 'Systems taken offline by a ransomware attack' },
      { date: '2024-04-22', ja: 'UnitedHealth Group が状況を更新', en: 'UnitedHealth Group provided an update' },
    ],
    sources: [
      {
        publisher: 'UnitedHealth Group',
        title: 'UnitedHealth Group Updates on Change Healthcare Cyberattack',
        date: '2024-04-22',
        url: 'https://www.unitedhealthgroup.com/newsroom/2024/2024-04-22-uhg-updates-on-change-healthcare-cyberattack.html',
        kind: 'primary',
      },
      {
        publisher: 'American Hospital Association',
        title: 'Change Healthcare Cyberattack Underscores Urgent Need to Strengthen Cyber Preparedness',
        date: '2024-02-21',
        url: 'https://www.aha.org/change-healthcare-cyberattack-underscores-urgent-need-strengthen-cyber-preparedness-individual-health-care-organizations-and',
        kind: 'secondary',
      },
    ],
  },
  {
    id: 'nenkin-2015',
    organization: '日本年金機構',
    organizationEn: 'Japan Pension Service',
    role: 'victim',
    kind: 'web',
    detectedOn: '2015-05-28',
    disclosedOn: '2015-06-12',
    lastChecked: '2026-12-16',
    affected: {
      ja: '約 125 万件の個人情報（基礎年金番号、氏名、生年月日、住所など）。',
      en: 'About 1.25 million personal records (basic pension numbers, names, dates of birth, addresses and more).',
    },
    confirmed: {
      ja: '2015 年 5 月 28 日に不正アクセスを確認、2015 年 6 月 12 日に厚生労働省が公表。外部からのウイルスメールによる不正アクセス。',
      en: 'Unauthorised access was confirmed on 28 May 2015 and the Ministry of Health, Labour and Welfare disclosed it on 12 June 2015. The access came through an external virus email.',
    },
    unknown: {
      ja: '漏えいした情報の全容・二次被害の有無は調査中。',
      en: 'The full scope of the leaked data and whether there was secondary harm were under investigation.',
    },
    cause: {
      ja: '外部からのウイルスメールによる不正アクセス。',
      en: 'Unauthorised access through an external virus email.',
    },
    response: {
      ja: '基礎年金番号の変更、第三者検証委員会の設置、再発防止策。',
      en: 'Changed basic pension numbers, set up a third-party verification committee and took preventive measures.',
    },
    takeaway: {
      ja: 'メール経由のマルウェア対策、端末の監視、個人情報の分散管理を徹底する。',
      en: 'Ensure email-borne malware defenses, endpoint monitoring and distributed management of personal data.',
    },
    primaryLesson: 'phishing-human',
    relatedLessons: ['defense-in-depth', 'logging-monitoring', 'email-security'],
    lessonRelations: {
      'phishing-human': {
        type: 'learning',
        reason: {
          ja: '外部からのウイルスメールが不正アクセスの入口となった。メール経由の攻撃を学ぶ学習材料。',
          en: 'An external virus email was the entry point for the unauthorised access. It is a learning example for email-borne attacks.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: 'メール対策・端末監視・個人情報管理を組み合わせる多層防御の例。',
          en: 'An example of layered defense combining email defenses, endpoint monitoring and personal-data management.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '不正アクセスの検知と調査を点検する学習材料。',
          en: 'It is a learning example for reviewing detection and investigation of unauthorised access.',
        },
      },
      'email-security': {
        type: 'learning',
        reason: {
          ja: 'ウイルスメールへの対策を学ぶ学習材料。',
          en: 'It is a learning example for defenses against virus emails.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['nenkin-2015'],
    timeline: [
      { date: '2015-05-28', ja: '不正アクセスを確認', en: 'Unauthorised access confirmed' },
      { date: '2015-06-12', ja: '厚生労働省が公表', en: 'Ministry of Health, Labour and Welfare disclosed' },
    ],
    sources: [
      {
        publisher: '厚生労働省',
        title: '日本年金機構における個人情報の流出事案について',
        date: '2015-06-12',
        url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000152638.html',
        kind: 'primary',
      },
      {
        publisher: '日本年金機構',
        title: '個人情報の流出事案に関する調査報告書',
        date: '2015-08-20',
        url: 'https://www.nenkin.go.jp/oshirase/topics/2015/20150721.files/press0820.pdf',
        kind: 'primary',
      },
    ],
  },
  {
    id: 'benesse-2014',
    organization: '株式会社ベネッセホールディングス',
    organizationEn: 'Benesse Holdings, Inc.',
    role: 'victim',
    kind: 'supply-chain',
    detectedOn: '2014-06-27',
    disclosedOn: '2014-07-07',
    lastChecked: '2026-12-16',
    affected: {
      ja: '約 3,504 万件の顧客情報（氏名、性別、生年月日、住所、電話番号、メールアドレスなど）。実態は約 2,895 万件と推計。',
      en: 'About 35.04 million customer records (names, sex, dates of birth, addresses, phone numbers, email addresses and more). The actual figure is estimated at about 28.95 million.',
    },
    confirmed: {
      ja: '2014 年 6 月 27 日に問い合わせで漏えいの可能性を認識、2014 年 7 月 7 日に自社からの漏えいと確認、2014 年 7 月 15 日に警視庁へ刑事告訴。2014 年 7 月 17 日にグループ会社シンフォームの業務委託先元社員を逮捕。',
      en: 'On 27 June 2014 the company became aware of a possible leak through an inquiry, confirmed on 7 July 2014 that the leak came from its own systems, and filed a criminal complaint with the Metropolitan Police Department on 15 July 2014. On 17 July 2014 a former employee of a subcontractor of group company Synform was arrested.',
    },
    unknown: {
      ja: '漏えいした情報の全容・二次被害の有無は調査中。',
      en: 'The full scope of the leaked data and whether there was secondary harm were under investigation.',
    },
    cause: {
      ja: 'グループ会社の業務委託先元社員による不正アクセス。',
      en: 'Unauthorised access by a former employee of a subcontractor of a group company.',
    },
    response: {
      ja: '刑事告訴、対象者への通知、再発防止策、経産省への改善報告。',
      en: 'Filed a criminal complaint, notified affected people, took preventive measures and submitted an improvement report to the Ministry of Economy, Trade and Industry.',
    },
    takeaway: {
      ja: '委託先の権限管理・監査・契約終了後のアクセス削除を徹底する。',
      en: 'Ensure vendor permission management, auditing and removal of access after contract end.',
    },
    primaryLesson: 'dependency-risk',
    relatedLessons: ['defense-in-depth', 'logging-monitoring', 'cloud-iam'],
    lessonRelations: {
      'dependency-risk': {
        type: 'direct',
        reason: {
          ja: 'グループ会社の業務委託先元社員による不正アクセス。委託先の権限管理と契約終了後のアクセス削除を学ぶ直接的な教材。',
          en: 'Unauthorised access by a former employee of a subcontractor of a group company. It is a direct example for vendor permission management and removing access after contract end.',
        },
      },
      'defense-in-depth': {
        type: 'learning',
        reason: {
          ja: '委託先の権限管理・監査・監視を組み合わせる多層防御の例。',
          en: 'An example of layered defense combining vendor permission management, auditing and monitoring.',
        },
      },
      'logging-monitoring': {
        type: 'learning',
        reason: {
          ja: '不正アクセスの検知と調査を点検する学習材料。',
          en: 'It is a learning example for reviewing detection and investigation of unauthorised access.',
        },
      },
      'cloud-iam': {
        type: 'learning',
        reason: {
          ja: '委託先のアカウントと権限の管理を学ぶ学習材料。',
          en: 'It is a learning example for managing vendor accounts and permissions.',
        },
      },
    },
    lessonTags: INCIDENT_LESSON_TAG_LINKS['benesse-2014'],
    timeline: [
      { date: '2014-06-27', ja: '問い合わせで漏えいの可能性を認識', en: 'Became aware of a possible leak through an inquiry' },
      { date: '2014-07-07', ja: '自社からの漏えいと確認', en: 'Confirmed the leak came from its own systems' },
      { date: '2014-07-15', ja: '警視庁へ刑事告訴', en: 'Filed a criminal complaint' },
      { date: '2014-07-17', ja: '業務委託先元社員を逮捕', en: 'Former subcontractor employee arrested' },
      { date: '2014-09-26', ja: '経産省が勧告', en: 'Ministry of Economy, Trade and Industry issued a recommendation' },
    ],
    sources: [
      {
        publisher: '株式会社ベネッセホールディングス',
        title: 'お客様情報の漏えいについて',
        date: '2014-07-07',
        url: 'https://www.benesse.co.jp/customer/bcinfo/01.html',
        kind: 'primary',
      },
    ],
  },
];
