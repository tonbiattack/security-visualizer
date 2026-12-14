import { describe, expect, it } from 'vitest';
import { DNS_DEFAULTS, resolveName } from './dns';

const all: typeof DNS_DEFAULTS = { dnssec: true, encryptedTransport: true, cachePoisoned: false, registrarMfa: true };

describe('resolveName', () => {
  it('全て有効なら ok で本物の IP を返す', () => {
    const r = resolveName(all);
    expect(r.level).toBe('ok');
    expect(r.answer).toBe('203.0.113.10');
  });
  it('既定では DNSSEC・暗号化・登録業者の保護が無く risk', () => {
    const r = resolveName(DNS_DEFAULTS);
    expect(r.level).toBe('risk');
    expect(r.findings.map((f) => f.id)).toEqual(expect.arrayContaining(['dnssec', 'transport', 'registrar']));
  });
  it('キャッシュ汚染かつ DNSSEC 無しは偽 IP を返す', () => {
    const r = resolveName({ ...all, dnssec: false, cachePoisoned: true });
    expect(r.answer).toBe('198.51.100.66');
    expect(r.tampered).toBe(true);
  });
  it('DNSSEC があればキャッシュ汚染でも偽 IP を採用しない', () => {
    const r = resolveName({ ...all, cachePoisoned: true });
    expect(r.answer).toBe('203.0.113.10');
    expect(r.tampered).toBe(false);
  });
  it('暗号化が無いと傍受される', () => {
    expect(resolveName({ ...all, encryptedTransport: false }).eavesdropped).toBe(true);
  });
});
