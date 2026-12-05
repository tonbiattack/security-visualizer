// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { decodeJwt, fromBase64Url, samplePayload, signJwt, toBase64Url, verifyJwt } from './jwt';

const secret = 'test-secret';

describe('base64url', () => {
  it('往復変換できる', () => {
    const text = '日本語のクレーム {"sub":"u-alice"}';
    expect(fromBase64Url(toBase64Url(text))).toBe(text);
  });

  it('+ / = を含まない', () => {
    const encoded = toBase64Url('???>>>~~~');
    expect(encoded).not.toMatch(/[+/=]/);
  });
});

describe('signJwt / verifyJwt', () => {
  it('署名したトークンは検証を通る', async () => {
    const token = await signJwt(samplePayload(), secret);
    await expect(verifyJwt(token, secret)).resolves.toMatchObject({ valid: true });
  });

  it('本文を書き換えると署名が一致しない', async () => {
    const token = await signJwt(samplePayload(), secret);
    const [header, , signature] = token.split('.');
    const tampered = `${header}.${toBase64Url(JSON.stringify(samplePayload({ role: 'admin' })))}.${signature}`;
    const result = await verifyJwt(tampered, secret);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('署名');
  });

  it('別の鍵では検証できない', async () => {
    const token = await signJwt(samplePayload(), secret);
    const result = await verifyJwt(token, 'another-secret');
    expect(result.valid).toBe(false);
  });

  it('alg: none を拒否する', async () => {
    const header = toBase64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = toBase64Url(JSON.stringify(samplePayload()));
    const result = await verifyJwt(`${header}.${payload}.`, secret);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('alg: none');
  });

  it('有効期限切れを拒否する', async () => {
    const token = await signJwt(samplePayload({ exp: Math.floor(Date.now() / 1000) - 10 }), secret);
    const result = await verifyJwt(token, secret);
    expect(result.valid).toBe(false);
    expect(result.reason).toContain('有効期限');
  });

  it('形式が違う文字列は検証できない', async () => {
    await expect(verifyJwt('not-a-jwt', secret)).resolves.toMatchObject({ valid: false });
  });
});

describe('decodeJwt', () => {
  it('ヘッダーと本文を取り出せる', async () => {
    const token = await signJwt(samplePayload({ role: 'admin' }), secret);
    const decoded = decodeJwt(token);
    expect(decoded?.header.alg).toBe('HS256');
    expect(decoded?.payload.role).toBe('admin');
    expect(decoded?.parts).toHaveLength(3);
  });

  it('3 部構成でなければ null を返す', () => {
    expect(decodeJwt('a.b')).toBeNull();
    expect(decodeJwt('a.b.c.d')).toBeNull();
  });

  it('本文が JSON でなければ null を返す', () => {
    expect(decodeJwt(`${toBase64Url('{}')}.${toBase64Url('not json')}.sig`)).toBeNull();
  });
});
