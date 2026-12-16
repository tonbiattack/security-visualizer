import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { REQUEST_KINDS, evaluateCors } from '../../lib/cors'
import type { AllowOrigin, RequestKind } from '../../lib/cors'
import { useShell } from '../../lib/lang'
import type { Lesson } from '../../types'

const ALLOW_ORIGIN_JA: Record<AllowOrigin, string> = {
  none: '何も返さない',
  origin: '呼び出し元のオリジンを返す',
  wildcard: '*（すべて許可）',
}

const ALLOW_ORIGIN_EN: Record<AllowOrigin, string> = {
  none: 'Return nothing',
  origin: 'Return the caller origin',
  wildcard: '* (allow all)',
}

const TEXT_JA = {
  frameTitle: 'CORS の設定と結果を確かめる',
  frameIntro:
    'API 側の CORS 設定と、呼び出し側のリクエスト種別を切り替えます。「送信されたか」と「応答を読めたか」が別物である点に注目してください。',
  footnote:
    'ブラウザの CORS 判定を単純化したモデルです。実際の判定は Fetch 標準の詳細な手順に従います。',
  credentialsHint: 'Cookie などの認証情報を伴う応答を許可する',
  sendCredentials: 'リクエストに認証情報を付ける',
  sendCredentialsHint: "fetch(url, { credentials: 'include' }) に相当",
  requestLabel: '呼び出し側のリクエスト',
  preflightLabel: 'プリフライト（OPTIONS）',
  preflightYes: '発生する',
  preflightNo: '発生しない（単純リクエスト）',
  sentLabel: 'リクエストは送信されたか',
  sent: '送信された',
  notSent: '送信されなかった',
  readableLabel: '応答を JavaScript から読めるか',
  readable: '読める',
  notReadable: '読めない（遮断）',
  headersLabel: '返されるヘッダー',
  noHeaders: '（CORS ヘッダーを返さない）',
  noneBody:
    '応答に許可ヘッダーが無いため、クロスオリジンの応答は読めません。ただし単純リクエストは送信されています。',
  readableBody:
    '応答が読める設定です。許可するオリジンと、返す情報の範囲をサーバー側で絞ってください。',
  mismatchBody: '設定の組み合わせがブラウザの要件を満たしていません（* と認証情報の併用など）。',
  allowOriginRow: '許可オリジン',
  credentialsRow: '認証情報',
  credentialsOn: '応答に Allow-Credentials: true',
  credentialsOff: '指定なし',
  pointRow: '要点',
  point: 'CORS は応答の読み取りを制御する仕組みで、リクエストの送信自体は止めません。',
  notesLabel: '観察ポイント',
}

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Check the CORS settings and the result',
  frameIntro:
    'Switch the API-side CORS settings and the request type on the caller side. Note that "was it sent" and "could the response be read" are different questions.',
  footnote: 'A simplified model of browser CORS checks. Real checks follow the Fetch standard.',
  credentialsHint: 'Allow responses that carry credentials such as cookies',
  sendCredentials: 'Attach credentials to the request',
  sendCredentialsHint: "Equivalent to fetch(url, { credentials: 'include' })",
  requestLabel: 'Request from the caller',
  preflightLabel: 'Preflight (OPTIONS)',
  preflightYes: 'Happens',
  preflightNo: 'Does not happen (simple request)',
  sentLabel: 'Was the request sent',
  sent: 'Sent',
  notSent: 'Not sent',
  readableLabel: 'Can JavaScript read the response',
  readable: 'Readable',
  notReadable: 'Not readable (blocked)',
  headersLabel: 'Headers returned',
  noHeaders: '(no CORS headers returned)',
  noneBody:
    'Without an allow header, the cross-origin response cannot be read. The simple request is still sent.',
  readableBody:
    'The response is readable. Narrow the allowed origins and the data returned on the server side.',
  mismatchBody: 'The combination does not meet the browser requirements (such as * with credentials).',
  allowOriginRow: 'Allowed origin',
  credentialsRow: 'Credentials',
  credentialsOn: 'Allow-Credentials: true in the response',
  credentialsOff: 'Not specified',
  pointRow: 'Key point',
  point: 'CORS controls reading the response; it does not stop the request from being sent.',
  notesLabel: 'What to watch',
}

function CorsDemo() {
  const { lang } = useShell()
  const t = lang === 'en' ? TEXT_EN : TEXT_JA
  const allowOriginLabels = lang === 'en' ? ALLOW_ORIGIN_EN : ALLOW_ORIGIN_JA
  const [allowOrigin, setAllowOrigin] = useState<AllowOrigin>('none')
  const [allowCredentials, setAllowCredentials] = useState(false)
  const [kind, setKind] = useState<RequestKind>('simple-get')
  const [withCredentials, setWithCredentials] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  const result = evaluateCors(
    {
      allowOrigin,
      allowCredentials,
      allowMethods: ['GET', 'POST'],
      allowHeaders: ['Content-Type', 'X-Api-Key'],
    },
    { kind, withCredentials },
    lang,
  )

  const tone = result.verdict === 'blocked' ? 'bad' : result.verdict

  const reset = () => {
    setAllowOrigin('none')
    setAllowCredentials(false)
    setKind('simple-get')
    setWithCredentials(false)
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'cors-wildcard-creds',
          question: 'The server returns Allow-Origin: * with Allow-Credentials: true, and the page sends credentials. Can the page read the response?',
          options: [
            { id: 'yes', label: 'Yes: the wildcard matches every origin' },
            { id: 'no', label: 'No: the browser blocks it' },
            { id: 'preflight', label: 'Yes, but only for JSON POST' },
            { id: 'depends', label: 'It depends on the request method' },
          ],
          correctId: 'no',
          explanation: 'The specification forbids using * together with credentials. The browser blocks the request, so the response is not readable.',
          apply: () => {
            setAllowOrigin('wildcard')
            setAllowCredentials(true)
            setWithCredentials(true)
          },
        },
        {
          id: 'cors-origin-creds',
          question: 'The server echoes the request origin and allows credentials. The request is a simple GET with cookies. What happens?',
          options: [
            { id: 'blocked', label: 'The browser blocks it' },
            { id: 'readable', label: 'The request is sent and the response is readable' },
            { id: 'preflight', label: 'A preflight is sent first' },
            { id: 'noread', label: 'Sent, but the response is not readable' },
          ],
          correctId: 'readable',
          explanation: 'A single matching origin with Allow-Credentials: true is the valid CORS setup. The response is readable for that origin.',
          apply: () => {
            setAllowOrigin('origin')
            setAllowCredentials(true)
            setWithCredentials(true)
          },
        },
      ]
    : [
        {
          id: 'cors-wildcard-creds',
          question: 'サーバーが Allow-Origin: * と Allow-Credentials: true を返し、ページが資格情報付きで送信します。レスポンスは読めますか？',
          options: [
            { id: 'yes', label: '読める：* はすべてのオリジンに一致する' },
            { id: 'no', label: '読めない：ブラウザが遮断する' },
            { id: 'preflight', label: '読めるが JSON POST のときだけ' },
            { id: 'depends', label: 'リクエストの種類次第' },
          ],
          correctId: 'no',
          explanation: '仕様は * と資格情報の併用を禁止しています。ブラウザが遮断するため、レスポンスは読めません。',
          apply: () => {
            setAllowOrigin('wildcard')
            setAllowCredentials(true)
            setWithCredentials(true)
          },
        },
        {
          id: 'cors-origin-creds',
          question: 'サーバーがリクエストのオリジンをそのまま返し、資格情報も許可する設定です。Cookie 付きの単純 GET を送るとどうなりますか？',
          options: [
            { id: 'blocked', label: 'ブラウザが遮断する' },
            { id: 'readable', label: '送信され、レスポンスも読める' },
            { id: 'preflight', label: '先にプリフライトが送られる' },
            { id: 'noread', label: '送信されるがレスポンスは読めない' },
          ],
          correctId: 'readable',
          explanation: '一致したオリジンを返し Allow-Credentials: true も付ける形は正しい CORS 設定です。そのオリジンからレスポンスを読めます。',
          apply: () => {
            setAllowOrigin('origin')
            setAllowCredentials(true)
            setWithCredentials(true)
          },
        },
      ]

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <div className="demo-grid">
        <Segmented<AllowOrigin>
          label="Access-Control-Allow-Origin"
          value={allowOrigin}
          onChange={setAllowOrigin}
          options={[
            { value: 'none', label: lang === 'en' ? 'Return nothing' : '返さない', detail: lang === 'en' ? 'No header' : 'ヘッダー無し' },
            { value: 'origin', label: lang === 'en' ? 'Return the origin' : 'オリジンを返す', detail: 'https://app.example.com' },
            { value: 'wildcard', label: '*', detail: lang === 'en' ? 'Every origin' : 'すべてのオリジン' },
          ]}
        />
        <div style={{ display: 'grid', gap: 12 }}>
          <Switch
            label="Allow-Credentials: true"
            hint={t.credentialsHint}
            checked={allowCredentials}
            onChange={setAllowCredentials}
          />
          <Switch
            label={t.sendCredentials}
            hint={t.sendCredentialsHint}
            checked={withCredentials}
            onChange={setWithCredentials}
          />
        </div>
      </div>

      <Segmented<RequestKind>
        label={t.requestLabel}
        value={kind}
        onChange={setKind}
        options={REQUEST_KINDS.map((item) => ({
          value: item.id,
          label: lang === 'en' ? item.labelEn : item.label,
          detail: lang === 'en' ? item.detailEn : item.detail,
        }))}
      />

      <div className="demo-grid">
        <div className="result-box">
          <span className="result-box__label">{t.preflightLabel}</span>
          {result.preflight ? t.preflightYes : t.preflightNo}
        </div>
        <div className={`result-box ${result.requestSent ? 'result-box--bad' : 'result-box--ok'}`}>
          <span className="result-box__label">{t.sentLabel}</span>
          {result.requestSent ? t.sent : t.notSent}
        </div>
        <div className={`result-box ${result.readable ? 'result-box--ok' : 'result-box--bad'}`}>
          <span className="result-box__label">{t.readableLabel}</span>
          {result.readable ? t.readable : t.notReadable}
        </div>
      </div>

      <div className="result-box">
        <span className="result-box__label">{t.headersLabel}</span>
        {result.responseHeaders.length > 0 ? (
          <ul style={{ margin: 0, paddingLeft: '1.1em' }}>
            {result.responseHeaders.map((header) => (
              <li key={header}>{header}</li>
            ))}
          </ul>
        ) : (
          t.noHeaders
        )}
      </div>

      <Verdict tone={tone} title={result.summary}>
        <p>
          {allowOrigin === 'none'
            ? t.noneBody
            : result.readable
              ? t.readableBody
              : t.mismatchBody}
        </p>
      </Verdict>

      <KeyValue
        rows={[
          [t.allowOriginRow, allowOriginLabels[allowOrigin]],
          [t.credentialsRow, allowCredentials ? t.credentialsOn : t.credentialsOff],
          [t.pointRow, t.point],
        ]}
      />

      <div className="notes">
        <p className="notes__label">{t.notesLabel}</p>
        <ul>
          {result.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'same-origin-cors',
  title: '同一オリジンポリシーと CORS — 読めないが、届く',
  category: 'browser',
  summary: 'オリジンの境界、単純リクエストとプリフライト、Allow-Origin と認証情報の組み合わせを切り替え、CORS が何を制御しているかを確認します。',
  tags: ['SOP', 'CORS', 'プリフライト', 'オリジン', 'Fetch'],
  overview: [
    'ブラウザは、別のオリジン（スキーム・ホスト・ポートの組）から読み込んだ文書が、元のページのデータを自由に読めないようにします。これが同一オリジンポリシー（SOP）です。SOP が無ければ、任意のサイトの JavaScript が、開いているタブの内容やログイン済みの API 応答を読み放題になります。',
    'CORS は、この制限をサーバーの意思で緩める仕組みです。サーバーが Access-Control-Allow-Origin で許可したオリジンに限り、ブラウザは応答を JavaScript に渡します。ここで重要なのは、CORS が「送信」を止める仕組みではないという点です。単純リクエストはプリフライト無しで送信され、サーバーは処理を実行します。ブラウザが止めるのは「応答の読み取り」です。',
    'そのため、状態を変更する API は、CORS に頼らずサーバー側で認可と CSRF 対策を行います。CORS 設定の誤り（* と認証情報の併用、Origin の無条件反射）は、情報の読み取りを許す原因になります。',
  ],
  conditions: [
    'Access-Control-Allow-Origin: * を、認証情報を伴う API に設定している。',
    'リクエストの Origin ヘッダーを検証せず、そのまま Allow-Origin に反射している。',
    'CORS を「クロスサイト攻撃を防ぐ仕組み」と誤解し、サーバー側の認可を省略している。',
    '単純リクエストで状態を変更する API（GET での削除など）を用意している。',
    '許可メソッド・許可ヘッダーを * や過剰な範囲で返している。',
  ],
  impact: [
    '悪意あるサイトが、利用者のログイン済みセッションで API を呼び、応答を読み取られる。',
    'Origin の反射により、想定外のサイトに機密情報が渡る。',
    'CORS を根拠に認可を省略した API が、直接アクセスで保護されていない。',
    'プリフライトを誤って通すことで、独自ヘッダー経由の操作が許可される。',
  ],
  mechanism: {
    caption: '悪意あるサイトからのクロスオリジン要求。応答は読めなくても、サーバー側の処理は実行される。',
    steps: [
      { from: 'user', to: 'attacker', label: '罠サイトを開く', detail: '利用者が、攻撃者の用意したページを訪れる。', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'スクリプトを実行させる', detail: '罠ページの JavaScript が、標的 API へクロスオリジン要求を出す。', tone: 'bad' },
      { from: 'client', to: 'server', label: 'Cookie 付きで送信', detail: '単純リクエストならプリフライト無しで送信され、セッション Cookie も付く。', tone: 'bad' },
      { from: 'server', to: 'client', label: '処理して応答', detail: 'サーバーは要求を処理する。CORS ヘッダーが無ければ、この時点で応答は遮断対象になる。', tone: 'info' },
      { from: 'client', to: 'client', label: 'SOP により読み取りを遮断', detail: 'ブラウザは応答を JavaScript に渡さない。攻撃者は中身を読めない。', tone: 'ok' },
      { from: 'attacker', to: null, label: 'それでも処理は済んでいる', detail: '送金・削除・設定変更など、副作用のある操作は実行済み。CSRF 対策が別途必要。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'CORS の設定を切り替える',
    intro: '許可オリジン・認証情報・リクエスト種別を変えて、プリフライトの有無と、送信・読み取りの結果を確認します。',
    Component: CorsDemo,
  },
  badCode: {
    title: 'Origin を無条件に反射し、認証情報も許可する',
    lang: 'javascript',
    code: `app.use((req, res, next) => {
  // 1. 受け取った Origin をそのまま返す = どのサイトからでも読める
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
  // 2. 認証情報も許可する
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Headers', '*')
  next()
})

// 3. 状態を変更する操作を GET で受けている
app.get('/api/delete', (req, res) => {
  deleteAccount(req.query.id)
  res.json({ ok: true })
})`,
    note: '任意のサイトが、利用者の Cookie 付きで API を呼び、応答まで読めます。GET での状態変更はプリフライトも無しに実行されます。',
  },
  goodCode: {
    title: '許可リストで照合し、認可はサーバー側で行う',
    lang: 'javascript',
    code: `const ALLOWED_ORIGINS = new Set(['https://app.example.com', 'https://admin.example.com'])

app.use((req, res, next) => {
  const origin = req.headers.origin
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    // キャッシュを分ける。同じ URL でも Origin ごとに応答が変わるため
    res.setHeader('Vary', 'Origin')
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Csrf-Token')
    return res.sendStatus(204)
  }
  next()
})

// 状態変更は POST/PATCH + CSRF トークン + サーバー側の認可で守る
app.post('/api/accounts/:id/delete', requireAuth, requireCsrf, (req, res) => {
  if (req.user.id !== req.params.id && req.user.role !== 'admin') {
    return res.sendStatus(403)
  }
  deleteAccount(req.params.id)
  res.json({ ok: true })
})`,
    note: 'CORS は応答の読み取りを制御するだけです。誰が何をしてよいかは、サーバー側の認可で決めます。',
  },
  limits: [
    'この教材のモデルは、Fetch 標準の細かな条件（simple header の範囲、プリフライトのキャッシュ、リダイレクト時の扱い）を簡略化しています。',
    'CORS はブラウザが守る仕組みです。ブラウザ以外のクライアント（curl・スクレイパー）には適用されません。',
    'CSRF 対策として CORS だけに頼ることはできません。SameSite Cookie・CSRF トークン・Origin 検証を組み合わせます。',
    '同一オリジンの定義にポート番号が含まれます。http と https、example.com と www.example.com は別のオリジンです。',
  ],
  references: [
    { title: 'Cross-Origin Resource Sharing (CORS)', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/CORS', source: 'MDN' },
    { title: '同一オリジンポリシー', titleEn: 'Same-origin policy', url: 'https://developer.mozilla.org/ja/docs/Web/Security/Same-origin_policy', source: 'MDN' },
    { title: 'Fetch Standard', url: 'https://fetch.spec.whatwg.org/', source: 'WHATWG' },
    { title: 'REST Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['csp-clickjacking', 'csrf'],
  issue: 6,
  minutes: 9,
}

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Same-origin policy and CORS — unreadable, yet delivered',
  summary:
    'Switch the origin boundary, simple requests and preflights, and Allow-Origin with credentials to see what CORS actually controls.',
  tags: ['SOP', 'CORS', 'Preflight', 'Origins', 'Fetch'],
  overview: [
    'A browser prevents a document loaded from another origin (scheme, host and port) from freely reading the original page’s data. That is the same-origin policy (SOP). Without it, JavaScript from any site could read the contents of open tabs and authenticated API responses.',
    'CORS is how a server deliberately relaxes that restriction. Only origins the server allows with Access-Control-Allow-Origin receive the response in JavaScript. Crucially, CORS does not stop the request from being sent: simple requests go out without a preflight and the server processes them. What the browser blocks is reading the response.',
    'So APIs that change state must enforce authorization and CSRF protection on the server rather than relying on CORS. Misconfigured CORS (* with credentials, reflecting any Origin) allows data to be read.',
  ],
  conditions: [
    'Access-Control-Allow-Origin: * is set on an API that uses credentials.',
    'The Origin header is reflected without validation.',
    'CORS is misunderstood as "protection against cross-site attacks", so server-side authorization is skipped.',
    'An API changes state through a simple request (such as deleting via GET).',
    'Allowed methods and headers are returned as * or far too broadly.',
  ],
  impact: [
    'A malicious site calls the API with the user’s logged-in session and reads the response.',
    'Reflecting the Origin passes sensitive data to unexpected sites.',
    'An API that skips authorization because of CORS is unprotected against direct access.',
    'Wrongly accepting preflights allows actions through custom headers.',
  ],
  mechanism: {
    caption: 'A cross-origin request from a malicious site. Even if the response cannot be read, the server has already acted.',
    steps: [
      { from: 'user', to: 'attacker', label: 'Open the trap site', detail: 'The user visits a page prepared by the attacker.', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'Run a script', detail: 'JavaScript on the trap page sends a cross-origin request to the target API.', tone: 'bad' },
      { from: 'client', to: 'server', label: 'Sent with cookies', detail: 'A simple request goes out without a preflight, session cookie attached.', tone: 'bad' },
      { from: 'server', to: 'client', label: 'Process and respond', detail: 'The server processes the request. Without CORS headers the response becomes subject to blocking.', tone: 'info' },
      { from: 'client', to: 'client', label: 'SOP blocks the read', detail: 'The browser withholds the response from JavaScript. The attacker cannot read it.', tone: 'ok' },
      { from: 'attacker', to: null, label: 'The action already happened', detail: 'Transfers, deletions and setting changes already ran. CSRF protection is still needed.', tone: 'bad' },
    ],
  },
  demo: {
    Component: CorsDemo,
    title: 'Switch the CORS settings',
    intro: 'Change the allowed origin, credentials and request type to see the preflight and whether the request is sent and readable.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Reflecting Origin unconditionally and allowing credentials',
    code: `app.use((req, res, next) => {
  // 1. Return the received Origin as-is = any site can read it
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
  // 2. Allow credentials too
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Headers', '*')
  next()
})

// 3. Accepting a state-changing action over GET
app.get('/api/delete', (req, res) => {
  deleteAccount(req.query.id)
  res.json({ ok: true })
})`,
    note: 'Any site can call the API with the user’s cookie and even read the response. State changes over GET run without a preflight.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Match an allowlist and authorize on the server',
    code: `const ALLOWED_ORIGINS = new Set(['https://app.example.com', 'https://admin.example.com'])

app.use((req, res, next) => {
  const origin = req.headers.origin
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    // Separate caches: the response differs per Origin for the same URL
    res.setHeader('Vary', 'Origin')
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Csrf-Token')
    return res.sendStatus(204)
  }
  next()
})

// State changes are protected by POST/PATCH + CSRF token + server-side authorization
app.post('/api/accounts/:id/delete', requireAuth, requireCsrf, (req, res) => {
  if (req.user.id !== req.params.id && req.user.role !== 'admin') {
    return res.sendStatus(403)
  }
  deleteAccount(req.params.id)
  res.json({ ok: true })
})`,
    note: 'CORS only controls reading the response. Who may do what is decided by server-side authorization.',
  },
  limits: [
    'The model here simplifies details of the Fetch standard (simple header ranges, preflight caching, redirect handling).',
    'CORS is enforced by browsers. Non-browser clients such as curl and scrapers are unaffected.',
    'CORS alone is not CSRF protection. Combine SameSite cookies, CSRF tokens and Origin checks.',
    'Port numbers are part of the origin. http and https, and example.com and www.example.com, are different origins.',
  ],
}

export default lesson
