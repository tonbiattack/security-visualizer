export type SecretSeverity = 'critical' | 'high' | 'medium';

export interface SecretFinding {
  rule: string;
  severity: SecretSeverity;
  /** 1 始まりの行番号 */
  line: number;
  /** 該当行の抜粋（値は先頭 8 文字までに伏せる） */
  excerpt: string;
  label: string;
  advice: string;
}

export interface SecretScan {
  findings: SecretFinding[];
  segments: number;
}

const RULES: {
  rule: string;
  severity: SecretSeverity;
  pattern: RegExp;
  ja: { label: string; advice: string };
  en: { label: string; advice: string };
}[] = [
  {
    rule: 'private-key',
    severity: 'critical',
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    ja: { label: '秘密鍵', advice: '秘密鍵はリポジトリにもビルド成果物にも置かない。KMS やシークレット管理サービスから実行時に読む。' },
    en: { label: 'Private key', advice: 'Never put a private key in the repository or build output. Read it at runtime from a KMS or secrets manager.' },
  },
  {
    rule: 'cloud-key',
    severity: 'critical',
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
    ja: { label: 'クラウドのアクセスキー', advice: 'IAM の長期キーは発行せず、ロールや短期トークンを使う。漏れた疑いがあればすぐに無効化する。' },
    en: { label: 'Cloud access key', advice: 'Avoid long-lived IAM keys; use roles or short-lived tokens. Revoke immediately if exposed.' },
  },
  {
    rule: 'token',
    severity: 'critical',
    pattern: /\b(?:sk|pk|rk|ghp|gho|ghs|xox[baprs])_[A-Za-z0-9_-]{16,}\b/,
    ja: { label: 'API トークンらしき文字列', advice: 'トークンはコードに埋め込まず、環境変数やシークレットストアから注入する。' },
    en: { label: 'API-token-like string', advice: 'Do not embed tokens in code; inject them from environment variables or a secrets store.' },
  },
  {
    rule: 'jwt',
    severity: 'high',
    pattern: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
    ja: { label: 'JWT（署名付きトークン）', advice: '実際の JWT をサンプルやテストに固定しない。期限を短くし、漏洩時の失効手段を用意する。' },
    en: { label: 'JWT (signed token)', advice: 'Do not pin real JWTs in samples or tests. Keep lifetimes short and have a revocation path.' },
  },
  {
    rule: 'password-assignment',
    severity: 'high',
    pattern: /(?:password|passwd|pwd|secret|api[_-]?key)\s*[:=]\s*['"][^'"]{4,}['"]/i,
    ja: { label: 'パスワード・秘密値の直接代入', advice: '値は設定ファイルや環境変数から読む。フロントエンドのコードには絶対に置かない。' },
    en: { label: 'Literal password or secret', advice: 'Read the value from configuration or environment variables. Never ship it in front-end code.' },
  },
  {
    rule: 'connection-string',
    severity: 'high',
    pattern: /\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s@]+@/i,
    ja: { label: '認証情報入りの接続文字列', advice: '接続文字列はサーバー側の設定に置き、パスワードはシークレットストアで管理する。' },
    en: { label: 'Connection string with credentials', advice: 'Keep connection strings in server-side configuration and the password in a secrets store.' },
  },
  {
    rule: 'client-env',
    severity: 'medium',
    pattern: /(?:NEXT_PUBLIC_|VITE_|REACT_APP_)[A-Z0-9_]*(?:SECRET|KEY|TOKEN|PASSWORD)/,
    ja: { label: '公開ビルドに載る環境変数', advice: '公開接頭辞の付いた変数はブラウザに配布される。サーバー専用の秘密には使わない。' },
    en: { label: 'Env var shipped to the browser', advice: 'Variables with a public prefix are delivered to the browser. Do not use them for server-only secrets.' },
  },
];

const SAMPLE_REDACT = 8;

function excerptOf(line: string, match: string): string {
  const trimmed = line.trim();
  const visible = match.length > SAMPLE_REDACT ? `${match.slice(0, SAMPLE_REDACT)}…` : match;
  const masked = trimmed.replace(match, visible);
  return `${masked.slice(0, 60)}${masked.length > 60 ? '…' : ''}`;
}

export function scanSecrets(text: string, lang: 'ja' | 'en' = 'ja'): SecretScan {
  const findings: SecretFinding[] = [];
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const rule of RULES) {
      const match = rule.pattern.exec(line);
      if (!match) continue;
      const copy = lang === 'en' ? rule.en : rule.ja;
      findings.push({
        rule: rule.rule,
        severity: rule.severity,
        line: index + 1,
        excerpt: excerptOf(line, match[0]),
        label: copy.label,
        advice: copy.advice,
      });
      break;
    }
  });
  return { findings, segments: lines.filter((line) => line.trim().length > 0).length };
}

export const HIGH_RISK: SecretSeverity[] = ['critical', 'high'];
