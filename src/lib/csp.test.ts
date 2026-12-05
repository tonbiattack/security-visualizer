import { describe, expect, it } from 'vitest';
import { evaluateCsp, type CspPolicy } from './csp';

function policy(overrides: Partial<CspPolicy> = {}): CspPolicy {
  return {
    hasInlineScript: false,
    unsafeInline: false,
    nonce: false,
    allowCdn: false,
    usesCdn: false,
    frameAncestors: 'none',
    ...overrides,
  };
}

describe('evaluateCsp', () => {
  it("'unsafe-inline' を許可すると危険と判定する", () => {
    const result = evaluateCsp(policy({ unsafeInline: true }));
    expect(result.verdict).toBe('bad');
    expect(result.inlineAllowed).toBe(true);
    expect(result.header).toContain("'unsafe-inline'");
  });

  it('nonce を発行したインラインスクリプトは許可される', () => {
    const result = evaluateCsp(policy({ hasInlineScript: true, nonce: true }));
    expect(result.inlineAllowed).toBe(true);
    expect(result.verdict).toBe('ok');
    expect(result.header).toContain("'nonce-r4nd0m'");
  });

  it('インラインスクリプトがあるのに許可が無いと動作が壊れる', () => {
    const result = evaluateCsp(policy({ hasInlineScript: true }));
    expect(result.inlineAllowed).toBe(false);
    expect(result.verdict).toBe('warn');
    expect(result.notes.join(' ')).toContain('ブロック');
  });

  it('frame-ancestors 未設定はクリックジャッキングの警告になる', () => {
    const result = evaluateCsp(policy({ frameAncestors: 'unset' }));
    expect(result.framingBlocked).toBe(false);
    expect(result.verdict).toBe('warn');
    expect(result.notes.join(' ')).toContain('クリックジャッキング');
  });

  it('CDN を使っているのに許可が無ければブロックされる', () => {
    const result = evaluateCsp(policy({ usesCdn: true }));
    expect(result.cdnAllowed).toBe(false);
    expect(result.notes.join(' ')).toContain('CDN');
  });

  it('frame-ancestors self はヘッダーに反映される', () => {
    const result = evaluateCsp(policy({ frameAncestors: 'self' }));
    expect(result.header).toContain("frame-ancestors 'self'");
    expect(result.framingBlocked).toBe(true);
  });
});
