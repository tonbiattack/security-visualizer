import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { evaluateTransport } from '../../lib/tls'
import type { Lesson } from '../../types'

/**
 * 表示用の擬似暗号化。実際の暗号ではありません。
 * 「経路上の第三者が読めるか」だけを伝えるための記号的な変換です。
 */
function scramble(text: string): string {
  let out = ''
  for (let i = 0; i < text.length; i += 1) {
    out += text.charCodeAt(i).toString(16).padStart(2, '0')
  }
  return out.replace(/(.{4})/g, '$1 ').trim()
}

function HttpTlsDemo() {
  const [https, setHttps] = useState(false)
  const [verifyCert, setVerifyCert] = useState(true)

  const result = evaluateTransport({ https, verifyCert })
  const requestLine = 'GET /login HTTP/1.1'
  const bodyLine = 'email=alice%40example.test&password=correct-horse'

  const visible = https && verifyCert ? scramble(`${requestLine}\n${bodyLine}`) : `${requestLine}\n${bodyLine}`

  return (
    <DemoFrame
      title="通信路の設定を切り替える"
      intro="平文の HTTP と、暗号化された HTTPS を並べます。右側は「同じネットワークを通過している攻撃者」から見た景色です。"
    >
      <div className="demo-grid">
        <Switch
          label="HTTPS（TLS）を使う"
          hint="https:// で接続し、経路を暗号化する"
          checked={https}
          onChange={setHttps}
        />
        <Switch
          label="証明書を検証する"
          hint="接続先が本物かを確認する。無効化は検証用の一時設定に限る"
          checked={verifyCert}
          onChange={setVerifyCert}
          disabled={!https}
        />
      </div>

      <div className="browser" aria-label="ブラウザの表示例">
        <div className="browser__bar">
          <span className="browser__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="browser__url">{https ? 'https://shop.example.test/login' : 'http://shop.example.test/login'}</span>
        </div>
        <div className="browser__page">
          <strong>{https ? '鍵アイコン付き' : '保護されていない通信'}</strong>
          <br />
          {https ? 'この通信は TLS で暗号化されています。' : 'この通信は暗号化されていません。内容が経路上で読めます。'}
        </div>
      </div>

      <div className="result-box" aria-live="polite">
        <span className="result-box__label">経路上の攻撃者から見えるもの</span>
        {visible}
      </div>

      <Verdict tone={result.verdict} title={result.title}>
        <p>{result.detail}</p>
      </Verdict>

      <KeyValue
        rows={[
          ['宛先ホスト', result.attackerSees.host],
          ['パス・クエリ', result.attackerSees.path],
          ['ヘッダー・本文', result.attackerSees.body],
          ['改ざん', result.attackerSees.tamper],
        ]}
      />

      <div className="notes">
        <p className="notes__label">この教材で分かること</p>
        <ul>
          <li>HTTPS は「経路上の盗聴と改ざん」を防ぐが、アプリの脆弱性は防がない。</li>
          <li>証明書の検証を切ると、暗号化されていても中間者に接続先をすり替えられる。</li>
          <li>ここでの表示は記号的な変換であり、実際の TLS の暗号方式ではない。</li>
        </ul>
      </div>
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'http-tls',
  title: 'HTTP と HTTPS — 平文の通信路を暗号化する',
  category: 'network',
  summary: '平文の HTTP と TLS で保護された HTTPS を切り替え、経路上の攻撃者に何が見えるか、証明書の検証が何を担うかを確認します。',
  tags: ['TLS', 'HTTPS', '証明書', '中間者攻撃', 'HSTS'],
  overview: [
    'HTTP は、リクエストとレスポンスをそのままの文字列として流すプロトコルです。経路上にいる第三者は、宛先・パス・ヘッダー・Cookie・本文をそのまま読めます。改ざんも容易で、JavaScript を差し込んだり、リンク先をすり替えたりできます。',
    'HTTPS は HTTP を TLS の上に載せたものです。TLS は「盗聴されない・改ざんを検知する・接続先が本物であることを確認する」という 3 点を担います。現代のブラウザは、HTTPS 以外のページを「保護されていない通信」として明示します。',
    'ただし HTTPS は通信路の保護であり、アプリケーションの脆弱性（XSS・SQL インジェクションなど）を防ぐものではありません。HTTPS でも、サーバーが攻撃者の入力で壊れれば情報は漏れます。この教材では「通信路」と「アプリ」の守備範囲を分けて理解することを狙います。',
  ],
  conditions: [
    'サイトが http:// で配信され、ログイン情報や Cookie が平文で流れている。',
    '公衆 Wi-Fi など、経路上に第三者が介在できるネットワークを使っている。',
    'クライアントや検証ツールが証明書エラーを無視する設定になっている（rejectUnauthorized: false、curl -k など）。',
    'TLS 1.0/1.1 など古いプロトコルや、安全でない暗号スイートを許可している。',
    'HTTP から HTTPS へのリダイレクトや HSTS が無く、最初のリクエストが平文で出てしまう。',
  ],
  impact: [
    '認証情報・セッション Cookie・個人情報がそのまま読まれる。',
    'レスポンスが改ざんされ、偽のログイン画面や広告・マルウェア配布コードが挿入される。',
    '接続先が攻撃者のサーバーにすり替えられ、正規サイトと見分けがつかないまま入力させられる。',
    '通信内容の記録がそのまま残り、後からまとめて悪用される。',
  ],
  mechanism: {
    caption: 'TLS 1.3 の接続確立と、その後の通信。鍵交換のあいだに証明書で相手を確認する。',
    steps: [
      {
        from: 'client',
        to: 'server',
        label: 'ClientHello',
        detail: '対応する TLS バージョン・暗号スイート・鍵交換用の一時公開鍵（ECDHE）を送る。接続先のホスト名（SNI）はここで平文で送られる。',
        tone: 'info',
      },
      {
        from: 'server',
        to: 'client',
        label: 'ServerHello + 証明書',
        detail: 'サーバーも一時公開鍵を返す。続く EncryptedExtensions と Certificate で証明書チェーンを送る（TLS 1.3 ではハンドシェイク鍵で暗号化）。',
        tone: 'info',
      },
      {
        from: 'client',
        to: 'client',
        label: '証明書の検証',
        detail: '信頼された認証局の署名、有効期限、ホスト名の一致を確認する。ここで失敗すると警告が出る。',
        tone: 'ok',
      },
      {
        from: 'client',
        to: 'server',
        label: 'セッション鍵の確立',
        detail: 'ECDHE の共有秘密から、この接続だけのセッション鍵を導出する。過去の通信は後から解読できない（前方秘匿性）。',
        tone: 'ok',
      },
      {
        from: 'client',
        to: 'server',
        label: '暗号化された HTTP',
        detail: 'リクエストとレスポンスは AEAD（AES-GCM など）で暗号化され、改ざんは復号時に検知される。',
        tone: 'ok',
      },
      {
        from: 'attacker',
        to: null,
        label: '経路上での盗聴',
        detail: '攻撃者に見えるのは暗号文・IP アドレス・通信量・タイミングだけ。内容の読み取りと改ざんは成立しない。',
        tone: 'bad',
      },
    ],
  },
  demo: {
    title: '平文と暗号化を切り替える',
    intro: 'HTTPS と証明書検証のオン・オフで、攻撃者から見える情報がどう変わるかを比べます。',
    Component: HttpTlsDemo,
  },
  badCode: {
    title: '証明書の検証を切ったまま通信する',
    lang: 'javascript',
    code: `// 検証用に書いたまま、本番のコードに残ってしまう典型例
import https from 'node:https'

export function fetchUser(id) {
  return new Promise((resolve, reject) => {
    https
      .get(
        \`https://api.example.test/users/\${id}\`,
        {
          // 証明書エラーを握りつぶす = 相手が誰でも接続する
          rejectUnauthorized: false,
        },
        (res) => {
          let body = ''
          res.on('data', (chunk) => (body += chunk))
          res.on('end', () => resolve(JSON.parse(body)))
        },
      )
      .on('error', reject)
  })
}`,
    note: '暗号化はされていても、接続先が本物である保証が無くなります。攻撃者は正規の証明書を持たないまま接続を受けられます。',
  },
  goodCode: {
    title: '検証を既定のまま使い、HTTP は HTTPS へ寄せる',
    lang: 'javascript',
    code: `import https from 'node:https'

// 1. 証明書の検証は既定（有効）のまま。検証できない環境は、例外として明示的に扱う
export function fetchUser(id, { timeout = 5000 } = {}) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      \`https://api.example.test/users/\${id}\`,
      { timeout },
      (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => (body += chunk))
        res.on('end', () => resolve(JSON.parse(body)))
      },
    )
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
  })
}`,
    note: '加えて、サーバー側で HSTS（Strict-Transport-Security、max-age と includeSubDomains）を返し、HTTP アクセスを 301 で HTTPS に寄せ、Secure Cookie を使います。初回接続まで守るには preload 登録が要ります。',
  },
  limits: [
    'HTTPS は通信路を守るだけで、XSS・SQL インジェクション・認可の不備などアプリ側の脆弱性は防げません。',
    'HSTS は、一度でも HTTPS で正しく応答した後の接続にしか効きません。最初のアクセスでは保護されず、preload の解除も容易ではありません。',
    '証明書の検証を無効化すると、暗号化されていても中間者攻撃が成立します。「暗号化＝安全」ではありません。',
    'TLS 1.3 でも、IP アドレス・通信量・タイミングは観測できます。接続先ホスト名（SNI）も平文で、秘匿できるのは ECH など未普及の拡張を使う場合に限られます。',
    'クライアント証明書や社内 CA など、検証の構成は環境ごとに異なります。無効化ではなく、信頼の追加で解決するのが原則です。',
  ],
  references: [
    { title: 'Transport Layer Security (TLS)', url: 'https://developer.mozilla.org/ja/docs/Web/Security/Transport_Layer_Security', source: 'MDN' },
    { title: 'Strict-Transport-Security', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Strict-Transport-Security', source: 'MDN' },
    { title: 'Transport Layer Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446', source: 'RFC' },
  ],
  related: ['crypto-encryption', 'same-origin-cors'],
  issue: 3,
  minutes: 9,
}

export default lesson
