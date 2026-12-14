/**
 * CVE・CWE の参照データ。
 *
 * 方針:
 * - 数値（CVSS・公開日・KEV）は NVD の API（https://services.nvd.nist.gov/rest/json/cves/2.0）で
 *   2026-12-14 に取得した値。出典列に取得元と確認日を残す。
 * - CVE の存在（公開）・悪用の確認（KEV）・事故との因果関係は別の事実として扱い、混ぜない。
 * - CVSS は「その脆弱性の深刻度の参考値」で、実システムのリスクと同じではない。ベクトルと版を必ず添える。
 * - 教材との対応は、CVE の内容から見た一般的な参考。一次資料が明示する因果ではない。
 */
export type CveRelation = 'direct' | 'reference';

export interface CveLessonLink {
  slug: string;
  relation: CveRelation;
  /** なぜこの教材に関係するか（1 文）。 */
  note: { ja: string; en: string };
}

export interface CveEntry {
  id: string;
  product: string;
  productEn: string;
  summary: { ja: string; en: string };
  published: string;
  lastChecked: string;
  cvss: {
    version: '3.1' | '4.0';
    score: number;
    vector: string;
    source: string;
  };
  cwes: string[];
  /** CISA KEV への掲載（悪用が確認された既知の脆弱性）。 */
  kev: { listed: boolean; added?: string };
  exploitation: 'confirmed' | 'reported' | 'not-confirmed';
  affected: { ja: string; en: string };
  fixed: { ja: string; en: string };
  advisoryUrl: string;
  advisoryLabel: string;
  lessons: CveLessonLink[];
}

export interface CweInfo {
  id: string;
  name: { ja: string; en: string };
  url: string;
}

export const CWE_INFO: Record<string, CweInfo> = {
  'CWE-20': {
    id: 'CWE-20',
    name: { ja: '入力値の検証不備', en: 'Improper input validation' },
    url: 'https://cwe.mitre.org/data/definitions/20.html',
  },
  'CWE-77': {
    id: 'CWE-77',
    name: { ja: 'コマンドインジェクション', en: 'Command injection' },
    url: 'https://cwe.mitre.org/data/definitions/77.html',
  },
  'CWE-89': {
    id: 'CWE-89',
    name: { ja: 'SQL インジェクション', en: 'SQL injection' },
    url: 'https://cwe.mitre.org/data/definitions/89.html',
  },
  'CWE-119': {
    id: 'CWE-119',
    name: { ja: 'メモリバッファの境界を越えた操作', en: 'Improper restriction of operations within a memory buffer' },
    url: 'https://cwe.mitre.org/data/definitions/119.html',
  },
  'CWE-400': {
    id: 'CWE-400',
    name: { ja: '資源の枯渇', en: 'Uncontrolled resource consumption' },
    url: 'https://cwe.mitre.org/data/definitions/400.html',
  },
  'CWE-502': {
    id: 'CWE-502',
    name: { ja: '信頼できないデータのデシリアライズ', en: 'Deserialization of untrusted data' },
    url: 'https://cwe.mitre.org/data/definitions/502.html',
  },
  'CWE-506': {
    id: 'CWE-506',
    name: { ja: '悪意あるコードの埋め込み', en: 'Embedded malicious code' },
    url: 'https://cwe.mitre.org/data/definitions/506.html',
  },
  'CWE-755': {
    id: 'CWE-755',
    name: { ja: '例外処理の不備', en: 'Improper handling of exceptional conditions' },
    url: 'https://cwe.mitre.org/data/definitions/755.html',
  },
  'CWE-917': {
    id: 'CWE-917',
    name: { ja: '式言語インジェクション', en: 'Expression language injection' },
    url: 'https://cwe.mitre.org/data/definitions/917.html',
  },
};

const NVD = 'NVD (nvd.nist.gov)';
const CHECKED = '2026-12-14';

export const CVES: CveEntry[] = [
  {
    id: 'CVE-2021-44228',
    product: 'Apache Log4j2（log4j-core）',
    productEn: 'Apache Log4j2 (log4j-core)',
    summary: {
      ja: 'ログに記録される値へ細工をすると、JNDI 経由で外部の LDAP などからコードを読み込ませる Remote Code Execution が成立した。通称 Log4Shell。',
      en: 'Crafted values written to logs could make JNDI load code from an attacker-controlled LDAP endpoint, leading to remote code execution. Widely known as Log4Shell.',
    },
    published: '2021-12-10',
    lastChecked: CHECKED,
    cvss: {
      version: '3.1',
      score: 10,
      vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
      source: NVD,
    },
    cwes: ['CWE-502', 'CWE-917', 'CWE-400'],
    kev: { listed: true, added: '2021-12-10' },
    exploitation: 'confirmed',
    affected: {
      ja: '2.0-beta9 から 2.15.0（2.12.2 / 2.12.3 / 2.3.1 を除く）。log4j-core が対象。',
      en: '2.0-beta9 through 2.15.0 (excluding 2.12.2, 2.12.3 and 2.3.1). log4j-core is affected.',
    },
    fixed: {
      ja: '2.15.0 で既定の JNDI 参照を無効化、2.16.0（2.12.2 / 2.3.1 系）で該当機能を削除。',
      en: 'JNDI lookups were disabled by default in 2.15.0 and removed in 2.16.0 (and 2.12.2 / 2.3.1 lines).',
    },
    advisoryUrl: 'https://logging.apache.org/log4j/2.x/security.html',
    advisoryLabel: 'Apache Log4j Security Vulnerabilities',
    lessons: [
      {
        slug: 'dependency-risk',
        relation: 'reference',
        note: {
          ja: '利用ライブラリの既知脆弱性を把握し、更新と代替の判断をするところが共通する。',
          en: 'The shared point is tracking known vulnerabilities in dependencies and deciding on updates or alternatives.',
        },
      },
      {
        slug: 'command-injection',
        relation: 'reference',
        note: {
          ja: '入力が解釈される経路（ここでは JNDI の参照）を断つという考え方が同じ。',
          en: 'The idea of cutting off the path where input is interpreted — here a JNDI lookup — is the same.',
        },
      },
    ],
  },
  {
    id: 'CVE-2023-34362',
    product: 'Progress MOVEit Transfer',
    productEn: 'Progress MOVEit Transfer',
    summary: {
      ja: 'ファイル転送製品の Web インターフェースに SQL インジェクションがあり、未認証で任意の SQL を実行できた。',
      en: 'A SQL injection in the web interface of a managed file transfer product allowed unauthenticated attackers to run arbitrary SQL.',
    },
    published: '2023-06-02',
    lastChecked: CHECKED,
    cvss: {
      version: '3.1',
      score: 9.8,
      vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
      source: NVD,
    },
    cwes: ['CWE-89'],
    kev: { listed: true, added: '2023-06-02' },
    exploitation: 'confirmed',
    affected: {
      ja: 'Progress の勧告に記載された MOVEit Transfer の各版（修正版より前）。',
      en: 'MOVEit Transfer versions listed in the Progress advisory, before the fixed releases.',
    },
    fixed: {
      ja: '2023.0.1、2022.1.5、2021.1.5 以降。ベンダーの勧告に従って更新する。',
      en: '2023.0.1, 2022.1.5, 2021.1.5 or later. Follow the vendor advisory.',
    },
    advisoryUrl: 'https://community.progress.com/s/article/MOVEit-Transfer-Critical-Vulnerability-31May2023',
    advisoryLabel: 'Progress: MOVEit Transfer critical vulnerability',
    lessons: [
      {
        slug: 'sql-injection',
        relation: 'direct',
        note: {
          ja: 'SQL インジェクションそのもの。プレースホルダと入力の扱いを学ぶ教材。',
          en: 'This is SQL injection itself: the lesson covers placeholders and handling of input.',
        },
      },
      {
        slug: 'dependency-risk',
        relation: 'reference',
        note: {
          ja: '外部製品の脆弱性を、自社の管理対象として追跡する必要がある。',
          en: 'Vulnerabilities in third-party products still have to be tracked as part of your own estate.',
        },
      },
    ],
  },
  {
    id: 'CVE-2023-4966',
    product: 'Citrix NetScaler ADC / NetScaler Gateway',
    productEn: 'Citrix NetScaler ADC / NetScaler Gateway',
    summary: {
      ja: '特定の設定の NetScaler で、境界外読み取りによりセッション情報が漏えいし得た。通称 Citrix Bleed。',
      en: 'On configured NetScaler appliances, an out-of-bounds read could leak session information. Widely known as Citrix Bleed.',
    },
    published: '2023-10-10',
    lastChecked: CHECKED,
    cvss: {
      version: '3.1',
      score: 7.5,
      vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N',
      source: NVD,
    },
    cwes: ['CWE-119'],
    kev: { listed: true, added: '2023-10-18' },
    exploitation: 'confirmed',
    affected: {
      ja: 'NetScaler ADC / Gateway の、ベンダー勧告に記載された版（Gateway または AAA 仮想サーバーとして構成した場合）。',
      en: 'NetScaler ADC / Gateway versions listed in the vendor advisory, when configured as a Gateway or AAA virtual server.',
    },
    fixed: {
      ja: 'ベンダー勧告 CTX579459 の修正版（14.1-8.50、13.1-49.15、13.0-92.21 など）へ更新する。',
      en: 'Update to the fixed builds in CTX579459 (14.1-8.50, 13.1-49.15, 13.0-92.21 and related).',
    },
    advisoryUrl: 'https://support.citrix.com/article/CTX579459',
    advisoryLabel: 'Citrix: CTX579459',
    lessons: [
      {
        slug: 'session-idor',
        relation: 'reference',
        note: {
          ja: 'セッションの持ち主を確認する設計と、漏えい時の影響の大きさが関係する。',
          en: 'Designs that verify who owns a session, and the impact when session data leaks, are related.',
        },
      },
      {
        slug: 'reverse-proxy-tls',
        relation: 'reference',
        note: {
          ja: '境界の機器（リバースプロキシ）の更新と設定が、防御の前提になる。',
          en: 'Updating and configuring the edge device (reverse proxy) is a precondition for the defense.',
        },
      },
    ],
  },
  {
    id: 'CVE-2017-5638',
    product: 'Apache Struts 2（Jakarta Multipart parser）',
    productEn: 'Apache Struts 2 (Jakarta Multipart parser)',
    summary: {
      ja: 'Content-Type ヘッダの解析不備を通じて、式言語（OGNL）の評価を悪用した任意コード実行が成立した。',
      en: 'A parsing flaw in the Content-Type header allowed expression language (OGNL) evaluation to be abused for remote code execution.',
    },
    published: '2017-03-11',
    lastChecked: CHECKED,
    cvss: {
      version: '3.1',
      score: 9.8,
      vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',
      source: NVD,
    },
    cwes: ['CWE-755'],
    kev: { listed: true, added: '2021-11-03' },
    exploitation: 'confirmed',
    affected: {
      ja: 'Struts 2.3.5 から 2.3.31、2.5 から 2.5.10（Jakarta Multipart parser を使用する構成）。',
      en: 'Struts 2.3.5 to 2.3.31 and 2.5 to 2.5.10, when the Jakarta Multipart parser is used.',
    },
    fixed: {
      ja: '2.3.32 または 2.5.10.1 以降（S2-045）。',
      en: '2.3.32 or 2.5.10.1 and later (S2-045).',
    },
    advisoryUrl: 'https://cwiki.apache.org/confluence/display/WW/S2-045',
    advisoryLabel: 'Apache Struts S2-045',
    lessons: [
      {
        slug: 'command-injection',
        relation: 'reference',
        note: {
          ja: '入力の解釈を許す経路が、最終的にコード実行へつながる点が共通する。',
          en: 'The common point is that a path which interprets input ends in code execution.',
        },
      },
      {
        slug: 'dependency-risk',
        relation: 'reference',
        note: {
          ja: 'フレームワークの更新を計画的に適用する必要がある。',
          en: 'Framework updates need to be applied on a planned basis.',
        },
      },
    ],
  },
  {
    id: 'CVE-2024-3400',
    product: 'Palo Alto Networks PAN-OS（GlobalProtect）',
    productEn: 'Palo Alto Networks PAN-OS (GlobalProtect)',
    summary: {
      ja: 'GlobalProtect の機能にコマンドインジェクションがあり、未認証で root 権限のコマンド実行が可能とされた。',
      en: 'A command injection in the GlobalProtect feature was reported to allow unauthenticated command execution with root privileges.',
    },
    published: '2024-04-12',
    lastChecked: CHECKED,
    cvss: {
      version: '3.1',
      score: 10,
      vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
      source: NVD,
    },
    cwes: ['CWE-77', 'CWE-20'],
    kev: { listed: true, added: '2024-04-12' },
    exploitation: 'confirmed',
    affected: {
      ja: 'GlobalProtect ゲートウェイまたはポータルを有効にした PAN-OS 10.2 / 11.0 / 11.1 の特定版。',
      en: 'Specific PAN-OS 10.2 / 11.0 / 11.1 versions with GlobalProtect gateway or portal enabled.',
    },
    fixed: {
      ja: '10.2.9-h1、11.0.4-h1、11.1.2-h3 以降（その後さらに更新あり）。ベンダー勧告を確認する。',
      en: '10.2.9-h1, 11.0.4-h1, 11.1.2-h3 and later (later updates exist). Check the vendor advisory.',
    },
    advisoryUrl: 'https://security.paloaltonetworks.com/CVE-2024-3400',
    advisoryLabel: 'Palo Alto Networks security advisory',
    lessons: [
      {
        slug: 'command-injection',
        relation: 'direct',
        note: {
          ja: 'コマンドインジェクションそのもの。引数の組み立て方と境界での検証を学ぶ。',
          en: 'This is command injection itself: the lesson covers building arguments and validating at the boundary.',
        },
      },
      {
        slug: 'reverse-proxy-tls',
        relation: 'reference',
        note: {
          ja: '境界機器の保守（更新・監視）が前提になる。',
          en: 'Maintenance of edge devices (updates and monitoring) is a precondition.',
        },
      },
    ],
  },
  {
    id: 'CVE-2024-3094',
    product: 'xz-utils / liblzma（5.6.0・5.6.1）',
    productEn: 'xz-utils / liblzma (5.6.0, 5.6.1)',
    summary: {
      ja: 'ビルド時の細工により、ssh 経由の認証を回避できるバックドアが混入した。悪用の確認は公表されていない。',
      en: 'Build-time tampering inserted a backdoor that could bypass authentication over ssh. Exploitation has not been reported.',
    },
    published: '2024-03-29',
    lastChecked: CHECKED,
    cvss: {
      version: '3.1',
      score: 10,
      vector: 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',
      source: NVD,
    },
    cwes: ['CWE-506'],
    kev: { listed: false },
    exploitation: 'not-confirmed',
    affected: {
      ja: 'xz 5.6.0 と 5.6.1（配布物に取り込まれた場合）。',
      en: 'xz 5.6.0 and 5.6.1, where shipped in a distribution.',
    },
    fixed: {
      ja: '5.6.2 以降、または 5.6 系を同梱しない版へ戻す。',
      en: '5.6.2 or later, or revert to a release that does not bundle 5.6.x.',
    },
    advisoryUrl: 'https://www.openwall.com/lists/oss-security/2024/03/29/4',
    advisoryLabel: 'oss-security: backdoor in xz/liblzma',
    lessons: [
      {
        slug: 'dependency-risk',
        relation: 'reference',
        note: {
          ja: '依存の出所・ビルド経路を確認するという点が共通する。',
          en: 'The common point is checking where a dependency comes from and how it is built.',
        },
      },
      {
        slug: 'defense-in-depth',
        relation: 'reference',
        note: {
          ja: '単一の対策に頼らず、検知と監視を重ねる必要がある例。',
          en: 'An example of why detection and monitoring are layered rather than relying on one control.',
        },
      },
    ],
  },
];

export function cveById(id: string): CveEntry | undefined {
  return CVES.find((entry) => entry.id === id);
}

/** 教材から参照されている CVE（一般的な参考としての対応）。 */
export function cvesForLesson(slug: string): CveEntry[] {
  return CVES.filter((entry) => entry.lessons.some((lesson) => lesson.slug === slug));
}

export function cweInfo(id: string): CweInfo | undefined {
  return CWE_INFO[id];
}
