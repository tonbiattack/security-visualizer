/**
 * 通信路の保護（HTTP / HTTPS / 証明書検証）の判定。
 * 表示的・教育的なモデルであり、実際の TLS 実装ではない。
 */

export type Lang = 'ja' | 'en'

export type TransportVerdict = 'ok' | 'warn' | 'bad'

export interface TransportInput {
  /** HTTPS（TLS）を使うか。 */
  https: boolean
  /** 証明書を検証するか。https が false のときは意味を持たない。 */
  verifyCert: boolean
  /** 表示言語。判定結果の文言だけを切り替える。 */
  lang?: Lang
}

export interface TransportResult {
  verdict: TransportVerdict
  title: string
  detail: string
  encrypted: boolean
  certificateChecked: boolean
  /** 経路上の攻撃者から見た景色。 */
  attackerSees: {
    host: string
    path: string
    body: string
    tamper: string
  }
}

const TEXT = {
  ja: {
    plain: {
      title: '平文の HTTP — 経路上でそのまま読める',
      detail:
        'リクエストとレスポンスが暗号化されていません。同じネットワークにいる第三者は、Cookie・パスワード・本文をそのまま読み、自由に書き換えられます。',
      host: 'shop.example.test — 平文で読める',
      path: '/login、検索語、API のパスがそのまま読める',
      body: 'Cookie と本文がそのまま流れる',
      tamper: '自由に書き換えられる（偽の入力フォームやスクリプトを挿入できる）',
    },
    unverified: {
      title: '暗号化はされるが、相手を確認していない',
      detail:
        'TLS で経路は暗号化されますが、証明書の検証を切ると「接続先が本物か」を確かめません。中間者が正規のサーバーを装って接続を受けられ、暗号化された内容をそのまま読めます。',
      host: '暗号化されるが、すり替えられたサーバーとも接続してしまう',
      path: '偽サーバーに届けば読める',
      body: '偽サーバーに送られ、内容が読まれる・改変される',
      tamper: '偽サーバーを経由して書き換えられる',
    },
    verified: {
      title: '暗号化され、接続先も確認されている',
      detail:
        '通信は TLS で暗号化され、証明書の検証により接続先が本物であることを確認しています。経路上の攻撃者は内容を読めず、改ざんも検知されます。',
      host: '暗号化される。ただし TLS1.3 でも SNI（接続先ホスト名）は平文で、IP アドレスと通信量も見える',
      path: '暗号化される',
      body: '暗号化される。改ざんは AEAD により検知される',
      tamper: '検知される（復号に失敗する）',
    },
  },
  en: {
    plain: {
      title: 'Plain HTTP — readable on the wire',
      detail:
        'Requests and responses are not encrypted. Anyone on the same network can read cookies, passwords and bodies as they are, and can rewrite them at will.',
      host: 'shop.example.test — readable in plain text',
      path: '/login, search terms and API paths are readable',
      body: 'Cookies and bodies travel in plain text',
      tamper: 'Can be rewritten freely (fake forms or scripts can be injected)',
    },
    unverified: {
      title: 'Encrypted, but the peer was never verified',
      detail:
        'TLS encrypts the path, but with certificate validation switched off the client never checks that the server is genuine. An on-path attacker can impersonate the real server and read the encrypted content as it arrives.',
      host: 'Encrypted, but the client also connects to a substituted server',
      path: 'Readable if it reaches the fake server',
      body: 'Sent to the fake server, where it is read and modified',
      tamper: 'Rewritten through the fake server',
    },
    verified: {
      title: 'Encrypted and the peer is verified',
      detail:
        'The connection is encrypted with TLS, and certificate validation confirms that the server is genuine. An on-path attacker cannot read the content, and tampering is detected.',
      host: 'Encrypted. Even on TLS 1.3 the SNI host name, IP addresses and traffic volume remain visible',
      path: 'Encrypted',
      body: 'Encrypted. Tampering is detected by AEAD',
      tamper: 'Detected (decryption fails)',
    },
  },
} as const

export function evaluateTransport({ https, verifyCert, lang = 'ja' }: TransportInput): TransportResult {
  const t = TEXT[lang]

  if (!https) {
    return {
      verdict: 'bad',
      title: t.plain.title,
      detail: t.plain.detail,
      encrypted: false,
      certificateChecked: false,
      attackerSees: {
        host: t.plain.host,
        path: t.plain.path,
        body: t.plain.body,
        tamper: t.plain.tamper,
      },
    }
  }

  if (!verifyCert) {
    return {
      verdict: 'bad',
      title: t.unverified.title,
      detail: t.unverified.detail,
      encrypted: true,
      certificateChecked: false,
      attackerSees: {
        host: t.unverified.host,
        path: t.unverified.path,
        body: t.unverified.body,
        tamper: t.unverified.tamper,
      },
    }
  }

  return {
    verdict: 'ok',
    title: t.verified.title,
    detail: t.verified.detail,
    encrypted: true,
    certificateChecked: true,
    attackerSees: {
      host: t.verified.host,
      path: t.verified.path,
      body: t.verified.body,
      tamper: t.verified.tamper,
    },
  }
}
