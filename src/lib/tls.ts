/**
 * 通信路の保護（HTTP / HTTPS / 証明書検証）の判定。
 * 表示的・教育的なモデルであり、実際の TLS 実装ではない。
 */

export type TransportVerdict = 'ok' | 'warn' | 'bad'

export interface TransportInput {
  /** HTTPS（TLS）を使うか。 */
  https: boolean
  /** 証明書を検証するか。https が false のときは意味を持たない。 */
  verifyCert: boolean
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

export function evaluateTransport({ https, verifyCert }: TransportInput): TransportResult {
  if (!https) {
    return {
      verdict: 'bad',
      title: '平文の HTTP — 経路上でそのまま読める',
      detail:
        'リクエストとレスポンスが暗号化されていません。同じネットワークにいる第三者は、Cookie・パスワード・本文をそのまま読み、自由に書き換えられます。',
      encrypted: false,
      certificateChecked: false,
      attackerSees: {
        host: 'shop.example.test — 平文で読める',
        path: '/login、検索語、API のパスがそのまま読める',
        body: 'Cookie と本文がそのまま流れる',
        tamper: '自由に書き換えられる（偽の入力フォームやスクリプトを挿入できる）',
      },
    }
  }

  if (!verifyCert) {
    return {
      verdict: 'bad',
      title: '暗号化はされるが、相手を確認していない',
      detail:
        'TLS で経路は暗号化されますが、証明書の検証を切ると「接続先が本物か」を確かめません。中間者が正規のサーバーを装って接続を受けられ、暗号化された内容をそのまま読めます。',
      encrypted: true,
      certificateChecked: false,
      attackerSees: {
        host: '暗号化されるが、すり替えられたサーバーとも接続してしまう',
        path: '偽サーバーに届けば読める',
        body: '偽サーバーに送られ、内容が読まれる・改変される',
        tamper: '偽サーバーを経由して書き換えられる',
      },
    }
  }

  return {
    verdict: 'ok',
    title: '暗号化され、接続先も確認されている',
    detail:
      '通信は TLS で暗号化され、証明書の検証により接続先が本物であることを確認しています。経路上の攻撃者は内容を読めず、改ざんも検知されます。',
    encrypted: true,
    certificateChecked: true,
    attackerSees: {
      host: '暗号化される。ただし TLS1.3 でも SNI（接続先ホスト名）は平文で、IP アドレスと通信量も見える',
      path: '暗号化される',
      body: '暗号化される。改ざんは AEAD により検知される',
      tamper: '検知される（復号に失敗する）',
    },
  }
}
