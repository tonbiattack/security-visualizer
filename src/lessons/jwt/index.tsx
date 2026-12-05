import { useEffect, useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { NoteList, Switch, Verdict } from '../../components/controls'
import { decodeJwt, samplePayload, signJwt, toBase64Url, verifyJwt } from '../../lib/jwt'
import type { Lesson } from '../../types'

function JwtDemo() {
  const [secret, setSecret] = useState('demo-secret')
  const [tamper, setTamper] = useState(false)
  const [expired, setExpired] = useState(false)
  const [algNone, setAlgNone] = useState(false)

  const [token, setToken] = useState('')
  const [verification, setVerification] = useState<{ valid: boolean; reason: string } | null>(null)

  useEffect(() => {
    let cancelled = false

    async function build() {
      const now = Math.floor(Date.now() / 1000)
      const payload = samplePayload({
        ...(expired ? { exp: now - 60 } : {}),
      })

      const signed = await signJwt(payload, secret)
      let nextToken = signed

      // 改ざん: 署名は元のまま、本文だけを書き換える（検証が落ちることを見る）
      if (tamper) {
        const [header, , signature] = signed.split('.')
        const tampered = toBase64Url(JSON.stringify({ ...payload, role: 'admin' }))
        nextToken = `${header}.${tampered}.${signature}`
      }

      if (algNone) {
        const header = toBase64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }))
        const body = toBase64Url(JSON.stringify(tamper ? { ...payload, role: 'admin' } : payload))
        nextToken = `${header}.${body}.`
      }

      const result = await verifyJwt(nextToken, secret)
      if (!cancelled) {
        setToken(nextToken)
        setVerification(result)
      }
    }

    void build()
    return () => {
      cancelled = true
    }
  }, [secret, tamper, expired, algNone])

  const decoded = decodeJwt(token)
  const segments = decoded?.parts ?? ['', '', '']

  return (
    <DemoFrame
      title="トークンを改ざんして、検証を通せるか試す"
      intro="サーバーが発行した JWT の本文を書き換えたり、アルゴリズムを none にしたりして、署名の検証と有効期限の確認がどう働くかを見ます。"
      footnote="署名はブラウザ内の Web Crypto で計算します。実際の認証サーバーには接続しません。"
    >
      <div className="field">
        <label className="field__label" htmlFor="jwt-secret">
          署名鍵（サーバー側の秘密）
        </label>
        <input id="jwt-secret" type="text" value={secret} onChange={(event) => setSecret(event.target.value)} />
        <p className="field__hint">鍵が変わると、同じ本文でも署名が一致しなくなります。</p>
      </div>

      <div className="demo-grid">
        <Switch
          label="本文の role を admin に書き換える"
          hint="署名は元のまま。検証側が署名を確かめれば通らない"
          checked={tamper}
          onChange={setTamper}
        />
        <Switch
          label="有効期限を過去にする"
          hint="exp を現在時刻より前にする"
          checked={expired}
          onChange={setExpired}
        />
        <Switch
          label="アルゴリズムを none にする"
          hint="署名なしのトークン。alg: none を受け入れる実装は危険"
          checked={algNone}
          onChange={setAlgNone}
        />
      </div>

      <div className="result-box">
        <span className="result-box__label">トークン</span>
        <code className="mono" style={{ wordBreak: 'break-all' }}>{token}</code>
      </div>

      <div className="token-view">
        <div className="token-view__part token-view__part--header">
          <span className="result-box__label">ヘッダー</span>
          <pre className="mono">{JSON.stringify(decoded?.header ?? {}, null, 2)}</pre>
        </div>
        <div className="token-view__part token-view__part--payload">
          <span className="result-box__label">ペイロード</span>
          <pre className="mono">{JSON.stringify(decoded?.payload ?? {}, null, 2)}</pre>
        </div>
        <div className="token-view__part token-view__part--signature">
          <span className="result-box__label">署名</span>
          <pre className="mono" style={{ wordBreak: 'break-all' }}>{segments[2] || '（なし）'}</pre>
        </div>
      </div>

      <Verdict
        tone={verification ? (verification.valid ? 'ok' : 'bad') : 'info'}
        title={verification ? (verification.valid ? '検証を通った' : '検証で拒否された') : '計算中'}
      >
        <p>{verification?.reason ?? 'トークンを組み立てています。'}</p>
      </Verdict>

      <NoteList
        label="JWT を扱うときの前提"
        items={[
          'ペイロードは暗号化ではなく、Base64URL で符号化されているだけです。誰でも読めます。',
          '検証側は、許可するアルゴリズムをあらかじめ限定します。ヘッダーの alg を信用しません。',
          '署名の検証と有効期限（exp）・発行者（iss）・対象者（aud）の確認を、すべて行います。',
          '秘密鍵はクライアントに置きません。ブラウザで動くのは公開鍵による検証までです。',
        ]}
      />
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'jwt',
  title: 'JWT — 読めるトークンと、読めない改ざん',
  category: 'auth',
  summary: 'HMAC 署名の JWT を実際に発行し、本文の書き換え・期限切れ・alg none を試して、署名検証とクレーム検証の役割を確認します。',
  tags: ['JWT', 'HS256', '署名', 'クレーム', 'alg none'],
  overview: [
    'JWT（JSON Web Token）は、ヘッダー・ペイロード・署名の 3 部分をピリオドで区切ったトークンです。ペイロードには利用者 ID やロール、有効期限を入れられますが、Base64URL で符号化されているだけで暗号化はされていません。中身は誰でも読めます。',
    '改ざんを防ぐのは署名です。サーバーは秘密鍵で署名し、検証側は同じ鍵（または公開鍵）で署名を確かめます。本文を 1 文字変えると署名が一致しなくなり、検証に失敗します。',
    'よくある実装の誤りは、ヘッダーの alg をそのまま信用すること（alg: none や HS/RS の取り違え）と、署名だけ確認して有効期限や発行者を確認しないことです。許可するアルゴリズムを固定し、exp・iss・aud を検証し、秘密鍵はクライアントに置きません。',
  ],
  conditions: [
    '署名の検証をせず、ペイロードを復号して信用している。',
    'トークンのヘッダーに書かれた alg を、そのまま検証アルゴリズムに使っている。',
    'alg: none を受け入れる実装になっている。',
    '有効期限（exp）や発行者（iss）・対象者（aud）を確認していない。',
    '署名鍵をクライアント側のコードや設定に埋め込んでいる。',
  ],
  impact: [
    'role を admin に書き換えたトークンで、管理者権限を奪われる。',
    '期限切れのトークンが使われ続け、漏えい時の被害が長期化する。',
    '別のサービス向けに発行されたトークンが流用される（aud の未検証）。',
    '署名鍵が漏れると、任意のトークンを発行される。',
  ],
  mechanism: {
    caption: '発行・送信・検証の流れ。検証側は署名とクレームの両方を確認する。',
    steps: [
      { from: 'server', to: 'server', label: 'ヘッダーと本文を作る', detail: 'どのアルゴリズムか、誰の・いつまで有効なトークンかを決める。' },
      { from: 'server', to: 'server', label: '秘密鍵で署名する', detail: 'HS256 なら、ヘッダーと本文を HMAC で署名する。' },
      { from: 'server', to: 'client', label: 'トークンを返す', detail: 'ログイン応答などでクライアントへ渡す（HttpOnly Cookie など）。' },
      { from: 'client', to: 'server', label: 'リクエストに添付', detail: 'Authorization ヘッダーなどで送り返す。' },
      { from: 'server', to: 'server', label: '署名を検証', detail: '許可したアルゴリズムで計算し直し、一致するか確かめる。', tone: 'info' },
      { from: 'server', to: 'server', label: 'クレームを検証', detail: '期限・発行者・対象者を確認する。過ぎていれば拒否する。' },
      { from: 'server', to: 'server', label: '改ざんを拒否', detail: '本文が書き換わっていれば署名が一致せず、拒否される。', tone: 'ok' },
    ],
  },
  demo: {
    title: '改ざんと検証を試す',
    intro: '署名鍵・本文・期限・アルゴリズムを変えて、検証結果がどう変わるかを確認します。',
    Component: JwtDemo,
  },
  badCode: {
    title: 'alg を信用し、本文だけを読む',
    lang: 'javascript',
    code: `app.get('/admin', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  const [, payload] = token.split('.')

  // 本文を復号して、そのまま信用している
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString())

  if (claims.role === 'admin') {
    return res.json({ secret: '管理者だけが見られる情報' })
  }
  res.status(403).end()
})`,
    note: '本文は誰でも書き換えられます。署名を確認していないため、role を admin にするだけで管理者用の処理に到達します。',
  },
  goodCode: {
    title: 'アルゴリズムを限定し、署名とクレームを検証する',
    lang: 'javascript',
    code: `import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET)

app.get('/admin', async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).end()

  try {
    // 許可アルゴリズムを固定し、署名・期限・発行者・対象者をまとめて検証する
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
      issuer: 'https://api.example.com',
      audience: 'admin-console',
    })

    if (payload.role !== 'admin') return res.status(403).end()
    res.json({ secret: '管理者だけが見られる情報' })
  } catch {
    res.status(401).end()   // 署名不一致・期限切れはすべて拒否
  }
})`,
    note: 'alg: none や別アルゴリズムのトークンは、許可リストに無いため検証の段階で拒否されます。',
  },
  limits: [
    'この教材の署名は HS256（共有鍵）です。RS256 などの公開鍵方式では、検証側に秘密鍵を渡しません。',
    'ペイロードは暗号化されません。個人情報や秘密をそのまま入れないでください。',
    'トークンの保存先は重要です。localStorage は XSS で読まれます。HttpOnly Cookie と CSRF 対策を組み合わせます。',
    '失効（ログアウト・権限変更）は、短い有効期限とリフレッシュトークン、失効リストで扱います。',
    '署名鍵のローテーションと、鍵 ID（kid）による選択を設計に含めます。',
  ],
  references: [
    { title: 'RFC 7519: JSON Web Token (JWT)', url: 'https://www.rfc-editor.org/rfc/rfc7519', source: 'RFC' },
    { title: 'RFC 8725: JSON Web Token Best Current Practices', url: 'https://www.rfc-editor.org/rfc/rfc8725', source: 'RFC' },
    { title: 'OWASP: JSON Web Token Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'MDN: Authorization header', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Authorization', source: 'MDN' },
  ],
  related: ['oauth-pkce', 'session-idor', 'cookie-attributes'],
  issue: 7,
  minutes: 10,
}

export default lesson
