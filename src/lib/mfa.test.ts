import { describe, expect, it } from 'vitest';
import { ATTACKS, AUTH_METHODS, evaluateMethod } from './mfa';

const method = (id: string) => {
  const m = AUTH_METHODS.find((x) => x.id === id);
  if (!m) throw new Error('missing ' + id);
  return m;
};
const attack = (id: string) => {
  const a = ATTACKS.find((x) => x.id === id);
  if (!a) throw new Error('missing ' + id);
  return a;
};

describe('evaluateMethod', () => {
  it('パスワードは偽サイトに耐性がない', () => {
    expect(evaluateMethod(method('password'), attack('phish')).blocked).toBe(false);
  });
  it('TOTP は偽サイトにコードを渡してしまう', () => {
    expect(evaluateMethod(method('totp'), attack('phish')).blocked).toBe(false);
  });
  it('パスキーは偽サイト・再送を防ぐ', () => {
    expect(evaluateMethod(method('passkey'), attack('phish')).blocked).toBe(true);
    expect(evaluateMethod(method('passkey'), attack('replay')).blocked).toBe(true);
  });
  it('パスキーでも回復手続きが弱ければ迂回される', () => {
    expect(evaluateMethod(method('passkey'), attack('recovery')).blocked).toBe(false);
  });
  it('共用端末ではパスキーの利点が限定的になる', () => {
    expect(evaluateMethod(method('passkey'), attack('shared')).blocked).toBe(true);
    expect(evaluateMethod(method('totp'), attack('shared')).blocked).toBe(false);
  });
  it('存在しない id は一覧に無い', () => {
    expect(AUTH_METHODS.some((m) => (m.id as string) === 'nope')).toBe(false);
    expect(ATTACKS.some((a) => (a.id as string) === 'nope')).toBe(false);
  });
});
