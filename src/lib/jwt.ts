import { hmacSha256Hex } from './crypto';

function toBase64Url(input: string): string {
  return btoa(unescape(encodeURIComponent(input)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  return decodeURIComponent(escape(atob(padded + pad)));
}

export type Lang = 'ja' | 'en';

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  parts: [string, string, string];
}

export function decodeJwt(token: string): DecodedJwt | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return {
      header: JSON.parse(fromBase64Url(parts[0])) as Record<string, unknown>,
      payload: JSON.parse(fromBase64Url(parts[1])) as Record<string, unknown>,
      signature: parts[2],
      parts: [parts[0], parts[1], parts[2]],
    };
  } catch {
    return null;
  }
}

/** HS256 の JWT を作る（教材用。実運用では鍵管理が別途必要）。 */
export async function signJwt(
  payload: Record<string, unknown>,
  secret: string,
): Promise<string> {
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(JSON.stringify(payload));
  const signature = await hmacSha256Hex(secret, `${header}.${body}`);
  const signatureUrl = btoa(hexToBinary(signature))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${header}.${body}.${signatureUrl}`;
}

function hexToBinary(hex: string): string {
  let out = '';
  for (let i = 0; i < hex.length; i += 2) {
    out += String.fromCharCode(Number.parseInt(hex.slice(i, i + 2), 16));
  }
  return out;
}

export interface VerifyResult {
  valid: boolean;
  reason: string;
}

export async function verifyJwt(
  token: string,
  secret: string,
  lang: Lang = 'ja',
): Promise<VerifyResult> {
  const decoded = decodeJwt(token);
  if (!decoded) {
    return {
      valid: false,
      reason:
        lang === 'en'
          ? 'Not a JWT (three dot-separated parts).'
          : 'JWT の形式ではありません（ピリオド区切りで 3 部）。',
    };
  }

  if (decoded.header.alg === 'none') {
    return {
      valid: false,
      reason:
        lang === 'en'
          ? 'alg: none means unsigned. The verifier must always restrict the allowed algorithms.'
          : 'alg: none は署名なしを意味します。検証側は必ず許可アルゴリズムを限定します。',
    };
  }
  if (decoded.header.alg !== 'HS256') {
    return {
      valid: false,
      reason:
        lang === 'en'
          ? `Unexpected algorithm: ${String(decoded.header.alg)}`
          : `想定外のアルゴリズムです: ${String(decoded.header.alg)}`,
    };
  }

  const [header, payload, signature] = decoded.parts;
  const expectedHex = await hmacSha256Hex(secret, `${header}.${payload}`);
  const expected = btoa(hexToBinary(expectedHex))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  if (signature !== expected) {
    return {
      valid: false,
      reason:
        lang === 'en'
          ? 'The signature does not match. The header or payload was tampered with.'
          : '署名が一致しません。ヘッダーまたは本文が改ざんされています。',
    };
  }

  const exp = decoded.payload.exp;
  if (typeof exp === 'number' && exp * 1000 < Date.now()) {
    return {
      valid: false,
      reason: lang === 'en' ? 'The expiration (exp) has passed.' : '有効期限（exp）を過ぎています。',
    };
  }

  return {
    valid: true,
    reason:
      lang === 'en'
        ? 'Signature and expiration verified.'
        : '署名と有効期限を確認できました。',
  };
}

export function samplePayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    sub: 'u-alice',
    name: 'Alice',
    role: 'member',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...overrides,
  };
}

export { toBase64Url, fromBase64Url };
