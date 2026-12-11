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

export function evaluateCsp(policy: CspPolicy, lang: 'ja' | 'en' = 'ja'): CspEvaluation {
  const en = lang === 'en';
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
      en
        ? "Allowing 'unsafe-inline' lets inline scripts run. A script injected through XSS runs the same way."
        : "'unsafe-inline' を許可すると、インラインスクリプトが実行できます。XSS で挿入されたスクリプトも同様に実行されます。",
    );
  }
  if (policy.nonce && !policy.hasInlineScript) {
    notes.push(
      en
        ? 'You issue a nonce but the page has no inline script to carry it. The CSP stays valid, but the effect is limited.'
        : 'nonce を発行していますが、対象のインラインスクリプトがありません。CSP は壊れませんが効果も限定的です。',
    );
  }
  if (policy.hasInlineScript && !inlineAllowed) {
    notes.push(
      en
        ? 'The inline script was blocked by CSP. The page breaks, so add a nonce or move the script to an external file.'
        : 'インラインスクリプトが CSP でブロックされました。ページの動作が壊れるため、nonce か外部ファイルへの移動が必要です。',
    );
  }
  if (policy.usesCdn && !policy.allowCdn) {
    notes.push(
      en
        ? 'The external CDN script was blocked. List the host you trust explicitly in script-src.'
        : '外部 CDN のスクリプトがブロックされました。許可するホストを script-src に明示します。',
    );
  }
  if (policy.frameAncestors === 'unset') {
    notes.push(
      en
        ? 'With neither frame-ancestors nor X-Frame-Options, any site can embed the page in an iframe, so clickjacking becomes possible.'
        : 'frame-ancestors も X-Frame-Options も無いため、他サイトが iframe で埋め込めます（クリックジャッキングが成立し得る）。',
    );
  } else {
    notes.push(
      en
        ? 'frame-ancestors rejects embeds from every origin outside the allowlist.'
        : 'frame-ancestors により、許可したオリジン以外からの埋め込みを拒否します。',
    );
  }

  let verdict: Verdict = 'ok';
  let summary = en ? 'CSP and framing controls are in effect.' : 'CSP とフレーム制御が効いています。';

  if (policy.unsafeInline) {
    verdict = 'bad';
    summary = en
      ? 'Inline scripts are allowed, so the impact of an XSS cannot be contained.'
      : 'インラインスクリプトを許可しているため、XSS が成立した際の被害を抑えられません。';
  } else if (policy.hasInlineScript && !inlineAllowed) {
    verdict = 'warn';
    summary = en
      ? 'XSS is stopped, but the legitimate inline script is blocked too and the page breaks.'
      : 'XSS は抑止できますが、正規のインラインスクリプトも止まってページが壊れます。';
  } else if (policy.frameAncestors === 'unset') {
    verdict = 'warn';
    summary = en
      ? 'Scripts are controlled, but there is no defense against clickjacking.'
      : 'スクリプトの制御はできていますが、クリックジャッキング対策がありません。';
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
