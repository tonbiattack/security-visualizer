/**
 * Web Crypto の薄いラッパー。
 * ブラウザでも Node（テスト）でも同じ関数を使えるようにする。
 */

/** Web Crypto に渡せるバイト列（ArrayBuffer 裏付け）。 */
export type Bytes = Uint8Array<ArrayBuffer>

export function getCrypto(): Crypto {
  const c = globalThis.crypto as Crypto | undefined
  if (!c || !c.subtle) {
    throw new Error('Web Crypto API が利用できません')
  }
  return c
}

export function getSubtle(): SubtleCrypto {
  return getCrypto().subtle
}

export function toBase64(bytes: Uint8Array<ArrayBufferLike>): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary)
}

export function fromBase64(value: string): Bytes {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function toHex(bytes: Uint8Array<ArrayBufferLike>): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export function utf8(value: string): Bytes {
  return new TextEncoder().encode(value)
}

export function randomBytes(length: number): Bytes {
  const bytes = new Uint8Array(length)
  getCrypto().getRandomValues(bytes)
  return bytes
}
