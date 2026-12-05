import { useEffect, useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { challengeFor, evaluateOAuth, newVerifier } from '../../lib/oauth'
import type { Lesson } from '../../types'

function OAuthDemo() {
  const [usePkce, setUsePkce] = useState(false)
  const [useStateParam, setUseStateParam] = useState(false)
  const [strictRedirect, setStrictRedirect] = useState(true)
  const [attackerHasCode, setAttackerHasCode] = useState(true)
  const [attackerHasVerifier, setAttackerHasVerifier] = useState(false)
  const [attackerInjectsCode, setAttackerInjectsCode] = useState(false)

  const [verifier, setVerifier] = useState(() => newVerifier())
  const [challenge, setChallenge] = useState('')

  useEffect(() => {
    let cancelled = false
    void challengeFor(verifier).then((value) => {
      if (!cancelled) setChallenge(value)
    })
    return () => {
      cancelled = true
    }
  }, [verifier])

  const outcome = evaluateOAuth({
    usePkce,
    useStateParam,
    strictRedirect,
    attackerHasCode,
    attackerHasVerifier,
    attackerInjectsCode,
  })

  return (
    <DemoFrame
      title="認可コードを横取りされてみる"
      intro="認可コードフローで、攻撃者がコードを盗めた場合にトークン交換が通るかを確認します。PKCE・state・redirect_uri の検証を切り替えて比べます。"
      footnote="認可サーバーや外部サービスには接続しません。PKCE の challenge はブラウザ内で計算します。"
    >
      <div className="demo-grid">
        <Switch label="PKCE を使う" hint="code_verifier と code_challenge でコードを縛る" checked={usePkce} onChange={setUsePkce} />
        <Switch label="state を照合する" hint="戻ってきた state が自分が発行した値か確認する" checked={useStateParam} onChange={setUseStateParam} />
        <Switch
          label="redirect_uri を完全一致で検証する"
          hint="事前登録した URL 以外への転送を拒否する"
          checked={strictRedirect}
          onChange={setStrictRedirect}
        />
        <Switch label="攻撃者が認可コードを横取りした" hint="ログや Referer、リダイレクトの不備などで漏れる" checked={attackerHasCode} onChange={setAttackerHasCode} />
        <Switch
          label="攻撃者が code_verifier も知っている"
          hint="端末のマルウェアや XSS などで一緒に漏れた場合"
          checked={attackerHasVerifier}
          onChange={setAttackerHasVerifier}
          disabled={!usePkce}
        />
        <Switch
          label="攻撃者が自分のコードを差し込む"
          hint="ログイン CSRF。被害者が攻撃者のアカウントで操作してしまう"
          checked={attackerInjectsCode}
          onChange={setAttackerInjectsCode}
        />
      </div>

      {usePkce && (
        <div className="demo-row">
          <div className="result-box">
            <span className="result-box__label">code_verifier（クライアントが保持）</span>
            <code className="mono" style={{ wordBreak: 'break-all' }}>{verifier}</code>
          </div>
          <div className="result-box">
            <span className="result-box__label">code_challenge（認可リクエストに付与）</span>
            <code className="mono" style={{ wordBreak: 'break-all' }}>{challenge || '計算中…'}</code>
          </div>
        </div>
      )}

      {usePkce && (
        <div className="steps-inline">
          <button type="button" className="btn btn--ghost" onClick={() => setVerifier(newVerifier())}>
            verifier を再生成する
          </button>
        </div>
      )}

      <Verdict tone={outcome.verdict} title={outcome.verdict === 'bad' ? '攻撃が成立する' : '攻撃は成立しない'}>
        <p>{outcome.summary}</p>
      </Verdict>

      <KeyValue
        rows={[
          { key: '認可コードの行き先', value: outcome.codeDeliveredTo === 'attacker' ? '攻撃者' : '正規のクライアント' },
          { key: 'トークンの発行先', value: outcome.tokenIssuedTo === 'attacker' ? '攻撃者' : outcome.tokenIssuedTo === 'client' ? '正規のクライアント' : 'なし' },
          { key: 'PKCE の検証', value: usePkce ? (outcome.pkceVerified ? '成功' : '失敗') : '未使用' },
          { key: 'state の照合', value: outcome.stateVerified ? 'あり' : 'なし' },
          { key: 'ログイン CSRF', value: outcome.loginCsrf ? '成立' : '不成立' },
        ]}
      />

      {outcome.notes.length > 0 && (
        <div className="notes">
          <p className="notes__label">この条件での補足</p>
          <ul>
            {outcome.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="notes">
        <p className="notes__label">認可コードフローの登場人物</p>
        <ul>
          <li>リソース所有者: 利用者。認可サーバーでログインし、クライアントに許可を与える。</li>
          <li>クライアント: 利用者の代わりに API を使うアプリ。client_id と redirect_uri を登録済み。</li>
          <li>認可サーバー: 認可コードを発行し、トークン交換を受け付ける。</li>
          <li>リソースサーバー: アクセストークンを受け取り、API の応答を返す。</li>
        </ul>
      </div>
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'oauth-pkce',
  title: 'OAuth 2.0 と PKCE — 横取りされた認可コードを無効にする',
  category: 'auth',
  summary: '認可コードフローで、攻撃者が認可コードを盗めた場合を想定し、PKCE・state・redirect_uri の検証によってトークン交換がどう止まるかを確認します。',
  tags: ['OAuth 2.0', 'PKCE', '認可コード', 'state', 'リダイレクト'],
  overview: [
    'OAuth 2.0 の認可コードフローでは、クライアントは認可サーバーから「認可コード」を受け取り、それをアクセストークンに交換します。認可コードは一度だけ使え、短時間で失効しますが、転送の途中で漏れると、攻撃者に交換される可能性があります。',
    'PKCE（Proof Key for Code Exchange）は、この横取りへの対策です。クライアントはランダムな code_verifier を生成し、そのハッシュ（code_challenge）を認可リクエストに付けます。トークン交換のときに code_verifier を提示しないと交換できないため、コードだけを盗んでもトークンは得られません。',
    'あわせて、state パラメータで戻り先の応答を照合し（ログイン CSRF 対策）、redirect_uri を事前登録した値と完全一致で検証します。これらは PKCE の代わりではなく、組み合わせて使います。',
  ],
  conditions: [
    'パブリッククライアント（SPA・モバイルアプリ）で、PKCE を使わずに認可コードフローを使っている。',
    'redirect_uri の検証が前方一致や部分一致で、攻撃者の URL へ転送できてしまう。',
    'state を発行・照合しておらず、戻ってきた認可コードをそのまま受け入れる。',
    '認可コードを URL に残したまま、Referer や履歴、ログに漏らしている。',
    'アクセストークンを暗号化せずに localStorage へ保存し、XSS で読み取られる。',
  ],
  impact: [
    '攻撃者が利用者のトークンを得て、API 上のデータを読み書きされる。',
    'ログイン CSRF により、被害者が攻撃者のアカウントで操作し、入力した情報が攻撃者に渡る。',
    'redirect_uri の不備により、認可コードが外部ドメインへ送信される。',
    '漏れたリフレッシュトークンで、長期間にわたりアクセスを維持される。',
  ],
  mechanism: {
    caption: '認可コードの発行からトークン交換まで。PKCE は交換の条件に verifier を加える。',
    steps: [
      { from: 'user', to: 'client', label: 'ログインを開始', detail: 'クライアントが認可リクエストを組み立てる（client_id, redirect_uri, state, code_challenge）。' },
      { from: 'client', to: 'server', label: '認可リクエスト', detail: '利用者を認可サーバーへ転送する。' },
      { from: 'user', to: 'server', label: '同意する', detail: '利用者がログインし、クライアントへの許可を与える。' },
      { from: 'server', to: 'client', label: '認可コードを返す', detail: 'redirect_uri へ code と state を付けて戻す。' },
      { from: 'client', to: 'server', label: 'トークン交換', detail: 'code と、PKCE なら code_verifier を送る。' },
      { from: 'server', to: 'server', label: '照合する', detail: 'challenge と verifier のハッシュ、redirect_uri、state を確認する。' },
      { from: 'server', to: 'client', label: 'トークンを発行', detail: '一致した場合だけアクセストークンを返す。', tone: 'ok' },
    ],
  },
  demo: {
    title: 'PKCE と state の有無を比べる',
    intro: '認可コードの横取り、verifier の漏えい、コードの差し込みを切り替えて、トークンの行き先を確認します。',
    Component: OAuthDemo,
  },
  badCode: {
    title: 'PKCE も state も使わずにコードを受け取る',
    lang: 'javascript',
    code: `// 認可リクエスト: state も code_challenge も付けない
const authUrl = new URL('https://auth.example.com/authorize')
authUrl.searchParams.set('response_type', 'code')
authUrl.searchParams.set('client_id', 'spa-client')
authUrl.searchParams.set('redirect_uri', location.origin + '/callback')
location.href = authUrl.toString()

// コールバック: 戻ってきたコードをそのまま交換する
const code = new URLSearchParams(location.search).get('code')
const response = await fetch('https://auth.example.com/token', {
  method: 'POST',
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    client_id: 'spa-client',
    redirect_uri: location.origin + '/callback',
  }),
})`,
    note: 'コードを横取りされた場合、攻撃者も同じ手順でトークンに交換できます。state が無いため、他人のコードを差し込まれても気づけません。',
  },
  goodCode: {
    title: 'PKCE と state を使い、redirect_uri を厳密に扱う',
    lang: 'javascript',
    code: `// 1. verifier を生成し、challenge を認可リクエストに付ける
const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
const challenge = base64Url(new Uint8Array(digest))

const state = base64Url(crypto.getRandomValues(new Uint8Array(16)))
sessionStorage.setItem('pkce_verifier', verifier)
sessionStorage.setItem('oauth_state', state)

const authUrl = new URL('https://auth.example.com/authorize')
authUrl.searchParams.set('response_type', 'code')
authUrl.searchParams.set('client_id', 'spa-client')
authUrl.searchParams.set('redirect_uri', location.origin + '/callback')
authUrl.searchParams.set('code_challenge', challenge)
authUrl.searchParams.set('code_challenge_method', 'S256')
authUrl.searchParams.set('state', state)
location.href = authUrl.toString()

// 2. コールバック: state を照合してから、verifier を付けて交換する
const params = new URLSearchParams(location.search)
if (params.get('state') !== sessionStorage.getItem('oauth_state')) {
  throw new Error('state mismatch')       // ログイン CSRF を拒否
}

const response = await fetch('https://auth.example.com/token', {
  method: 'POST',
  body: new URLSearchParams({
    grant_type: 'authorization_code',
    code: params.get('code') ?? '',
    code_verifier: sessionStorage.getItem('pkce_verifier') ?? '',
    client_id: 'spa-client',
    redirect_uri: location.origin + '/callback',
  }),
})`,
    note: 'redirect_uri は認可サーバー側で完全一致を確認します。アクセストークンはメモリ上に保持し、localStorage へは置きません。',
  },
  limits: [
    'この教材は認可コードフローの判定を模擬しており、実際の認可サーバーとは通信しません。',
    'PKCE は認可コードの横取りを防ぎますが、クライアント自体が侵害された場合や、verifier も漏れた場合には効果がありません。',
    'state はログイン CSRF の対策であり、XSS やセッションハイジャックを防ぐものではありません。',
    'SPA では、アクセストークンを localStorage に置くと XSS で読まれます。メモリ保持とリフレッシュの設計を検討します。',
    'redirect_uri の検証は、前方一致やワイルドカードを避け、登録値との完全一致にします。',
  ],
  references: [
    { title: 'RFC 6749: The OAuth 2.0 Authorization Framework', url: 'https://www.rfc-editor.org/rfc/rfc6749', source: 'RFC' },
    { title: 'RFC 7636: Proof Key for Code Exchange by OAuth Public Clients', url: 'https://www.rfc-editor.org/rfc/rfc7636', source: 'RFC' },
    { title: 'OAuth 2.0 Security Best Current Practice', url: 'https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics', source: 'RFC' },
    { title: 'OAuth 2.0 Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['jwt', 'session-idor', 'same-origin-cors'],
  issue: 7,
  minutes: 11,
}

export default lesson
