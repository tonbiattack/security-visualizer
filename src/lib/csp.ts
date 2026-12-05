/**
 * CSP（Content Security Policy）とクリックジャッキング対策の判定モデル。
 * 実際のブラウザ判定ではなく、教材用に要点だけを再現する。
 */

export type Verdict = 'ok' | 'warn' | 'bad' | 'info'

export interface CspPolicy {
  /** インラインスクリプト（<script> の中身や onclick）がページに存在するか。 */
  hasInlineScript: boolean;
  /** script-src に 'unsafe-inline' を許可しているか。 */
  unsafeInline: boolean;
  /** nonce を発行してインラインスクリプトに付与しているか。 */
  nonce: boolean;
  /** 外部 CDN のスクリプトを許可しているか。 */
  allowCdn: boolean;
  /** 外部 CDN のスクリプトをページが使っているか。 */
  usesCdn: boolean;
  /** frame-ancestors の設定。 */
  frameAncestors: 'none' | 'self' | 'unset';
}

export interface CspEvaluation {
  header: string;
  inlineAllowed: boolean;
  cdnAllowed: boolean;
  framingBlocked: boolean;
  verdict: Verdict;
  summary: string;
  notes: string[];
}

export function evaluateCsp(policy: CspPolicy): CspEvaluation {
  const inlineAllowed = policy.unsafeInline || policy.nonce;
  const cdnAllowed = policy.allowCdn;
  const framingBlocked = policy.frameAncestors !== 'unset';
  const notes: string[] = [];

  const scriptSrc = ["'self'"];
  if (policy.unsafeInline) scriptSrc.push("'unsafe-inline'");
  if (policy.nonce) scriptSrc.push("'nonce-r4nd0m'");
  if (policy.allowCdn) scriptSrc.push('https://cdn.example.com');

  const directives = [`default-src 'self'`, `script-src ${scriptSrc.join(' ')}`];
  if (policy.allowCdn) directives.push(`img-src 'self' https://cdn.example.com`);
  if (policy.frameAncestors !== 'unset') {
    directives.push(`frame-ancestors ${policy.frameAncestors === 'self' ? "'self'" : "'none'"}`);
  }

  if (policy.unsafeInline) {
    notes.push(
      "'unsafe-inline' を許可すると、インラインスクリプトが実行できます。XSS で挿入されたスクリプトも同様に実行されます。",
    );
  }
  if (policy.nonce && !policy.hasInlineScript) {
    notes.push('nonce を発行していますが、対象のインラインスクリプトがありません。CSP は壊れませんが効果も限定的です。');
  }
  if (policy.hasInlineScript && !inlineAllowed) {
    notes.push(
      'インラインスクリプトが CSP でブロックされました。ページの動作が壊れるため、nonce か外部ファイルへの移動が必要です。',
    );
  }
  if (policy.usesCdn && !policy.allowCdn) {
    notes.push('外部 CDN のスクリプトがブロックされました。許可するホストを script-src に明示します。');
  }
  if (policy.frameAncestors === 'unset') {
    notes.push(
      'frame-ancestors も X-Frame-Options も無いため、他サイトが iframe で埋め込めます（クリックジャッキングが成立し得る）。',
    );
  } else {
    notes.push('frame-ancestors により、許可したオリジン以外からの埋め込みを拒否します。');
  }

  let verdict: Verdict = 'ok';
  let summary = 'CSP とフレーム制御が効いています。';

  if (policy.unsafeInline) {
    verdict = 'bad';
    summary = 'インラインスクリプトを許可しているため、XSS が成立した際の被害を抑えられません。';
  } else if (policy.hasInlineScript && !inlineAllowed) {
    verdict = 'warn';
    summary = 'XSS は抑止できますが、正規のインラインスクリプトも止まってページが壊れます。';
  } else if (policy.frameAncestors === 'unset') {
    verdict = 'warn';
    summary = 'スクリプトの制御はできていますが、クリックジャッキング対策がありません。';
  }

  return {
    header: directives.join('; '),
    inlineAllowed,
    cdnAllowed,
    framingBlocked,
    verdict,
    summary,
    notes,
  };
}
