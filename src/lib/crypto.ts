import { fromBase64, getSubtle, randomBytes, toBase64, toHex, utf8 } from './webcrypto';

/** SHA-256 の 16 進ダイジェスト。 */
export async function sha256Hex(text: string): Promise<string> {
  const digest = await getSubtle().digest('SHA-256', utf8(text));
  return toHex(new Uint8Array(digest));
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await getSubtle().importKey(
    'raw',
    utf8(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await getSubtle().sign('HMAC', key, utf8(message));
  return toHex(new Uint8Array(signature));
}

async function aesKey(keyText: string): Promise<CryptoKey> {
  const digest = await getSubtle().digest('SHA-256', utf8(keyText));
  return getSubtle().importKey('raw', digest, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

export interface AesResult {
  iv: string;
  ciphertext: string;
}

/** 共通鍵（AES-256-GCM）で暗号化する。鍵は文字列から SHA-256 で導出。 */
export async function aesGcmEncrypt(keyText: string, plaintext: string): Promise<AesResult> {
  const iv = randomBytes(12);
  const cipher = await getSubtle().encrypt(
    { name: 'AES-GCM', iv },
    await aesKey(keyText),
    utf8(plaintext),
  );
  return { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(cipher)) };
}

export async function aesGcmDecrypt(
  keyText: string,
  ivB64: string,
  dataB64: string,
): Promise<string> {
  const plain = await getSubtle().decrypt(
    { name: 'AES-GCM', iv: fromBase64(ivB64) },
    await aesKey(keyText),
    fromBase64(dataB64),
  );
  return new TextDecoder().decode(plain);
}

/** RSA-OAEP の鍵ペア。公開鍵で暗号化し、秘密鍵でだけ復号できる。 */
export async function rsaKeyPair(): Promise<CryptoKeyPair> {
  return getSubtle().generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt'],
  );
}

export async function rsaEncrypt(publicKey: CryptoKey, text: string): Promise<string> {
  const cipher = await getSubtle().encrypt({ name: 'RSA-OAEP' }, publicKey, utf8(text));
  return toBase64(new Uint8Array(cipher));
}

export async function rsaDecrypt(privateKey: CryptoKey, dataB64: string): Promise<string> {
  const plain = await getSubtle().decrypt(
    { name: 'RSA-OAEP' },
    privateKey,
    fromBase64(dataB64),
  );
  return new TextDecoder().decode(plain);
}

export async function ecSignKeyPair(): Promise<CryptoKeyPair> {
  return getSubtle().generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ]);
}

/** 電子署名（ECDSA P-256 / SHA-256）。 */
export async function ecSign(privateKey: CryptoKey, message: string): Promise<string> {
  const signature = await getSubtle().sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    utf8(message),
  );
  return toBase64(new Uint8Array(signature));
}

export async function ecVerify(
  publicKey: CryptoKey,
  message: string,
  signatureB64: string,
): Promise<boolean> {
  return getSubtle().verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    publicKey,
    fromBase64(signatureB64),
    utf8(message),
  );
}

/** パスワードハッシュ。反復回数を増やすほど総当たりのコストが上がる。 */
export async function pbkdf2Hex(
  password: string,
  salt: string,
  iterations: number,
): Promise<string> {
  const baseKey = await getSubtle().importKey('raw', utf8(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await getSubtle().deriveBits(
    { name: 'PBKDF2', salt: utf8(salt), iterations, hash: 'SHA-256' },
    baseKey,
    256,
  );
  return toHex(new Uint8Array(bits));
}
