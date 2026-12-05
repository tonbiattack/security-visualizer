// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  aesGcmDecrypt,
  aesGcmEncrypt,
  ecSign,
  ecSignKeyPair,
  ecVerify,
  hmacSha256Hex,
  pbkdf2Hex,
  rsaDecrypt,
  rsaEncrypt,
  rsaKeyPair,
  sha256Hex,
} from './crypto';

describe('sha256Hex', () => {
  it('既知のテストベクタと一致する', async () => {
    await expect(sha256Hex('abc')).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});

describe('hmacSha256Hex', () => {
  it('既知のテストベクタと一致する', async () => {
    await expect(hmacSha256Hex('key', 'The quick brown fox jumps over the lazy dog')).resolves.toBe(
      'f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8',
    );
  });

  it('鍵が違えば結果も違う', async () => {
    expect(await hmacSha256Hex('a', 'message')).not.toBe(await hmacSha256Hex('b', 'message'));
  });
});

describe('AES-GCM', () => {
  it('暗号化した文を同じ鍵で復号できる', async () => {
    const { iv, ciphertext } = await aesGcmEncrypt('パスフレーズ', '秘密のメモ');
    await expect(aesGcmDecrypt('パスフレーズ', iv, ciphertext)).resolves.toBe('秘密のメモ');
  });

  it('毎回 IV が変わる', async () => {
    const first = await aesGcmEncrypt('key', 'same');
    const second = await aesGcmEncrypt('key', 'same');
    expect(first.iv).not.toBe(second.iv);
  });

  it('鍵が違うと復号に失敗する', async () => {
    const { iv, ciphertext } = await aesGcmEncrypt('key', 'secret');
    await expect(aesGcmDecrypt('wrong-key', iv, ciphertext)).rejects.toThrow();
  });
});

describe('RSA-OAEP', () => {
  it('公開鍵で暗号化し、秘密鍵で復号できる', async () => {
    const pair = await rsaKeyPair();
    const encrypted = await rsaEncrypt(pair.publicKey, '公開鍵で包んだ文');
    await expect(rsaDecrypt(pair.privateKey, encrypted)).resolves.toBe('公開鍵で包んだ文');
  });
});

describe('ECDSA', () => {
  it('署名を検証できる', async () => {
    const pair = await ecSignKeyPair();
    const signature = await ecSign(pair.privateKey, '改ざんされていない文面');
    expect(await ecVerify(pair.publicKey, '改ざんされていない文面', signature)).toBe(true);
  });

  it('文面が変わると検証に失敗する', async () => {
    const pair = await ecSignKeyPair();
    const signature = await ecSign(pair.privateKey, '元の文面');
    expect(await ecVerify(pair.publicKey, '書き換えた文面', signature)).toBe(false);
  });
});

describe('PBKDF2', () => {
  it('同じ入力とソルトなら同じ結果になる', async () => {
    const salt = 'demo-salt';
    expect(await pbkdf2Hex('password', salt, 1000)).toBe(await pbkdf2Hex('password', salt, 1000));
  });

  it('ソルトが違えば結果も違う', async () => {
    const first = await pbkdf2Hex('password', 'salt-a', 1000);
    const second = await pbkdf2Hex('password', 'salt-b', 1000);
    expect(first).not.toBe(second);
    expect(first).toMatch(/^[0-9a-f]{64}$/);
  });
});
