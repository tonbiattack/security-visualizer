import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { buildSetCookie, evaluateCookie } from '../../lib/cookie'
import type { AccessMode, CookieContext, SameSite } from '../../lib/cookie'
import { useShell } from '../../lib/lang'
import type { Lesson } from '../../types'

const ACCESS_JA: { value: AccessMode; label: string; detail: string }[] = [
  { value: 'document.cookie', label: 'JavaScript', detail: 'document.cookie で読む' },
  { value: 'link', label: 'リンク遷移', detail: '他サイトからトップレベル GET で移動' },
  { value: 'img', label: '画像の埋め込み', detail: '<img src> によるクロスサイト取得' },
  { value: 'fetch', label: 'fetch', detail: 'JavaScript からのクロスサイト要求' },
  { value: 'form-post', label: 'フォーム POST', detail: '他サイトのフォームから送信' },
]

const ACCESS_EN: typeof ACCESS_JA = [
  { value: 'document.cookie', label: 'JavaScript', detail: 'Read with document.cookie' },
  { value: 'link', label: 'Link navigation', detail: 'Top-level GET from another site' },
  { value: 'img', label: 'Embedded image', detail: 'Cross-site fetch via <img src>' },
  { value: 'fetch', label: 'fetch', detail: 'Cross-site request from JavaScript' },
  { value: 'form-post', label: 'Form POST', detail: 'Submitted from another site’s form' },
]

const TEXT_JA = {
  frameTitle: 'Cookie の属性を組み替える',
  frameIntro:
    'Set-Cookie の属性と、アクセスの状況を切り替えます。ブラウザは「保存するか」「送るか」「JavaScript から読めるか」を別々に判断します。',
  footnote: '実際の Cookie は変更しません。判定はブラウザの挙動を単純化したモデルです。',
  secureHint: 'HTTPS の通信でのみ送信する',
  httpOnlyHint: 'JavaScript（document.cookie）から読めなくする',
  schemeLabel: '接続',
  relationLabel: 'リクエストの関係',
  sameSite: '同一サイト',
  crossSite: 'クロスサイト',
  accessLabel: 'そのリクエストの種類',
  setCookieLabel: 'サーバーが返す Set-Cookie',
  storedLabel: 'ブラウザが保存したか',
  stored: '保存した',
  notStored: '保存しなかった',
  sentLabel: 'このリクエストで送信されたか',
  sent: '送信した',
  notSent: '送信しなかった',
  readableLabel: 'JavaScript から読めるか',
  readable: '読める',
  notReadable: '読めない',
  okBody: 'この組み合わせでは、値が意図せず読まれたり送られたりする経路がありません。',
  warnBody: '守れている範囲と、そうでない範囲が混在しています。下の注記を確認してください。',
  badBody: 'この状態は、セッションの乗っ取りや CSRF につながります。',
  noteKey: '注記',
}

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Recombine the cookie attributes',
  frameIntro:
    'Change the Set-Cookie attributes and the request situation. The browser decides separately whether to store, send and expose the value to JavaScript.',
  footnote: 'No real cookie is changed. The verdict is a simplified model of browser behavior.',
  secureHint: 'Send only over HTTPS',
  httpOnlyHint: 'Hide the value from JavaScript (document.cookie)',
  schemeLabel: 'Connection',
  relationLabel: 'Request relationship',
  sameSite: 'Same-site',
  crossSite: 'Cross-site',
  accessLabel: 'Type of request',
  setCookieLabel: 'Set-Cookie the server returns',
  storedLabel: 'Stored by the browser',
  stored: 'Stored',
  notStored: 'Not stored',
  sentLabel: 'Sent with this request',
  sent: 'Sent',
  notSent: 'Not sent',
  readableLabel: 'Readable from JavaScript',
  readable: 'Readable',
  notReadable: 'Not readable',
  okBody: 'With this combination, there is no path that reads or sends the value unintentionally.',
  warnBody: 'Some parts are protected and some are not. Check the notes below.',
  badBody: 'This state leads to session hijacking or CSRF.',
  noteKey: 'Note',
}

function CookieDemo() {
  const { lang } = useShell()
  const t = lang === 'en' ? TEXT_EN : TEXT_JA
  const accessOptions = lang === 'en' ? ACCESS_EN : ACCESS_JA
  const [secure, setSecure] = useState(false)
  const [httpOnly, setHttpOnly] = useState(false)
  const [sameSite, setSameSite] = useState<SameSite>('Lax')
  const [scheme, setScheme] = useState<CookieContext['scheme']>('https')
  const [relation, setRelation] = useState<CookieContext['relation']>('same-site')
  const [access, setAccess] = useState<AccessMode>('document.cookie')
  const [resetKey, setResetKey] = useState(0)

  const attrs = { secure, httpOnly, sameSite }
  const ctx = { scheme, relation, access }
  const result = evaluateCookie(attrs, ctx, lang)
  const setCookie = buildSetCookie('session', 's3cr3t-session-id', attrs)

  const reset = () => {
    setSecure(false)
    setHttpOnly(false)
    setSameSite('Lax')
    setScheme('https')
    setRelation('same-site')
    setAccess('document.cookie')
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'cookie-none-insecure',
          question: 'SameSite=None is set without Secure. Does the browser store the cookie?',
          options: [
            { id: 'stored', label: 'Yes, it is stored' },
            { id: 'not-stored', label: 'No, it is rejected' },
            { id: 'stored-not-sent', label: 'Stored but never sent' },
            { id: 'js', label: 'Stored and readable from JavaScript' },
          ],
          correctId: 'not-stored',
          explanation: 'SameSite=None requires Secure. Without Secure the browser rejects the cookie.',
          apply: () => {
            setSameSite('None')
            setSecure(false)
          },
        },
        {
          id: 'cookie-lax-post',
          question: 'Secure, HttpOnly and SameSite=Lax are set. A cross-site POST arrives. Is the cookie sent?',
          options: [
            { id: 'sent', label: 'Yes, it is sent' },
            { id: 'not-sent', label: 'No, it is not sent' },
            { id: 'not-stored', label: 'The cookie is not stored' },
            { id: 'js', label: 'It is sent and readable from JavaScript' },
          ],
          correctId: 'not-sent',
          explanation: 'SameSite=Lax only sends the cookie on top-level GET navigations. A cross-site POST does not carry it.',
          apply: () => {
            setSecure(true)
            setHttpOnly(true)
            setSameSite('Lax')
            setRelation('cross-site')
            setAccess('form-post')
          },
        },
        {
          id: 'cookie-js-readable',
          question: 'HttpOnly is off and the cookie is stored. Can JavaScript read it?',
          options: [
            { id: 'readable', label: 'Yes, document.cookie can read it' },
            { id: 'not-readable', label: 'No, HttpOnly is not the only protection' },
            { id: 'not-stored', label: 'The cookie is not stored' },
            { id: 'sent', label: 'It is only sent to the server' },
          ],
          correctId: 'readable',
          explanation: 'Without HttpOnly, document.cookie exposes the value to scripts. An XSS bug can then steal the session.',
          apply: () => {
            setHttpOnly(false)
            setSecure(true)
            setSameSite('Lax')
            setRelation('same-site')
            setAccess('document.cookie')
          },
        },
      ]
    : [
        {
          id: 'cookie-none-insecure',
          question: 'SameSite=None を Secure なしで設定しました。ブラウザは Cookie を保存しますか？',
          options: [
            { id: 'stored', label: '保存する' },
            { id: 'not-stored', label: '保存しない（拒否される）' },
            { id: 'stored-not-sent', label: '保存するが送信されない' },
            { id: 'js', label: '保存され、JavaScript から読める' },
          ],
          correctId: 'not-stored',
          explanation: 'SameSite=None には Secure が必要です。Secure が無いとブラウザは Cookie を拒否します。',
          apply: () => {
            setSameSite('None')
            setSecure(false)
          },
        },
        {
          id: 'cookie-lax-post',
          question: 'Secure・HttpOnly・SameSite=Lax を設定しました。クロスサイトの POST が届きます。Cookie は送られますか？',
          options: [
            { id: 'sent', label: '送られる' },
            { id: 'not-sent', label: '送られない' },
            { id: 'not-stored', label: 'Cookie が保存されない' },
            { id: 'js', label: '送られ、JavaScript からも読める' },
          ],
          correctId: 'not-sent',
          explanation: 'SameSite=Lax はトップレベルの GET 遷移でだけ Cookie を送ります。クロスサイトの POST には付きません。',
          apply: () => {
            setSecure(true)
            setHttpOnly(true)
            setSameSite('Lax')
            setRelation('cross-site')
            setAccess('form-post')
          },
        },
        {
          id: 'cookie-js-readable',
          question: 'HttpOnly を外し、Cookie が保存されています。JavaScript から読めますか？',
          options: [
            { id: 'readable', label: '読める：document.cookie で取得できる' },
            { id: 'not-readable', label: '読めない：HttpOnly 以外の保護がある' },
            { id: 'not-stored', label: 'Cookie が保存されない' },
            { id: 'sent', label: 'サーバーに送られるだけ' },
          ],
          correctId: 'readable',
          explanation: 'HttpOnly が無いと document.cookie から値を読めます。XSS があればセッションを盗まれます。',
          apply: () => {
            setHttpOnly(false)
            setSecure(true)
            setSameSite('Lax')
            setRelation('same-site')
            setAccess('document.cookie')
          },
        },
      ]

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <div className="demo-grid">
        <Switch label="Secure" hint={t.secureHint} checked={secure} onChange={setSecure} />
        <Switch label="HttpOnly" hint={t.httpOnlyHint} checked={httpOnly} onChange={setHttpOnly} />
        <Segmented<SameSite>
          label="SameSite"
          value={sameSite}
          onChange={setSameSite}
          compact
          options={[
            { value: 'Strict', label: 'Strict' },
            { value: 'Lax', label: 'Lax' },
            { value: 'None', label: 'None' },
          ]}
        />
      </div>

      <div className="demo-grid">
        <Segmented<CookieContext['scheme']>
          label={t.schemeLabel}
          value={scheme}
          onChange={setScheme}
          compact
          options={[
            { value: 'https', label: 'HTTPS' },
            { value: 'http', label: 'HTTP' },
          ]}
        />
        <Segmented<CookieContext['relation']>
          label={t.relationLabel}
          value={relation}
          onChange={setRelation}
          compact
          options={[
            { value: 'same-site', label: t.sameSite },
            { value: 'cross-site', label: t.crossSite },
          ]}
        />
      </div>

      <Segmented<AccessMode>
        label={t.accessLabel}
        value={access}
        onChange={setAccess}
        options={accessOptions}
      />

      <div className="result-box">
        <span className="result-box__label">{t.setCookieLabel}</span>
        {setCookie}
      </div>

      <div className="demo-grid">
        <div className={`result-box ${result.stored ? 'result-box--ok' : 'result-box--bad'}`}>
          <span className="result-box__label">{t.storedLabel}</span>
          {result.stored ? t.stored : t.notStored}
        </div>
        <div className={`result-box ${result.sent ? 'result-box--bad' : ''}`}>
          <span className="result-box__label">{t.sentLabel}</span>
          {result.sent ? t.sent : t.notSent}
        </div>
        <div className={`result-box ${result.jsReadable ? 'result-box--bad' : 'result-box--ok'}`}>
          <span className="result-box__label">{t.readableLabel}</span>
          {result.jsReadable ? t.readable : t.notReadable}
        </div>
      </div>

      <Verdict tone={result.severity} title={result.summary}>
        <p>
          {result.severity === 'ok' ? t.okBody : result.severity === 'warn' ? t.warnBody : t.badBody}
        </p>
      </Verdict>

      <KeyValue rows={result.notes.map((note) => ({ key: t.noteKey, value: note }))} />
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'cookie-attributes',
  title: 'Cookie の属性 — いつ、どこへ、誰が読めるか',
  category: 'cookie',
  summary: 'Secure・HttpOnly・SameSite を切り替え、Cookie が保存されるか、送信されるか、JavaScript から読めるかを場面ごとに比較します。',
  tags: ['Cookie', 'SameSite', 'HttpOnly', 'CSRF', 'セッション'],
  overview: [
    'Cookie は、サーバーがブラウザに預ける小さな状態です。ブラウザは、以後のリクエストに条件を満たす Cookie を自動で付けます。ログイン状態（セッション ID）の保持に広く使われていますが、属性を誤ると、盗まれたり、意図しないサイトへ送られたりします。',
    'Secure は「HTTPS のときだけ送る」、HttpOnly は「JavaScript から読めなくする」、SameSite は「クロスサイトのリクエストに付けるか」を制御します。これらは独立しており、1 つ設定すれば全部守られるわけではありません。',
    '特に混同しやすいのが HttpOnly と XSS の関係です。HttpOnly は Cookie の値を読めなくしますが、XSS そのものを止めるわけではありません。XSS が成立すれば、そのページの権限で操作を実行できます。Cookie の設計は、XSS・CSRF・通信路の対策と組み合わせて考えます。',
  ],
  conditions: [
    'セッション Cookie に Secure も HttpOnly も付けていない。',
    'SameSite を明示せず、ブラウザ既定（主要ブラウザでは Lax）に任せている。',
    'クロスサイトに埋め込む必要のない Cookie に SameSite=None を付けている。',
    'SameSite=None を Secure 無しで設定し、ブラウザに黙って拒否されている。',
    'セッション ID を localStorage に置き、JavaScript から常に読める状態にしている。',
  ],
  impact: [
    '平文通信や XSS でセッション ID を盗まれ、ログイン状態を乗っ取られる。',
    'クロスサイトのフォーム送信で、ログイン済みの利用者に意図しない操作をさせる（CSRF）。',
    'SameSite=None の Cookie が第三者サイトへ送られ、追跡や情報の横流しに使われる。',
    '属性の組み合わせ不備で Cookie が保存されず、ログインが維持できない（機能障害）。',
  ],
  mechanism: {
    caption: 'Cookie の発行から送信まで。保存・送信・可読性は、それぞれ別の条件で決まる。',
    steps: [
      { from: 'user', to: 'client', label: 'ログインする', detail: '利用者が資格情報を送り、認証が成功する。', tone: 'info' },
      { from: 'server', to: 'client', label: 'Set-Cookie を返す', detail: 'セッション ID を属性付きで発行する。属性はここで決まる。', tone: 'info' },
      { from: 'client', to: 'client', label: 'ブラウザが保存', detail: 'Secure と接続方式、SameSite=None と Secure の組み合わせを検査する。', tone: 'ok' },
      { from: 'user', to: 'client', label: 'クロスサイトから遷移', detail: '別サイトのリンクや画像、フォームから要求が発生する。', tone: 'info' },
      { from: 'client', to: 'server', label: '属性に従って送信', detail: '同一サイトなら送信。クロスサイトは SameSite の値で変わる。', tone: 'ok' },
      { from: 'attacker', to: null, label: 'Cookie を使ったなりすまし', detail: '送信されたセッション ID を入手できれば、正規の利用者として振る舞える。', tone: 'bad' },
    ],
  },
  demo: {
    title: '属性と場面を切り替えて判定する',
    intro: 'Set-Cookie の属性、接続方式、リクエストの関係、アクセスの種類を変えて、ブラウザの判断を確認します。',
    Component: CookieDemo,
  },
  badCode: {
    title: '属性無しでセッション Cookie を発行する',
    lang: 'javascript',
    code: `// 属性が無い Set-Cookie。HTTPS でも HTTP でも送られ、JS からも読める
app.post('/login', (req, res) => {
  const sessionId = createSession(req.body)
  res.setHeader('Set-Cookie', \`session=\${sessionId}\`)
  res.redirect('/mypage')
})

// クライアント側でトークンを localStorage に保存する例
localStorage.setItem('session', sessionId)`,
    note: 'Secure が無いため平文でも送信され、HttpOnly が無いため XSS で読まれ、SameSite が無いためクロスサイト送信の制御も曖昧になります。',
  },
  goodCode: {
    title: '属性を明示し、__Host- 接頭辞を使う',
    lang: 'javascript',
    code: `app.post('/login', (req, res) => {
  const sessionId = createSession(req.body)

  res.cookie('__Host-session', sessionId, {
    secure: true,      // HTTPS のときだけ送る
    httpOnly: true,    // JavaScript から読めない
    sameSite: 'lax',   // クロスサイトの POST では送らない
    path: '/',         // __Host- は Path=/ が必須
    maxAge: 1000 * 60 * 30,
  })
  res.redirect('/mypage')
})`,
    note: '__Host- 接頭辞を付けると、Secure・Path=/・Domain 無しをブラウザが強制します。SameSite=None が必要な埋め込みでは、Secure と組み合わせ、対象を限定します。',
  },
  limits: [
    'SameSite は CSRF 対策の一部です。状態を変更する操作では、CSRF トークンや Origin の検証も併用します。',
    'HttpOnly は Cookie の読み取りを防ぐだけで、XSS による操作の実行は防げません。',
    'SameSite=Lax はトップレベル GET のリンク遷移では送信されます。GET で状態を変更しない設計が前提です。未設定時の Lax 扱いは主要ブラウザの既定で、古いクライアントや独自実装では保証されません。属性は明示してください。',
    'localhost では Secure の扱いがブラウザによって例外になります。本番の挙動とは異なる場合があります。',
    '第三者 Cookie の制限（CHIPS・partitioned）など、ブラウザごとの差異は継続的に変わります。',
  ],
  references: [
    { title: 'Set-Cookie', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Set-Cookie', source: 'MDN' },
    { title: 'SameSite cookies', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Set-Cookie#samesitesamesite-value', source: 'MDN' },
    { title: 'Cross-Site Request Forgery Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'RFC 6265: HTTP State Management Mechanism', url: 'https://www.rfc-editor.org/rfc/rfc6265', source: 'RFC' },
  ],
  related: ['csrf', 'xss'],
  issue: 4,
  minutes: 10,
}

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Cookie attributes — when, where and who can read them',
  summary:
    'Switch Secure, HttpOnly and SameSite and compare whether a cookie is stored, sent, or readable from JavaScript in each situation.',
  tags: ['Cookies', 'SameSite', 'HttpOnly', 'CSRF', 'Sessions'],
  overview: [
    'A cookie is a small piece of state the server leaves with the browser. The browser automatically attaches matching cookies to later requests. Cookies are widely used to keep a login session, but the wrong attributes let the value be stolen or sent to unintended sites.',
    'Secure controls "send only over HTTPS", HttpOnly "hide from JavaScript", and SameSite "whether to attach to cross-site requests". They are independent: setting one does not protect everything.',
    'The relationship between HttpOnly and XSS is often confused. HttpOnly hides the cookie value but does not stop XSS itself. If XSS succeeds, the attacker can act with that page’s privileges. Design cookies together with XSS, CSRF and transport protection.',
  ],
  conditions: [
    'The session cookie has neither Secure nor HttpOnly.',
    'SameSite is not set and the browser default (Lax in major browsers) is left to decide.',
    'A cookie that does not need cross-site embedding is given SameSite=None.',
    'SameSite=None is set without Secure, and browsers silently reject it.',
    'The session ID lives in localStorage and is always readable from JavaScript.',
  ],
  impact: [
    'The session ID is stolen over plaintext or via XSS, and the login session is hijacked.',
    'Cross-site form posts make a logged-in user perform unintended actions (CSRF).',
    'A SameSite=None cookie is sent to third-party sites and used for tracking or leaking data.',
    'A bad attribute combination means the cookie is not stored, so login does not persist (a functional bug).',
  ],
  mechanism: {
    caption: 'From issuing to sending a cookie. Storage, sending and readability each depend on different conditions.',
    steps: [
      { from: 'user', to: 'client', label: 'Log in', detail: 'The user submits credentials and authentication succeeds.', tone: 'info' },
      { from: 'server', to: 'client', label: 'Return Set-Cookie', detail: 'Issue the session ID with attributes. The attributes are decided here.', tone: 'info' },
      { from: 'client', to: 'client', label: 'The browser stores it', detail: 'It checks Secure against the scheme, and SameSite=None against Secure.', tone: 'ok' },
      { from: 'user', to: 'client', label: 'Arrive from another site', detail: 'A link, image or form on another site triggers a request.', tone: 'info' },
      { from: 'client', to: 'server', label: 'Send according to the attributes', detail: 'Sent for same-site. For cross-site it depends on the SameSite value.', tone: 'ok' },
      { from: 'attacker', to: null, label: 'Impersonate with the cookie', detail: 'Anyone who obtains the sent session ID can act as the legitimate user.', tone: 'bad' },
    ],
  },
  demo: {
    Component: CookieDemo,
    title: 'Switch the attributes and the situation',
    intro: 'Change the Set-Cookie attributes, the connection, the request relationship and the access type to see what the browser decides.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Issuing a session cookie without attributes',
    code: `// A Set-Cookie with no attributes. Sent over HTTPS and HTTP, and readable from JS
app.post('/login', (req, res) => {
  const sessionId = createSession(req.body)
  res.setHeader('Set-Cookie', \`session=\${sessionId}\`)
  res.redirect('/mypage')
})

// Storing the token in localStorage on the client
localStorage.setItem('session', sessionId)`,
    note: 'Without Secure it is sent in plaintext, without HttpOnly it is read by XSS, and without SameSite cross-site sending is loosely controlled.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'State the attributes and use the __Host- prefix',
    code: `app.post('/login', (req, res) => {
  const sessionId = createSession(req.body)

  res.cookie('__Host-session', sessionId, {
    secure: true,      // send only over HTTPS
    httpOnly: true,    // unreadable from JavaScript
    sameSite: 'lax',   // not sent on cross-site POST
    path: '/',         // __Host- requires Path=/
    maxAge: 1000 * 60 * 30,
  })
  res.redirect('/mypage')
})`,
    note: 'The __Host- prefix makes the browser enforce Secure, Path=/ and no Domain. When SameSite=None is required for embedding, pair it with Secure and limit the target.',
  },
  limits: [
    'SameSite is only part of CSRF protection. Pair it with CSRF tokens or Origin checks for state-changing actions.',
    'HttpOnly only prevents reading the cookie; it does not prevent XSS from performing actions.',
    'SameSite=Lax still sends the cookie on top-level GET link navigation. Design so GET does not change state. The Lax default applies to major browsers; older clients and custom implementations do not guarantee it. Set the attribute explicitly.',
    'Browsers differ on Secure for localhost, so local behavior may differ from production.',
    'Third-party cookie restrictions (CHIPS, partitioned cookies) and other browser differences keep changing.',
  ],
}

export default lesson
