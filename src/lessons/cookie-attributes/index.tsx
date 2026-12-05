import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls'
import { buildSetCookie, evaluateCookie } from '../../lib/cookie'
import type { AccessMode, CookieContext, SameSite } from '../../lib/cookie'
import type { Lesson } from '../../types'

const ACCESS_OPTIONS: { value: AccessMode; label: string; detail: string }[] = [
  { value: 'document.cookie', label: 'JavaScript', detail: 'document.cookie で読む' },
  { value: 'link', label: 'リンク遷移', detail: '他サイトからトップレベル GET で移動' },
  { value: 'img', label: '画像の埋め込み', detail: '<img src> によるクロスサイト取得' },
  { value: 'fetch', label: 'fetch', detail: 'JavaScript からのクロスサイト要求' },
  { value: 'form-post', label: 'フォーム POST', detail: '他サイトのフォームから送信' },
]

function CookieDemo() {
  const [secure, setSecure] = useState(false)
  const [httpOnly, setHttpOnly] = useState(false)
  const [sameSite, setSameSite] = useState<SameSite>('Lax')
  const [scheme, setScheme] = useState<CookieContext['scheme']>('https')
  const [relation, setRelation] = useState<CookieContext['relation']>('same-site')
  const [access, setAccess] = useState<AccessMode>('document.cookie')

  const attrs = { secure, httpOnly, sameSite }
  const ctx = { scheme, relation, access }
  const result = evaluateCookie(attrs, ctx)
  const setCookie = buildSetCookie('session', 's3cr3t-session-id', attrs)

  return (
    <DemoFrame
      title="Cookie の属性を組み替える"
      intro="Set-Cookie の属性と、アクセスの状況を切り替えます。ブラウザは「保存するか」「送るか」「JavaScript から読めるか」を別々に判断します。"
      footnote="実際の Cookie は変更しません。判定はブラウザの挙動を単純化したモデルです。"
    >
      <div className="demo-grid">
        <Switch label="Secure" hint="HTTPS の通信でのみ送信する" checked={secure} onChange={setSecure} />
        <Switch
          label="HttpOnly"
          hint="JavaScript（document.cookie）から読めなくする"
          checked={httpOnly}
          onChange={setHttpOnly}
        />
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
          label="接続"
          value={scheme}
          onChange={setScheme}
          compact
          options={[
            { value: 'https', label: 'HTTPS' },
            { value: 'http', label: 'HTTP' },
          ]}
        />
        <Segmented<CookieContext['relation']>
          label="リクエストの関係"
          value={relation}
          onChange={setRelation}
          compact
          options={[
            { value: 'same-site', label: '同一サイト' },
            { value: 'cross-site', label: 'クロスサイト' },
          ]}
        />
      </div>

      <Segmented<AccessMode>
        label="そのリクエストの種類"
        value={access}
        onChange={setAccess}
        options={ACCESS_OPTIONS}
      />

      <div className="result-box">
        <span className="result-box__label">サーバーが返す Set-Cookie</span>
        {setCookie}
      </div>

      <div className="demo-grid">
        <div className={`result-box ${result.stored ? 'result-box--ok' : 'result-box--bad'}`}>
          <span className="result-box__label">ブラウザが保存したか</span>
          {result.stored ? '保存した' : '保存しなかった'}
        </div>
        <div className={`result-box ${result.sent ? 'result-box--bad' : ''}`}>
          <span className="result-box__label">このリクエストで送信されたか</span>
          {result.sent ? '送信した' : '送信しなかった'}
        </div>
        <div className={`result-box ${result.jsReadable ? 'result-box--bad' : 'result-box--ok'}`}>
          <span className="result-box__label">JavaScript から読めるか</span>
          {result.jsReadable ? '読める' : '読めない'}
        </div>
      </div>

      <Verdict tone={result.severity} title={result.summary}>
        <p>
          {result.severity === 'ok'
            ? 'この組み合わせでは、値が意図せず読まれたり送られたりする経路がありません。'
            : result.severity === 'warn'
              ? '守れている範囲と、そうでない範囲が混在しています。下の注記を確認してください。'
              : 'この状態は、セッションの乗っ取りや CSRF につながります。'}
        </p>
      </Verdict>

      <KeyValue rows={result.notes.map((note) => ({ key: '注記', value: note }))} />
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

export default lesson
