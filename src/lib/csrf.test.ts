import { describe, expect, it } from 'vitest';
import { evaluateCsrf, type CsrfInput } from './csrf';

function input(overrides: Partial<CsrfInput> = {}): CsrfInput {
  return { defense: 'none', attackerKnowsToken: false, crossSite: true, ...overrides };
}

describe('evaluateCsrf', () => {
  it('対策なしのクロスサイト POST は成立する', () => {
    const result = evaluateCsrf(input());
    expect(result.cookieSent).toBe(true);
    expect(result.executed).toBe(true);
    expect(result.verdict).toBe('bad');
  });

  it('トークン照合があれば成立しない', () => {
    const result = evaluateCsrf(input({ defense: 'token' }));
    expect(result.tokenChecked).toBe(true);
    expect(result.executed).toBe(false);
    expect(result.verdict).toBe('ok');
  });

  it('SameSite により Cookie が送られず成立しない', () => {
    const result = evaluateCsrf(input({ defense: 'samesite' }));
    expect(result.cookieSent).toBe(false);
    expect(result.executed).toBe(false);
  });

  it('同一サイトからのリクエストは SameSite でも成立する', () => {
    const result = evaluateCsrf(input({ defense: 'samesite', crossSite: false }));
    expect(result.cookieSent).toBe(true);
    expect(result.executed).toBe(true);
  });

  it('攻撃者がトークンを知っていると警告付きで成立する', () => {
    const result = evaluateCsrf(input({ defense: 'token', attackerKnowsToken: true }));
    expect(result.executed).toBe(true);
    expect(result.verdict).toBe('warn');
    expect(result.notes.join(' ')).toContain('XSS');
  });
});
