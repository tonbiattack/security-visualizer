import { useEffect, useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { challengeFor, evaluateOAuth, newVerifier } from '../../lib/oauth'
import { useShell } from '../../lib/lang'
import type { Lesson } from '../../types'

const TEXT_JA = {
  frameTitle: '認可コードを横取りされてみる',
  frameIntro:
    '認可コードフローで、攻撃者がコードを盗めた場合にトークン交換が通るかを確認します。PKCE・state・redirect_uri の検証を切り替えて比べます。',
  footnote: '認可サーバーや外部サービスには接続しません。PKCE の challenge はブラウザ内で計算します。',
  pkceLabel: 'PKCE を使う',
  pkceHint: 'code_verifier と code_challenge でコードを縛る',
  stateLabel: 'state を照合する',
  stateHint: '戻ってきた state が自分が発行した値か確認する',
  redirectLabel: 'redirect_uri を完全一致で検証する',
  redirectHint: '事前登録した URL 以外への転送を拒否する',
  hasCodeLabel: '攻撃者が認可コードを横取りした',
  hasCodeHint: 'ログや Referer、リダイレクトの不備などで漏れる',
  hasVerifierLabel: '攻撃者が code_verifier も知っている',
  hasVerifierHint: '端末のマルウェアや XSS などで一緒に漏れた場合',
  injectLabel: '攻撃者が自分のコードを差し込む',
  injectHint: 'ログイン CSRF。被害者が攻撃者のアカウントで操作してしまう',
  verifierLabel: 'code_verifier（クライアントが保持）',
  challengeLabel: 'code_challenge（認可リクエストに付与）',
  computing: '計算中…',
  regenerate: 'verifier を再生成する',
  badTitle: '攻撃が成立する',
  okTitle: '攻撃は成立しない',
  codeDestination: '認可コードの行き先',
  tokenDestination: 'トークンの発行先',
  attacker: '攻撃者',
  client: '正規のクライアント',
  none: 'なし',
  pkceVerified: 'PKCE の検証',
  success: '成功',
  failure: '失敗',
  unused: '未使用',
  stateRow: 'state の照合',
  present: 'あり',
  absent: 'なし',
  loginCsrf: 'ログイン CSRF',
  holds: '成立',
  notHolds: '不成立',
  conditionsLabel: 'この条件での補足',
  rolesLabel: '認可コードフローの登場人物',
  roles: [
    'リソース所有者: 利用者。認可サーバーでログインし、クライアントに許可を与える。',
    'クライアント: 利用者の代わりに API を使うアプリ。client_id と redirect_uri を登録済み。',
    '認可サーバー: 認可コードを発行し、トークン交換を受け付ける。',
    'リソースサーバー: アクセストークンを受け取り、API の応答を返す。',
  ],
}

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Have the authorization code intercepted',
  frameIntro:
    'In the authorization code flow, see whether the token exchange succeeds when an attacker steals the code. Toggle PKCE, state and redirect_uri checks and compare.',
  footnote: 'No authorization server or external service is contacted. The PKCE challenge is computed in the browser.',
  pkceLabel: 'Use PKCE',
  pkceHint: 'Tie the code to a code_verifier and code_challenge',
  stateLabel: 'Verify state',
  stateHint: 'Check that the returned state is the value you issued',
  redirectLabel: 'Verify redirect_uri exactly',
  redirectHint: 'Reject forwarding to anything but the pre-registered URL',
  hasCodeLabel: 'The attacker intercepted the authorization code',
  hasCodeHint: 'Leaks through logs, the Referer header or a loose redirect',
  hasVerifierLabel: 'The attacker also knows the code_verifier',
  hasVerifierHint: 'Leaked together via malware on the device or XSS',
  injectLabel: 'The attacker injects their own code',
  injectHint: 'Login CSRF: the victim acts in the attacker’s account',
  verifierLabel: 'code_verifier (kept by the client)',
  challengeLabel: 'code_challenge (sent with the authorization request)',
  computing: 'Computing…',
  regenerate: 'Regenerate the verifier',
  badTitle: 'The attack succeeds',
  okTitle: 'The attack does not succeed',
  codeDestination: 'Where the code goes',
  tokenDestination: 'Who receives the token',
  attacker: 'The attacker',
  client: 'The legitimate client',
  none: 'None',
  pkceVerified: 'PKCE check',
  success: 'Success',
  failure: 'Failure',
  unused: 'Not used',
  stateRow: 'state check',
  present: 'Present',
  absent: 'Absent',
  loginCsrf: 'Login CSRF',
  holds: 'Succeeds',
  notHolds: 'Does not succeed',
  conditionsLabel: 'Notes for these conditions',
  rolesLabel: 'Cast of the authorization code flow',
  roles: [
    'Resource owner: the user. Logs in at the authorization server and grants the client access.',
    'Client: the app acting for the user. Its client_id and redirect_uri are registered.',
    'Authorization server: issues authorization codes and accepts token exchanges.',
    'Resource server: accepts access tokens and returns API responses.',
  ],
}

function OAuthDemo() {
  const { lang } = useShell()
  const t = lang === 'en' ? TEXT_EN : TEXT_JA
  const [usePkce, setUsePkce] = useState(false)
  const [useStateParam, setUseStateParam] = useState(false)
  const [strictRedirect, setStrictRedirect] = useState(true)
  const [attackerHasCode, setAttackerHasCode] = useState(true)
  const [attackerHasVerifier, setAttackerHasVerifier] = useState(false)
  const [attackerInjectsCode, setAttackerInjectsCode] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  const [verifier, setVerifier] = useState(() => newVerifier())
  const [challenge, setChallenge] = useState('')

  useEffect(() => {
    let canceled = false
    void challengeFor(verifier).then((value) => {
      if (!canceled) setChallenge(value)
    })
    return () => {
      canceled = true
    }
  }, [verifier])

  const outcome = evaluateOAuth(
    {
      usePkce,
      useStateParam,
      strictRedirect,
      attackerHasCode,
      attackerHasVerifier,
      attackerInjectsCode,
    },
    lang,
  )

  const reset = () => {
    setUsePkce(false)
    setUseStateParam(false)
    setStrictRedirect(true)
    setAttackerHasCode(true)
    setAttackerHasVerifier(false)
    setAttackerInjectsCode(false)
    setVerifier(newVerifier())
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'oauth-no-pkce',
          question: 'PKCE is off and the attacker intercepted the authorization code. Who can exchange it for a token?',
          options: [
            { id: 'attacker', label: 'The attacker' },
            { id: 'client', label: 'Only the legitimate client' },
            { id: 'nobody', label: 'Nobody: the code is single-use' },
            { id: 'both', label: 'Both the client and the attacker' },
          ],
          correctId: 'attacker',
          explanation: 'Without PKCE the code alone is enough to exchange for a token. The attacker who intercepted it can get the token.',
          apply: () => {
            setUsePkce(false)
            setAttackerHasCode(true)
            setAttackerHasVerifier(false)
          },
        },
        {
          id: 'oauth-pkce',
          question: 'PKCE is on and the attacker has the code but not the code_verifier. Who gets the token?',
          options: [
            { id: 'attacker', label: 'The attacker' },
            { id: 'client', label: 'Only the legitimate client' },
            { id: 'nobody', label: 'Nobody' },
            { id: 'both', label: 'Both' },
          ],
          correctId: 'client',
          explanation: 'The token endpoint checks that the verifier matches the challenge. The attacker lacks the verifier, so only the client can exchange the code.',
          apply: () => {
            setUsePkce(true)
            setAttackerHasCode(true)
            setAttackerHasVerifier(false)
          },
        },
        {
          id: 'oauth-login-csrf',
          question: 'The attacker injects their own authorization code and state is not verified. What happens?',
          options: [
            { id: 'login-csrf', label: 'The victim’s session is bound to the attacker’s account (login CSRF)' },
            { id: 'blocked', label: 'The server rejects the code' },
            { id: 'attacker-token', label: 'The attacker gets the victim’s token' },
            { id: 'nothing', label: 'Nothing: PKCE prevents it' },
          ],
          correctId: 'login-csrf',
          explanation: 'Without state verification the client cannot tell whose authorization response this is, so the victim ends up logged in as the attacker.',
          apply: () => {
            setUseStateParam(false)
            setAttackerInjectsCode(true)
          },
        },
      ]
    : [
        {
          id: 'oauth-no-pkce',
          question: 'PKCE なしで、攻撃者が認可コードを横取りしました。トークンに交換できるのは誰ですか？',
          options: [
            { id: 'attacker', label: '攻撃者' },
            { id: 'client', label: '正規のクライアントだけ' },
            { id: 'nobody', label: '誰もできない（コードは使い捨て）' },
            { id: 'both', label: 'クライアントと攻撃者の両方' },
          ],
          correctId: 'attacker',
          explanation: 'PKCE が無いと認可コードだけでトークンに交換できます。横取りした攻撃者がトークンを取得できます。',
          apply: () => {
            setUsePkce(false)
            setAttackerHasCode(true)
            setAttackerHasVerifier(false)
          },
        },
        {
          id: 'oauth-pkce',
          question: 'PKCE ありで、攻撃者はコードを持っていますが code_verifier は知りません。トークンを得るのは誰ですか？',
          options: [
            { id: 'attacker', label: '攻撃者' },
            { id: 'client', label: '正規のクライアントだけ' },
            { id: 'nobody', label: '誰も得られない' },
            { id: 'both', label: '両方' },
          ],
          correctId: 'client',
          explanation: 'トークンエンドポイントは verifier が challenge と一致するか確認します。攻撃者は verifier を持たないため、クライアントだけが交換できます。',
          apply: () => {
            setUsePkce(true)
            setAttackerHasCode(true)
            setAttackerHasVerifier(false)
          },
        },
        {
          id: 'oauth-login-csrf',
          question: '攻撃者が自分の認可コードを差し込み、state を照合していません。何が起きますか？',
          options: [
            { id: 'login-csrf', label: '被害者のセッションが攻撃者のアカウントに結び付く（ログイン CSRF）' },
            { id: 'blocked', label: 'サーバーがコードを拒否する' },
            { id: 'attacker-token', label: '攻撃者が被害者のトークンを得る' },
            { id: 'nothing', label: '何も起きない：PKCE が防ぐ' },
          ],
          correctId: 'login-csrf',
          explanation: 'state を照合しないと、クライアントは誰の認可応答か判別できず、被害者が攻撃者のアカウントでログインした状態になります。',
          apply: () => {
            setUseStateParam(false)
            setAttackerInjectsCode(true)
          },
        },
      ]

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <div className="demo-grid">
        <Switch label={t.pkceLabel} hint={t.pkceHint} checked={usePkce} onChange={setUsePkce} />
        <Switch label={t.stateLabel} hint={t.stateHint} checked={useStateParam} onChange={setUseStateParam} />
        <Switch
          label={t.redirectLabel}
          hint={t.redirectHint}
          checked={strictRedirect}
          onChange={setStrictRedirect}
        />
        <Switch label={t.hasCodeLabel} hint={t.hasCodeHint} checked={attackerHasCode} onChange={setAttackerHasCode} />
        <Switch
          label={t.hasVerifierLabel}
          hint={t.hasVerifierHint}
          checked={attackerHasVerifier}
          onChange={setAttackerHasVerifier}
          disabled={!usePkce}
        />
        <Switch
          label={t.injectLabel}
          hint={t.injectHint}
          checked={attackerInjectsCode}
          onChange={setAttackerInjectsCode}
        />
      </div>

      {usePkce && (
        <div className="demo-row">
          <div className="result-box">
            <span className="result-box__label">{t.verifierLabel}</span>
            <code className="mono" style={{ wordBreak: 'break-all' }}>{verifier}</code>
          </div>
          <div className="result-box">
            <span className="result-box__label">{t.challengeLabel}</span>
            <code className="mono" style={{ wordBreak: 'break-all' }}>{challenge || t.computing}</code>
          </div>
        </div>
      )}

      {usePkce && (
        <div className="steps-inline">
          <button type="button" className="btn btn--ghost" onClick={() => setVerifier(newVerifier())}>
            {t.regenerate}
          </button>
        </div>
      )}

      <Verdict tone={outcome.verdict} title={outcome.verdict === 'bad' ? t.badTitle : t.okTitle}>
        <p>{outcome.summary}</p>
      </Verdict>

      <KeyValue
        rows={[
          {
            key: t.codeDestination,
            value: outcome.codeDeliveredTo === 'attacker' ? t.attacker : t.client,
          },
          {
            key: t.tokenDestination,
            value:
              outcome.tokenIssuedTo === 'attacker'
                ? t.attacker
                : outcome.tokenIssuedTo === 'client'
                  ? t.client
                  : t.none,
          },
          {
            key: t.pkceVerified,
            value: usePkce ? (outcome.pkceVerified ? t.success : t.failure) : t.unused,
          },
          { key: t.stateRow, value: outcome.stateVerified ? t.present : t.absent },
          { key: t.loginCsrf, value: outcome.loginCsrf ? t.holds : t.notHolds },
        ]}
      />

      {outcome.notes.length > 0 && (
        <div className="notes">
          <p className="notes__label">{t.conditionsLabel}</p>
          <ul>
            {outcome.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="notes">
        <p className="notes__label">{t.rolesLabel}</p>
        <ul>
          {t.roles.map((role) => (
            <li key={role}>{role}</li>
          ))}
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

export const lessonEn: Lesson = {
  ...lesson,
  title: 'OAuth 2.0 and PKCE — making an intercepted code useless',
  summary:
    'Assume an attacker stole the authorization code in the authorization code flow, and compare how PKCE, state and redirect_uri checks stop the token exchange.',
  tags: ['OAuth 2.0', 'PKCE', 'Authorization code', 'state', 'Redirects'],
  overview: [
    'In the OAuth 2.0 authorization code flow, the client receives an authorization code from the authorization server and exchanges it for an access token. The code is single-use and short-lived, but if it leaks in transit an attacker may exchange it.',
    'PKCE (Proof Key for Code Exchange) counters this interception. The client generates a random code_verifier and sends its hash (code_challenge) with the authorization request. The token exchange requires the verifier, so stealing the code alone does not yield a token.',
    'Also verify the state parameter on the response (login CSRF protection) and check redirect_uri against the pre-registered value exactly. These complement PKCE; they are not replacements.',
  ],
  conditions: [
    'A public client (SPA or mobile app) uses the authorization code flow without PKCE.',
    'redirect_uri is checked by prefix or substring, so the code can be sent to an attacker URL.',
    'state is neither issued nor verified, and any returned code is accepted.',
    'The authorization code stays in the URL and leaks through the Referer, history or logs.',
    'The access token is stored unencrypted in localStorage and read by XSS.',
  ],
  impact: [
    'The attacker obtains the user’s token and reads or writes data through the API.',
    'Login CSRF makes the victim act in the attacker’s account, handing over entered data.',
    'A loose redirect_uri sends the authorization code to an external domain.',
    'A leaked refresh token keeps access alive for a long time.',
  ],
  mechanism: {
    caption: 'From issuing the code to exchanging it. PKCE adds the verifier as a condition of the exchange.',
    steps: [
      { from: 'user', to: 'client', label: 'Start the login', detail: 'The client builds the authorization request (client_id, redirect_uri, state, code_challenge).' },
      { from: 'client', to: 'server', label: 'Authorization request', detail: 'Redirect the user to the authorization server.' },
      { from: 'user', to: 'server', label: 'Consent', detail: 'The user logs in and grants the client access.' },
      { from: 'server', to: 'client', label: 'Return the code', detail: 'Send code and state back to the redirect_uri.' },
      { from: 'client', to: 'server', label: 'Exchange for a token', detail: 'Send the code and, with PKCE, the code_verifier.' },
      { from: 'server', to: 'server', label: 'Check them', detail: 'Compare the challenge and verifier hash, redirect_uri and state.' },
      { from: 'server', to: 'client', label: 'Issue the token', detail: 'Return an access token only when everything matches.', tone: 'ok' },
    ],
  },
  demo: {
    Component: OAuthDemo,
    title: 'Compare with and without PKCE and state',
    intro: 'Toggle interception, verifier leakage and code injection to see where the token ends up.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Accepting the code with neither PKCE nor state',
    code: `// Authorization request: no state and no code_challenge
const authUrl = new URL('https://auth.example.com/authorize')
authUrl.searchParams.set('response_type', 'code')
authUrl.searchParams.set('client_id', 'spa-client')
authUrl.searchParams.set('redirect_uri', location.origin + '/callback')
location.href = authUrl.toString()

// Callback: exchange whatever code came back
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
    note: 'If the code is intercepted, the attacker can exchange it the same way. Without state, an injected code from someone else goes unnoticed.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Use PKCE and state, and handle redirect_uri strictly',
    code: `// 1. Generate a verifier and send its challenge with the authorization request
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

// 2. Callback: check state first, then exchange with the verifier
const params = new URLSearchParams(location.search)
if (params.get('state') !== sessionStorage.getItem('oauth_state')) {
  throw new Error('state mismatch')       // reject login CSRF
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
    note: 'The authorization server checks redirect_uri for an exact match. Keep the access token in memory, not in localStorage.',
  },
  limits: [
    'This lesson simulates the authorization code flow and does not talk to a real authorization server.',
    'PKCE stops code interception, but not a compromised client or a leaked verifier.',
    'state protects against login CSRF; it does not prevent XSS or session hijacking.',
    'In an SPA, an access token in localStorage is readable by XSS. Consider keeping it in memory and how to refresh it.',
    'Validate redirect_uri by exact match against the registered value; avoid prefixes and wildcards.',
  ],
}

export default lesson
