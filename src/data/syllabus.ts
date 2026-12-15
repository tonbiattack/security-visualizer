import type { Localized } from './cases.ts';

/**
 * 情報処理安全確保支援士試験（レベル4）シラバス Ver.2.1 の大項目・小項目と、
 * このサイトの教材との対応。版・確認日・出典は IPA 公式ページで確認した値。
 * 対応は「直接」「一部」「未収録」の3段階で、試験の網羅性や合格を保証しない。
 */
export const SYLLABUS_VERSION = 'Ver.2.1';
export const SYLLABUS_CHECKED = '2026-12-16';
export const SYLLABUS_SOURCE =
  'https://www.ipa.go.jp/shiken/syllabus/nq6ept00000014ir-att/syllabus_sc_ver2_1.pdf';
export const SYLLABUS_INDEX_SOURCE = 'https://www.ipa.go.jp/shiken/syllabus/gaiyou.html';
export const SYLLABUS_EXAM_GUIDE_VERSION = 'Ver.5.6';
export const SYLLABUS_EXAM_GUIDE_SOURCE =
  'https://www.ipa.go.jp/shiken/syllabus/rcu1hd00000141gq-att/youkou_ver5_6.pdf';
export const SYLLABUS_AM2_VERSION = 'Ver.4.0';
export const SYLLABUS_AM2_SOURCE =
  'https://www.ipa.go.jp/shiken/syllabus/nq6ept00000014hj-att/syllabus_sc_am2_tsuiho4_0.pdf';

export type SyllabusStatus = 'direct' | 'partial' | 'none';

export interface SyllabusItem {
  id: string;
  major: 1 | 2 | 3 | 4;
  title: Localized;
  summary: Localized;
  status: SyllabusStatus;
  lessons: string[];
  note: Localized;
}

export interface SyllabusMajor {
  id: 1 | 2 | 3 | 4;
  title: Localized;
  items: SyllabusItem[];
}

export const SYLLABUS_STATUS_LABEL: Record<SyllabusStatus, Localized> = {
  direct: { ja: '直接', en: 'Direct' },
  partial: { ja: '一部', en: 'Partial' },
  none: { ja: '未収録', en: 'Not covered' },
};

export const SYLLABUS_MAJORS: SyllabusMajor[] = [
  {
    id: 1,
    title: {
      ja: '情報セキュリティマネジメントの推進又は支援に関すること',
      en: 'Promoting or supporting information security management',
    },
    items: [
      {
        id: '1-1',
        major: 1,
        title: { ja: '情報セキュリティ方針の策定', en: 'Information security policy formulation' },
        summary: {
          ja: '経営者による情報セキュリティ方針の策定・改定を支援する。',
          en: 'Support the formulation and revision of information security policy by management.',
        },
        status: 'none',
        lessons: [],
        note: {
          ja: '経営・ガバナンス・ISMS/BCMS の組織運営は教材の範囲外です。',
          en: 'Management, governance and ISMS/BCMS operations are outside the lessons.',
        },
      },
      {
        id: '1-2',
        major: 1,
        title: { ja: '情報セキュリティリスクアセスメント', en: 'Information security risk assessment' },
        summary: {
          ja: 'リスク基準の確立、リスクの特定・分析・評価、脅威分析を支援する。',
          en: 'Support risk criteria, identification, analysis, evaluation and threat analysis.',
        },
        status: 'partial',
        lessons: ['defense-in-depth', 'dependency-risk'],
        note: {
          ja: '組織のリスクアセスメント手順や STRIDE・アタックツリー分析は扱いません。',
          en: 'Organizational risk assessment procedures, STRIDE and attack tree analysis are not covered.',
        },
      },
      {
        id: '1-3',
        major: 1,
        title: { ja: '情報セキュリティリスク対応', en: 'Information security risk response' },
        summary: {
          ja: 'リスク対応の選択肢、管理策の選定、残留リスクの説明を支援する。',
          en: 'Support risk response options, control selection and residual risk explanation.',
        },
        status: 'partial',
        lessons: ['defense-in-depth', 'ransomware-backup'],
        note: {
          ja: 'リスク対応計画・サイバー保険・費用算定は扱いません。',
          en: 'Risk response plans, cyber insurance and cost estimation are not covered.',
        },
      },
      {
        id: '1-4',
        major: 1,
        title: { ja: '情報セキュリティ諸規程の策定', en: 'Formulation of information security regulations' },
        summary: {
          ja: '情報セキュリティ諸規程と事業継続計画の策定・改定を支援する。',
          en: 'Support the formulation and revision of security regulations and business continuity plans.',
        },
        status: 'none',
        lessons: [],
        note: {
          ja: '規程・BCP の策定や法令・規格の動向確認は扱いません。',
          en: 'Drafting regulations or BCPs and tracking laws and standards are not covered.',
        },
      },
      {
        id: '1-5',
        major: 1,
        title: { ja: '情報セキュリティ監査', en: 'Information security audit' },
        summary: {
          ja: '情報セキュリティ監査・システム監査を技術面から支援する。',
          en: 'Support information security and system audits from a technical perspective.',
        },
        status: 'partial',
        lessons: ['logging-monitoring'],
        note: {
          ja: '監査手続・監査調書・監査計画の作成は扱いません。',
          en: 'Audit procedures, working papers and audit planning are not covered.',
        },
      },
      {
        id: '1-6',
        major: 1,
        title: {
          ja: '情報セキュリティに関する動向・事例の収集と分析',
          en: 'Collection and analysis of information security trends and incidents',
        },
        summary: {
          ja: '事件・事故、攻撃の手口、脅威、脆弱性、規格の動向を収集・分析する。',
          en: 'Collect and analyze incidents, attack techniques, threats, vulnerabilities and standards trends.',
        },
        status: 'none',
        lessons: [],
        note: {
          ja: '教材としては未収録です。実在事故ケースと CVE 参照は別ページで扱っています。',
          en: 'Not covered by lessons. Real incident cases and the CVE reference are separate pages.',
        },
      },
      {
        id: '1-7',
        major: 1,
        title: { ja: '関係者とのコミュニケーション', en: 'Communication with stakeholders' },
        summary: {
          ja: '経営層・情報システム部門・外部機関との連絡・情報共有を担う。',
          en: 'Communicate and share information with management, IT teams and external organizations.',
        },
        status: 'none',
        lessons: [],
        note: {
          ja: 'CSIRT・ISAC・J-CSIP など組織間の連携は扱いません。',
          en: 'Organizational coordination such as CSIRT, ISAC and J-CSIP is not covered.',
        },
      },
    ],
  },
  {
    id: 2,
    title: {
      ja: '情報システムの企画・設計・開発・運用でのセキュリティ確保の推進又は支援に関すること',
      en: 'Promoting or supporting security in system planning, design, development and operation',
    },
    items: [
      {
        id: '2-1',
        major: 2,
        title: {
          ja: '企画・要件定義（セキュリティの観点）',
          en: 'Planning and requirements definition (security perspective)',
        },
        summary: {
          ja: 'セキュリティ要件の定義、仕様書レビュー、セキュリティバイデザインを支援する。',
          en: 'Support security requirements, specification review and security by design.',
        },
        status: 'partial',
        lessons: ['zero-trust', 'defense-in-depth'],
        note: {
          ja: '要件定義・調達仕様書レビュー・SQuaRE は扱いません。',
          en: 'Requirements definition, procurement specification review and SQuaRE are not covered.',
        },
      },
      {
        id: '2-2',
        major: 2,
        title: {
          ja: '製品・サービスのセキュアな導入',
          en: 'Secure introduction of products and services',
        },
        summary: {
          ja: '製品・サービスの調達、セキュアな設定、投資対効果の評価を支援する。',
          en: 'Support procurement, secure configuration and cost-effectiveness evaluation.',
        },
        status: 'partial',
        lessons: ['dependency-risk', 'software-supply-chain', 'container-kubernetes-security'],
        note: {
          ja: '調達基準・ハードニング基準・投資対効果の算定は扱いません。',
          en: 'Procurement criteria, hardening baselines and cost-effectiveness calculation are not covered.',
        },
      },
      {
        id: '2-3',
        major: 2,
        title: {
          ja: 'アーキテクチャの設計（セキュリティの観点）',
          en: 'Architecture design (security perspective)',
        },
        summary: {
          ja: 'システム・ネットワークのアーキテクチャ設計と技術評価を支援する。',
          en: 'Support system and network architecture design and technology evaluation.',
        },
        status: 'direct',
        lessons: [
          'zero-trust',
          'defense-in-depth',
          'reverse-proxy-tls',
          'container-kubernetes-security',
          'cloud-iam',
        ],
        note: {
          ja: '可用性・信頼性設計やデータベース設計全般は扱いません。',
          en: 'Availability and reliability design and general database design are not covered.',
        },
      },
      {
        id: '2-4',
        major: 2,
        title: {
          ja: 'セキュリティ機能の設計・実装',
          en: 'Design and implementation of security functions',
        },
        summary: {
          ja: '認証・アクセス制御・暗号化・ログ・セッション管理などの設計・実装を支援する。',
          en: 'Support design and implementation of authentication, access control, encryption, logging and session management.',
        },
        status: 'direct',
        lessons: [
          'crypto-encryption',
          'crypto-signature-hash',
          'mfa-passkeys',
          'oauth-pkce',
          'jwt',
          'session-idor',
          'cookie-attributes',
          'http-tls',
          'secrets-management',
          'csrf',
          'xss',
          'sql-injection',
          'ssrf',
          'api-rate-limiting',
          'csp-clickjacking',
          'same-origin-cors',
          'open-redirect',
          'session-fixation',
          'directory-traversal',
          'command-injection',
          'error-information-leak',
          'unsafe-deserialization',
          'toctou-race',
        ],
        note: {
          ja: 'CC/CEM・FIPS 140・JISEC/JCMVP などの認証制度、耐タンパ性・サイドチャネルは扱いません。',
          en: 'Certification schemes such as CC/CEM, FIPS 140 and JISEC/JCMVP, tamper resistance and side channels are not covered.',
        },
      },
      {
        id: '2-5',
        major: 2,
        title: { ja: 'セキュアプログラミング', en: 'Secure programming' },
        summary: {
          ja: 'コーディング標準、セキュアプログラミングの原則と実践を支援する。',
          en: 'Support coding standards and secure programming principles and practice.',
        },
        status: 'direct',
        lessons: [
          'xss',
          'sql-injection',
          'csrf',
          'ssrf',
          'directory-traversal',
          'command-injection',
          'error-information-leak',
          'open-redirect',
          'session-fixation',
          'unsafe-deserialization',
          'toctou-race',
          'secrets-management',
          'dependency-risk',
          'csp-clickjacking',
          'same-origin-cors',
          'cookie-attributes',
          'jwt',
          'oauth-pkce',
          'session-idor',
          'api-rate-limiting',
          'crypto-encryption',
          'crypto-signature-hash',
          'http-tls',
          'reverse-proxy-tls',
        ],
        note: {
          ja: 'OS・コンパイラの攻撃防止技術（ASLR・DEP など）や IDE の使い方は扱いません。',
          en: 'OS and compiler mitigations such as ASLR and DEP and IDE usage are not covered.',
        },
      },
      {
        id: '2-6',
        major: 2,
        title: { ja: 'セキュリティテスト', en: 'Security testing' },
        summary: {
          ja: '静的検査・動的検査・ファジング・脆弱性診断・ペネトレーションテストを支援する。',
          en: 'Support static and dynamic analysis, fuzzing, vulnerability assessment and penetration testing.',
        },
        status: 'partial',
        lessons: ['devsecops-ci', 'dependency-risk'],
        note: {
          ja: '診断・ペネトレーションテストの実施手順やツール選定は扱いません。',
          en: 'Assessment and penetration testing procedures and tool selection are not covered.',
        },
      },
      {
        id: '2-7',
        major: 2,
        title: {
          ja: '運用・保守（セキュリティの観点）',
          en: 'Operation and maintenance (security perspective)',
        },
        summary: {
          ja: '監視手順、インシデント運用手順、運用担当者の教育・訓練を支援する。',
          en: 'Support monitoring procedures, incident operation procedures and operator training.',
        },
        status: 'direct',
        lessons: ['logging-monitoring', 'ransomware-backup', 'api-rate-limiting', 'secrets-management'],
        note: {
          ja: 'ITSMS・SLA・サービスデスク・運用手順書レビューは扱いません。',
          en: 'ITSMS, SLAs, service desks and operation procedure review are not covered.',
        },
      },
      {
        id: '2-8',
        major: 2,
        title: {
          ja: '開発環境のセキュリティ確保',
          en: 'Securing the development environment',
        },
        summary: {
          ja: '開発環境・リポジトリ管理・バージョン管理・外部委託のセキュリティを支援する。',
          en: 'Support security of development environments, repositories, version control and outsourcing.',
        },
        status: 'direct',
        lessons: [
          'devsecops-ci',
          'secrets-management',
          'software-supply-chain',
          'dependency-risk',
          'container-kubernetes-security',
        ],
        note: {
          ja: '開発プロジェクトマネジメントや外部委託契約の実務は扱いません。',
          en: 'Development project management and outsourcing contract practice are not covered.',
        },
      },
    ],
  },
  {
    id: 3,
    title: {
      ja: '情報及び情報システムの利用におけるセキュリティ対策の適用の推進又は支援に関すること',
      en: 'Promoting or supporting the application of security measures in information and system use',
    },
    items: [
      {
        id: '3-1',
        major: 3,
        title: { ja: '暗号利用及び鍵管理', en: 'Cryptographic use and key management' },
        summary: {
          ja: '暗号アルゴリズム、PKI、デジタル署名、セキュアプロトコル、鍵管理を支援する。',
          en: 'Support cryptographic algorithms, PKI, digital signatures, secure protocols and key management.',
        },
        status: 'direct',
        lessons: [
          'crypto-encryption',
          'crypto-signature-hash',
          'http-tls',
          'reverse-proxy-tls',
          'secrets-management',
          'jwt',
          'oauth-pkce',
          'mfa-passkeys',
          'cookie-attributes',
        ],
        note: {
          ja: 'PKI・HSM/TPM・CRYPTREC 暗号リスト・暗号解読は扱いません。',
          en: 'PKI, HSM/TPM, the CRYPTREC cipher list and cryptanalysis are not covered.',
        },
      },
      {
        id: '3-2',
        major: 3,
        title: { ja: 'マルウェア対策', en: 'Malware countermeasures' },
        summary: {
          ja: 'マルウェアの種類・感染経路・検知・隔離・多層防御・初動対応を支援する。',
          en: 'Support malware types, infection routes, detection, isolation, layered defense and initial response.',
        },
        status: 'partial',
        lessons: ['ransomware-backup', 'phishing-human', 'email-security', 'agent-sandbox'],
        note: {
          ja: '検疫ネットワーク・EDR 運用・マルウェア検体の解析は扱いません。',
          en: 'Quarantine networks, EDR operations and malware sample analysis are not covered.',
        },
      },
      {
        id: '3-3',
        major: 3,
        title: { ja: 'バックアップ', en: 'Backup' },
        summary: {
          ja: 'バックアップ方式・頻度・遠隔地保管・復旧・冗長化を支援する。',
          en: 'Support backup methods, frequency, offsite storage, recovery and redundancy.',
        },
        status: 'direct',
        lessons: ['ransomware-backup'],
        note: {
          ja: '冗長化設計や目標復旧時間の設計は扱いません。',
          en: 'Redundancy design and recovery time objective design are not covered.',
        },
      },
      {
        id: '3-4',
        major: 3,
        title: {
          ja: 'セキュリティ監視並びにログの取得及び分析',
          en: 'Security monitoring and log collection and analysis',
        },
        summary: {
          ja: 'ログの取得・保管・分析、監視設計、時刻同期、SIEM を支援する。',
          en: 'Support log collection, storage and analysis, monitoring design, time synchronization and SIEM.',
        },
        status: 'direct',
        lessons: ['logging-monitoring'],
        note: {
          ja: 'SOC 運用・SIEM/STIX/TAXII・NTP 設計は扱いません。',
          en: 'SOC operations, SIEM/STIX/TAXII and NTP design are not covered.',
        },
      },
      {
        id: '3-5',
        major: 3,
        title: {
          ja: 'ネットワーク及び機器のセキュリティ管理',
          en: 'Network and device security management',
        },
        summary: {
          ja: 'ネットワーク・通信・Web・メール・DNS・無線 LAN・FW/IPS/IDS/WAF・エンドポイントを支援する。',
          en: 'Support networks, communications, web, email, DNS, wireless LAN, firewalls/IPS/IDS/WAF and endpoints.',
        },
        status: 'direct',
        lessons: [
          'http-tls',
          'dns-security',
          'email-security',
          'reverse-proxy-tls',
          'zero-trust',
          'defense-in-depth',
          'same-origin-cors',
          'csp-clickjacking',
          'cookie-attributes',
          'mfa-passkeys',
          'cloud-iam',
          'container-kubernetes-security',
        ],
        note: {
          ja: '無線 LAN・ICMP/ARP/DHCP・VDI・エンドポイント管理は扱いません。',
          en: 'Wireless LAN, ICMP/ARP/DHCP, VDI and endpoint management are not covered.',
        },
      },
      {
        id: '3-6',
        major: 3,
        title: { ja: '脆弱性への対応', en: 'Vulnerability response' },
        summary: {
          ja: '構成管理、脆弱性情報の収集、JVN/CVE/CVSS/CWE、修正適用の優先度評価を支援する。',
          en: 'Support configuration management, vulnerability intelligence, JVN/CVE/CVSS/CWE and patch prioritization.',
        },
        status: 'direct',
        lessons: [
          'dependency-risk',
          'software-supply-chain',
          'devsecops-ci',
          'container-kubernetes-security',
          'cloud-iam',
          'secrets-management',
        ],
        note: {
          ja: 'SCAP・バグバウンティ・修正適用基準の運用は扱いません。',
          en: 'SCAP, bug bounties and patch management policy operations are not covered.',
        },
      },
      {
        id: '3-7',
        major: 3,
        title: { ja: '物理的セキュリティ管理', en: 'Physical security management' },
        summary: {
          ja: '物理的・環境的脅威、入退管理、持込み・持出し、監視装置、物理的境界を支援する。',
          en: 'Support physical and environmental threats, access control, asset movement, surveillance and physical boundaries.',
        },
        status: 'direct',
        lessons: ['physical-security'],
        note: {
          ja: '電源・火災・水・塵埃などの環境脅威の設計は扱いません。',
          en: 'Environmental threat design such as power, fire, water and dust is not covered.',
        },
      },
      {
        id: '3-8',
        major: 3,
        title: {
          ja: 'アカウント管理及びアクセス管理',
          en: 'Account management and access management',
        },
        summary: {
          ja: 'アクセス制御、最小権限、認証情報の割当て、アカウントレビュー、特権アクセスを支援する。',
          en: 'Support access control, least privilege, credential assignment, account review and privileged access.',
        },
        status: 'direct',
        lessons: [
          'cloud-iam',
          'session-idor',
          'mfa-passkeys',
          'zero-trust',
          'oauth-pkce',
          'jwt',
          'session-fixation',
          'cookie-attributes',
          'csrf',
          'api-rate-limiting',
          'container-kubernetes-security',
          'secrets-management',
        ],
        note: {
          ja: 'アカウント棚卸し・異動時レビュー・特権アクセス管理の運用は扱いません。',
          en: 'Account inventory, joiner/mover/leaver reviews and privileged access operations are not covered.',
        },
      },
      {
        id: '3-9',
        major: 3,
        title: { ja: '人的管理', en: 'Human resource management' },
        summary: {
          ja: '雇用前・雇用期間中・終了時の対応、教育・訓練、自己点検、懲戒手続を支援する。',
          en: 'Support pre-employment, employment and termination practices, training, self-inspection and discipline.',
        },
        status: 'partial',
        lessons: ['phishing-human', 'physical-security'],
        note: {
          ja: '雇用・懲戒・教育計画・内部不正対策の組織運営は扱いません。',
          en: 'Employment, discipline, training plans and insider threat programs are not covered.',
        },
      },
      {
        id: '3-10',
        major: 3,
        title: {
          ja: 'サプライチェーンの情報セキュリティの推進',
          en: 'Promoting information security in the supply chain',
        },
        summary: {
          ja: 'ビジネスパートナー・委託先との契約、要求事項、対応状況の評価を支援する。',
          en: 'Support contracts, requirements and assessment of business partners and suppliers.',
        },
        status: 'direct',
        lessons: [
          'software-supply-chain',
          'dependency-risk',
          'container-kubernetes-security',
          'cloud-iam',
          'mcp-tool-security',
          'agent-sandbox',
        ],
        note: {
          ja: '契約・委託先評価・取引関連法規は扱いません。',
          en: 'Contracts, supplier assessment and trade regulations are not covered.',
        },
      },
      {
        id: '3-11',
        major: 3,
        title: { ja: 'コンプライアンス管理', en: 'Compliance management' },
        summary: {
          ja: '法令・規制・契約上の義務、倫理、公益通報者保護、意識向上を支援する。',
          en: 'Support legal, regulatory and contractual obligations, ethics, whistleblower protection and awareness.',
        },
        status: 'partial',
        lessons: ['ai-data-handling'],
        note: {
          ja: '法令・契約・倫理・公益通報の組織対応は扱いません。',
          en: 'Organizational handling of laws, contracts, ethics and whistleblowing is not covered.',
        },
      },
    ],
  },
  {
    id: 4,
    title: {
      ja: '情報セキュリティインシデント管理の推進又は支援に関すること',
      en: 'Promoting or supporting information security incident management',
    },
    items: [
      {
        id: '4-1',
        major: 4,
        title: {
          ja: '情報セキュリティインシデントの管理体制の構築',
          en: 'Building an information security incident management system',
        },
        summary: {
          ja: '組織内 CSIRT の構築、インシデント管理規程、PSIRT を支援する。',
          en: 'Support building an internal CSIRT, incident management regulations and PSIRT.',
        },
        status: 'partial',
        lessons: ['logging-monitoring'],
        note: {
          ja: 'CSIRT 体制・規程・PSIRT の構築は扱いません。',
          en: 'CSIRT structure, regulations and PSIRT building are not covered.',
        },
      },
      {
        id: '4-2',
        major: 4,
        title: { ja: '情報セキュリティ事象の評価', en: 'Evaluation of information security events' },
        summary: {
          ja: '初動対応、事実関係の確認、トリアージ、インシデント判断、連絡フローを支援する。',
          en: 'Support initial response, fact-finding, triage, incident determination and reporting flows.',
        },
        status: 'partial',
        lessons: ['logging-monitoring', 'phishing-human', 'error-information-leak'],
        note: {
          ja: 'トリアージ手順・連絡フローの設計は扱いません。',
          en: 'Triage procedures and reporting flow design are not covered.',
        },
      },
      {
        id: '4-3',
        major: 4,
        title: {
          ja: '情報セキュリティインシデントへの対応',
          en: 'Response to information security incidents',
        },
        summary: {
          ja: '被害・損失の評価、根本原因の特定、復旧、再発防止、報告・公表、マルウェア解析を支援する。',
          en: 'Support impact assessment, root cause analysis, recovery, prevention, reporting and malware analysis.',
        },
        status: 'partial',
        lessons: ['ransomware-backup', 'logging-monitoring', 'error-information-leak', 'phishing-human'],
        note: {
          ja: '被害評価・公表・マルウェア解析・フォレンジックは扱いません。',
          en: 'Impact assessment, public disclosure, malware analysis and forensics are not covered.',
        },
      },
      {
        id: '4-4',
        major: 4,
        title: { ja: '証拠の収集及び分析', en: 'Evidence collection and analysis' },
        summary: {
          ja: '証拠保全の手順・ツール、Chain of Custody、法的措置、デジタルフォレンジックスを支援する。',
          en: 'Support evidence preservation procedures and tools, chain of custody, legal action and digital forensics.',
        },
        status: 'partial',
        lessons: ['logging-monitoring'],
        note: {
          ja: '証拠保全手順・Chain of Custody・法的措置は扱いません。',
          en: 'Evidence preservation procedures, chain of custody and legal action are not covered.',
        },
      },
    ],
  },
];

export const SYLLABUS_ITEMS: SyllabusItem[] = SYLLABUS_MAJORS.flatMap((major) => major.items);

const BY_ID = new Map(SYLLABUS_ITEMS.map((item) => [item.id, item]));

export function syllabusItemById(id: string): SyllabusItem | undefined {
  return BY_ID.get(id);
}

export function syllabusItemsForLesson(slug: string): SyllabusItem[] {
  return SYLLABUS_ITEMS.filter((item) => item.lessons.includes(slug));
}

export function syllabusCoverage(): { direct: number; partial: number; none: number; total: number } {
  const direct = SYLLABUS_ITEMS.filter((item) => item.status === 'direct').length;
  const partial = SYLLABUS_ITEMS.filter((item) => item.status === 'partial').length;
  const none = SYLLABUS_ITEMS.filter((item) => item.status === 'none').length;
  return { direct, partial, none, total: SYLLABUS_ITEMS.length };
}

export function syllabusLessonSlugs(): string[] {
  return [...new Set(SYLLABUS_ITEMS.flatMap((item) => item.lessons))];
}
