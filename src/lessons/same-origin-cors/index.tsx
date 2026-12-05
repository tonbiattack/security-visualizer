import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls'
import { REQUEST_KINDS, evaluateCors } from '../../lib/cors'
import type { AllowOrigin, RequestKind } from '../../lib/cors'
import type { Lesson } from '../../types'

const ALLOW_ORIGIN_LABEL: Record<AllowOrigin, string> = {
  none: '何も返さない',
  origin: '呼び出し元のオリジンを返す',
  wildcard: '*（すべて許可）',
}

function CorsDemo() {
  const [allowOrigin, setAllowOrigin] = useState<AllowOrigin>('none')
  const [allowCredentials, setAllowCredentials] = useState(false)
  const [kind, setKind] = useState<RequestKind>('simple-get')
  const [withCredentials, setWithCredentials] = useState(false)

  const result = evaluateCors(
    {
      allowOrigin,
      allowCredentials,
      allowMethods: ['GET', 'POST'],
      allowHeaders: ['Content-Type', 'X-Api-Key'],
    },
    { kind, withCredentials },
  )

  const tone = result.verdict === 'blocked' ? 'bad' : result.verdict

  return (
    <DemoFrame
      title="CORS の設定と結果を確かめる"
      intro="API 側の CORS 設定と、呼び出し側のリクエスト種別を切り替えます。「送信されたか」と「応答を読めたか」が別物である点に注目してください。"
      footnote="ブラウザの CORS 判定を単純化したモデルです。実際の判定は Fetch 標準の詳細な手順に従います。"
    >
      <div className="demo-grid">
        <Segmented<AllowOrigin>
          label="Access-Control-Allow-Origin"
          value={allowOrigin}
          onChange={setAllowOrigin}
          options={[
            { value: 'none', label: '返さない', detail: 'ヘッダー無し' },
            { value: 'origin', label: 'オリジンを返す', detail: 'https://app.example.com' },
            { value: 'wildcard', label: '*', detail: 'すべてのオリジン' },
          ]}
        />
        <div style={{ display: 'grid', gap: 12 }}>
          <Switch
            label="Allow-Credentials: true"
            hint="Cookie などの認証情報を伴う応答を許可する"
            checked={allowCredentials}
            onChange={setAllowCredentials}
          />
          <Switch
            label="リクエストに認証情報を付ける"
            hint="fetch(url, { credentials: 'include' }) に相当"
            checked={withCredentials}
            onChange={setWithCredentials}
          />
        </div>
      </div>

      <Segmented<RequestKind>
        label="呼び出し側のリクエスト"
        value={kind}
        onChange={setKind}
        options={REQUEST_KINDS.map((item) => ({ value: item.id, label: item.label, detail: item.detail }))}
      />

      <div className="demo-grid">
        <div className="result-box">
          <span className="result-box__label">プリフライト（OPTIONS）</span>
          {result.preflight ? '発生する' : '発生しない（単純リクエスト）'}
        </div>
        <div className={`result-box ${result.requestSent ? 'result-box--bad' : 'result-box--ok'}`}>
          <span className="result-box__label">リクエストは送信されたか</span>
          {result.requestSent ? '送信された' : '送信されなかった'}
        </div>
        <div className={`result-box ${result.readable ? 'result-box--ok' : 'result-box--bad'}`}>
          <span className="result-box__label">応答を JavaScript から読めるか</span>
          {result.readable ? '読める' : '読めない（遮断）'}
        </div>
      </div>

      <div className="result-box">
        <span className="result-box__label">返されるヘッダー</span>
        {result.responseHeaders.length > 0 ? (
          <ul style={{ margin: 0, paddingLeft: '1.1em' }}>
            {result.responseHeaders.map((header) => (
              <li key={header}>{header}</li>
            ))}
          </ul>
        ) : (
          '（CORS ヘッダーを返さない）'
        )}
      </div>

      <Verdict tone={tone} title={result.summary}>
        <p>
          {allowOrigin === 'none'
            ? '応答に許可ヘッダーが無いため、クロスオリジンの応答は読めません。ただし単純リクエストは送信されています。'
            : result.readable
              ? '応答が読める設定です。許可するオリジンと、返す情報の範囲をサーバー側で絞ってください。'
              : '設定の組み合わせがブラウザの要件を満たしていません（* と認証情報の併用など）。'}
        </p>
      </Verdict>

      <KeyValue
        rows={[
          ['許可オリジン', ALLOW_ORIGIN_LABEL[allowOrigin]],
          ['認証情報', allowCredentials ? '応答に Allow-Credentials: true' : '指定なし'],
          ['要点', 'CORS は応答の読み取りを制御する仕組みで、リクエストの送信自体は止めません。'],
        ]}
      />

      <div className="notes">
        <p className="notes__label">観察ポイント</p>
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
    { title: '同一オリジンポリシー', url: 'https://developer.mozilla.org/ja/docs/Web/Security/Same-origin_policy', source: 'MDN' },
    { title: 'Fetch Standard', url: 'https://fetch.spec.whatwg.org/', source: 'WHATWG' },
    { title: 'REST Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['csp-clickjacking', 'csrf'],
  issue: 6,
  minutes: 9,
}

export default lesson
