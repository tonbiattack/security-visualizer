import type { OwaspCategory, OwaspId } from '../../lib/practice';
import { TAXONOMY } from './taxonomy';

/** 版と確認日は、公式ページを見直したときに更新する。 */
export const OWASP_VERSION = 'OWASP Top 10:2025';
export const OWASP_CHECKED = '2026-12-10';
export const OWASP_SOURCE = 'https://top10.owasp.org/2025/';

const CATEGORY_META: Omit<OwaspCategory, 'mappings'>[] = [
  {
    id: 'A01',
    name: 'Broken Access Control',
    nameJa: 'アクセス制御の不備',
    summary:
      '認可の欠落や迂回により、本来見えない資源・操作に到達できる状態。IDOR、パストラバーサル、オープンリダイレクトなどが含まれる。',
    officialUrl: 'https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/',
    cwes: ['CWE-639', 'CWE-22', 'CWE-601'],
    gaps:
      'SSRF は 2025 に独立カテゴリがなく、到達先の制御として A01 に一部だけ関連付けた。テナント分離や API 全体の認可設計は扱わない。',
  },
  {
    id: 'A02',
    name: 'Security Misconfiguration',
    nameJa: 'セキュリティ設定の不備',
    summary:
      '既定値のまま、不要な機能の有効化、過剰な権限、ヘッダや CORS の設定漏れなど、設定に起因する弱点。',
    officialUrl: 'https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/',
    cwes: ['CWE-942', 'CWE-1021', 'CWE-614', 'CWE-1004', 'CWE-1275', 'CWE-209'],
    gaps: 'クラウドの IAM・ネットワーク設定や IaC の監査は扱わない。',
  },
  {
    id: 'A03',
    name: 'Software Supply Chain Failures',
    nameJa: 'ソフトウェアサプライチェーンの失敗',
    summary:
      '依存ライブラリ、ビルド、配布の経路に潜む弱点。脆弱な依存や、供給元の信頼を破る攻撃が含まれる。',
    officialUrl: 'https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/',
    cwes: ['CWE-1104', 'CWE-1395'],
    gaps: 'ビルドパイプラインの署名・SBOM の運用・レジストリの保護は扱わない。',
  },
  {
    id: 'A04',
    name: 'Cryptographic Failures',
    nameJa: '暗号の失敗',
    summary:
      '平文通信、弱い暗号、鍵や乱数の扱いの誤りなど、暗号にまつわる保護の失敗。',
    officialUrl: 'https://top10.owasp.org/2025/A04_2025-Cryptographic_Failures/',
    cwes: ['CWE-319', 'CWE-327', 'CWE-330', 'CWE-328', 'CWE-916', 'CWE-347'],
    gaps: 'KMS / HSM の鍵管理、暗号プロトコルの実装詳細、暗号資産は扱わない。',
  },
  {
    id: 'A05',
    name: 'Injection',
    nameJa: 'インジェクション',
    summary:
      '入力が命令・構文として解釈され、意図しない処理が実行される弱点。XSS、SQLi、OS コマンドなど。',
    officialUrl: 'https://top10.owasp.org/2025/A05_2025-Injection/',
    cwes: ['CWE-79', 'CWE-89', 'CWE-78'],
    gaps: 'テンプレート・LDAP・NoSQL・ヘッダインジェクションは未対応。',
  },
  {
    id: 'A06',
    name: 'Insecure Design',
    nameJa: '安全でない設計',
    summary:
      '実装の不具合ではなく、設計段階で脅威を織り込めていないことによる弱点。',
    officialUrl: 'https://top10.owasp.org/2025/A06_2025-Insecure_Design/',
    cwes: ['CWE-352', 'CWE-693'],
    gaps: '脅威モデリング、ビジネスロジックの悪用、レート制限の設計は扱わない。',
  },
  {
    id: 'A07',
    name: 'Authentication Failures',
    nameJa: '認証の失敗',
    summary:
      '認証・セッション・トークンの扱いの誤り。セッション固定、トークン検証漏れ、OAuth の実装不備など。',
    officialUrl: 'https://top10.owasp.org/2025/A07_2025-Authentication_Failures/',
    cwes: ['CWE-384', 'CWE-287', 'CWE-601', 'CWE-347'],
    gaps: 'MFA の実装、パスワードリセット、アカウント列挙の対策は扱わない。',
  },
  {
    id: 'A08',
    name: 'Software or Data Integrity Failures',
    nameJa: 'ソフトウェア・データの整合性の失敗',
    summary:
      '署名やハッシュの検証漏れ、信頼できない更新経路など、データやソフトウェアの完全性に関わる弱点。',
    officialUrl:
      'https://top10.owasp.org/2025/A08_2025-Software_or_Data_Integrity_Failures/',
    cwes: ['CWE-347', 'CWE-345'],
    gaps: 'CI/CD の署名検証、更新ファイルの完全性、デシリアライズは扱わない。',
  },
  {
    id: 'A09',
    name: 'Security Logging and Alerting Failures',
    nameJa: 'セキュリティログとアラートの失敗',
    summary:
      '侵害や異常を検知・記録・通知できないこと。監査ログの不足や、アラートの未整備が含まれる。',
    officialUrl:
      'https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/',
    cwes: [],
    gaps:
      'このサイトにログ設計・検知・アラートの教材はない。エラー情報の教材がログの一部に触れるだけである。',
  },
  {
    id: 'A10',
    name: 'Mishandling of Exceptional Conditions',
    nameJa: '例外条件の扱いの失敗',
    summary:
      'エラーや異常系の処理を誤り、情報を漏らす・安全側に倒れない・復旧できない状態。',
    officialUrl:
      'https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/',
    cwes: ['CWE-209'],
    gaps: 'リソース枯渇、フェイルオープン、例外分岐の網羅的な検証は扱わない。',
  },
];

export const OWASP_CATEGORIES: OwaspCategory[] = CATEGORY_META.map((meta) => ({
  ...meta,
  mappings: TAXONOMY.flatMap((lesson) =>
    lesson.owasp
      .filter((entry) => entry.category === meta.id)
      .map((entry) => ({ lessonSlug: lesson.slug, level: entry.level, note: entry.note })),
  ),
}));

export const OWASP_MAP = new Map(OWASP_CATEGORIES.map((category) => [category.id, category]));

export function owaspOf(slug: string): OwaspId[] {
  return TAXONOMY.find((lesson) => lesson.slug === slug)?.owasp.map((entry) => entry.category) ?? [];
}
