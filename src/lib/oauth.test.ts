// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { challengeFor, evaluateOAuth, newVerifier, type OAuthInput } from './oauth';

function input(overrides: Partial<OAuthInput> = {}): OAuthInput {
  return {
    usePkce: true,
    useStateParam: true,
    strictRedirect: true,
    attackerHasCode: false,
    attackerHasVerifier: false,
    attackerInjectsCode: false,
    ...overrides,
  };
}

describe('newVerifier / challengeFor', () => {
  it('verifier は指定した長さの URL 安全な文字列になる', () => {
    const verifier = newVerifier(64);
    expect(verifier).toHaveLength(64);
    expect(verifier).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('S256 challenge は verifier から決定的に計算される', async () => {
    const first = await challengeFor('abcdefghijklmnopqrstuvwxyz0123456789-._~');
    const second = await challengeFor('abcdefghijklmnopqrstuvwxyz0123456789-._~');
    expect(first).toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it('verifier が違えば challenge も違う', async () => {
    expect(await challengeFor('a'.repeat(43))).not.toBe(await challengeFor('b'.repeat(43)));
  });
});

describe('evaluateOAuth', () => {
  it('PKCE ありで横取りされても、verifier が無ければトークンは発行されない', () => {
    const result = evaluateOAuth(input({ attackerHasCode: true }));
    expect(result.codeIntercepted).toBe(true);
    expect(result.tokenIssuedTo).toBe('client');
    expect(result.verdict).toBe('ok');
  });

  it('PKCE が無いと横取りした認可コードがトークンに交換される', () => {
    const result = evaluateOAuth(input({ usePkce: false, attackerHasCode: true }));
    expect(result.tokenIssuedTo).toBe('attacker');
    expect(result.verdict).toBe('bad');
  });

  it('verifier まで漏れていれば PKCE は防げない', () => {
    const result = evaluateOAuth(input({ attackerHasCode: true, attackerHasVerifier: true }));
    expect(result.tokenIssuedTo).toBe('attacker');
    expect(result.notes.join(' ')).toContain('code_verifier');
  });

  it('state が無いとログイン CSRF が成立する', () => {
    const result = evaluateOAuth(input({ useStateParam: false, attackerInjectsCode: true }));
    expect(result.loginCsrf).toBe(true);
    expect(result.verdict).toBe('bad');
    expect(result.summary).toContain('攻撃者のアカウント');
  });

  it('state を照合すればログイン CSRF は成立しない', () => {
    const result = evaluateOAuth(input({ attackerInjectsCode: true }));
    expect(result.loginCsrf).toBe(false);
    expect(result.verdict).toBe('ok');
  });

  it('redirect_uri の検証が緩いと警告になる', () => {
    const result = evaluateOAuth(input({ strictRedirect: false }));
    expect(result.verdict).toBe('warn');
    expect(result.notes.join(' ')).toContain('redirect_uri');
  });
});
