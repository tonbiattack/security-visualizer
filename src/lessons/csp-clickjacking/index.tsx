import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls'
import { evaluateCsp } from '../../lib/csp'
import type { CspPolicy } from '../../lib/csp'
import type { Lesson } from '../../types'

function CspClickjackingDemo() {
  const [hasInlineScript, setHasInlineScript] = useState(true)
  const [unsafeInline, setUnsafeInline] = useState(true)
  const [nonce, setNonce] = useState(false)
  const [allowCdn, setAllowCdn] = useState(false)
  const [usesCdn, setUsesCdn] = useState(false)
  const [frameAncestors, setFrameAncestors] = useState<CspPolicy['frameAncestors']>('unset')

  const result = evaluateCsp({ hasInlineScript, unsafeInline, nonce, allowCdn, usesCdn, frameAncestors })

  return (
    <DemoFrame
      title="CSP とフレーム制御を組み立てる"
      intro="CSP のディレクティブと frame-ancestors を切り替えます。インラインスクリプトが実行できるか、他サイトに埋め込めるかが変わります。"
      footnote="実際のページにヘッダーを付けるものではありません。判定はブラウザの挙動を単純化したモデルです。"
    >
      <div className="demo-grid">
        <Switch
          label="ページにインラインスクリプトがある"
          hint="<script> の中身や onclick 属性。XSS で挿入される形でもある"
          checked={hasInlineScript}
          onChange={setHasInlineScript}
        />
        <Switch
          label="'unsafe-inline' を許可する"
          hint="インラインスクリプトを実行できる。XSS 対策としては最悪の設定"
          checked={unsafeInline}
          onChange={setUnsafeInline}
        />
        <Switch
          label="nonce を発行する"
          hint="正規のインラインスクリプトにだけ nonce を付け、それ以外を止める"
          checked={nonce}
          onChange={setNonce}
        />
      </div>

      <div className="demo-grid">
        <Switch label="外部 CDN を許可する" hint="script-src に https://cdn.example.com を追加" checked={allowCdn} onChange={setAllowCdn} />
        <Switch label="実際に CDN のスクリプトを使う" hint="許可が無ければ読み込めない" checked={usesCdn} onChange={setUsesCdn} />
      </div>

      <Segmented<CspPolicy['frameAncestors']>
        label="frame-ancestors（埋め込みの許可）"
        value={frameAncestors}
        onChange={setFrameAncestors}
        compact
        options={[
          { value: 'unset', label: '未設定' },
          { value: 'none', label: "'none'" },
          { value: 'self', label: "'self'" },
        ]}
      />

      <div className="result-box">
        <span className="result-box__label">レスポンスヘッダー（Content-Security-Policy）</span>
        {result.header}
      </div>

      <div className="demo-grid">
        <div className={`result-box ${result.inlineAllowed ? 'result-box--bad' : 'result-box--ok'}`}>
          <span className="result-box__label">インラインスクリプト</span>
          {hasInlineScript ? (result.inlineAllowed ? '実行される' : 'ブロックされる') : '（対象なし）'}
        </div>
        <div className={`result-box ${result.cdnAllowed ? 'result-box--ok' : 'result-box--bad'}`}>
          <span className="result-box__label">CDN のスクリプト</span>
          {usesCdn ? (result.cdnAllowed ? '読み込める' : 'ブロックされる') : '（使用していない）'}
        </div>
        <div className={`result-box ${result.framingBlocked ? 'result-box--ok' : 'result-box--bad'}`}>
          <span className="result-box__label">他サイトからの iframe 埋め込み</span>
          {result.framingBlocked ? '拒否される' : '許される'}
        </div>
      </div>

      <Verdict tone={result.verdict} title={result.summary}>
        <p>{result.verdict === 'ok' ? 'スクリプトの実行範囲と埋め込みが、どちらも制限されています。' : '設定の組み合わせに弱点があります。下の注記を確認してください。'}</p>
      </Verdict>

      <div className="browser" style={{ maxWidth: 440, margin: '0 auto' }}>
        <div className="browser__bar">
          <span className="browser__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="browser__url">https://trap.example.test/coupon</span>
        </div>
        <div className="browser__page" style={{ position: 'relative', minHeight: 132 }}>
          <div style={{ opacity: result.framingBlocked ? 0.35 : 1 }}>
            <strong>アカウント設定</strong>
            <br />
            <span className="muted" style={{ fontSize: '0.78rem' }}>
              標的サイト（iframe で読み込まれる側）
            </span>
            <div style={{ marginTop: 12 }}>
              <button type="button" className="btn" disabled>
                アカウントを削除
              </button>
            </div>
          </div>
          {result.framingBlocked ? null : (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(23, 25, 29, 0.72)',
                color: '#f6f3ea',
                textAlign: 'center',
                padding: 12,
              }}
            >
              <div>
                <p style={{ margin: '0 0 10px', fontSize: '0.82rem' }}>無料クーポンを受け取る</p>
                <span style={{ border: '1px solid #f6f3ea', padding: '4px 12px', fontSize: '0.8rem' }}>ここをクリック</span>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="field__hint" style={{ textAlign: 'center' }}>
        {result.framingBlocked
          ? 'frame-ancestors により埋め込みが拒否され、透明なボタンを重ねられません。'
          : '罠ページの透明なボタンが、標的サイトの「削除」ボタンの上に重なっています。'}
      </p>

      <KeyValue rows={result.notes.map((note) => ({ key: '注記', value: note }))} />
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'csp-clickjacking',
  title: 'CSP とクリックジャッキング — 実行と埋め込みを制限する',
  category: 'browser',
  summary: 'CSP の許可リスト・nonce と、frame-ancestors による埋め込み制限を切り替え、XSS の被害軽減とクリックジャッキング対策を確認します。',
  tags: ['CSP', 'nonce', 'クリックジャッキング', 'frame-ancestors', 'X-Frame-Options'],
  overview: [
    'Content Security Policy（CSP）は、ページが読み込んでよいリソースをレスポンスヘッダーで宣言する仕組みです。既定では許可したものだけが実行・読み込みされます。XSS でスクリプトが挿入されても、それが許可リストに無ければブラウザが止めます。',
    'CSP は「XSS を根本から防ぐ」ものではありません。インラインスクリプトを許可する unsafe-inline を付けると、挿入されたスクリプトも実行されます。nonce（リクエストごとに発行する使い捨ての値）やハッシュを使い、正規のスクリプトだけを許可するのが基本です。',
    'クリックジャッキングは、標的サイトを iframe で埋め込み、透明なボタンを重ねて、利用者に意図しない操作をさせる攻撃です。frame-ancestors（CSP）または X-Frame-Options で、埋め込みを許可するオリジンを制限します。JavaScript による frame busting は回避されやすく、推奨されません。',
  ],
  conditions: [
    "CSP に script-src 'unsafe-inline' を付けたままにしている。",
    'CSP を導入したが default-src を緩く設定し、任意のホストからのスクリプトを許可している。',
    'frame-ancestors も X-Frame-Options も設定していない。',
    "frame-ancestors * や X-Frame-Options: ALLOW-FROM の誤用で、埋め込みを制限できていない。",
    'CSP を Report-Only モードのまま本番運用し、実際には何も止めていない。',
  ],
  impact: [
    'XSS が成立したとき、スクリプトの実行を止められず、セッション窃取や操作の実行につながる。',
    '他サイトに埋め込まれ、ログイン済みの利用者に削除・送金・設定変更をクリックさせる。',
    'CSP の設定不備により、正規の機能まで止まり、運用側が unsafe-inline を追加して弱くなる。',
    'サードパーティのスクリプトが侵害された場合、その権限でページ上で動かれる。',
  ],
  mechanism: {
    caption: 'クリックジャッキングの流れ。標的サイトを透明に重ね、利用者のクリックを奪う。',
    steps: [
      { from: 'attacker', to: 'user', label: '罠ページを用意', detail: 'クーポンなど、クリックしたくなる見た目を作る。', tone: 'bad' },
      { from: 'user', to: 'attacker', label: '罠ページを開く', detail: '利用者は正規のサイトだと思ってアクセスする。', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'iframe で標的を読み込む', detail: '標的サイトを埋め込み、CSS で透明にする。', tone: 'bad' },
      { from: 'client', to: 'server', label: '標的へリクエスト', detail: 'ログイン済みなら、セッション Cookie 付きで標的ページが読み込まれる。', tone: 'info' },
      { from: 'attacker', to: 'user', label: '透明なボタンを重ねる', detail: '「削除」ボタンの上に、見た目は「クーポンを受け取る」を置く。', tone: 'bad' },
      { from: 'user', to: 'server', label: '気づかずクリック', detail: '利用者のクリックが標的サイトの操作として送信される。', tone: 'bad' },
      { from: 'server', to: 'server', label: '操作が実行される', detail: 'frame-ancestors が無ければ、サーバーは正規の操作と区別できない。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'CSP と埋め込み制限を組み立てる',
    intro: 'インラインスクリプトの許可、nonce、CDN、frame-ancestors を切り替えて、何が止まり何が通るかを確認します。',
    Component: CspClickjackingDemo,
  },
  badCode: {
    title: 'CSP 無し、unsafe-inline、埋め込み制限なし',
    lang: 'javascript',
    code: `// セキュリティヘッダーを何も付けていない状態
app.use(express.static('public'))

// あるいは、XSS 対策のつもりで最も弱い CSP を付ける
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src *; script-src * 'unsafe-inline' 'unsafe-eval'",
  )
  next()
})`,
    note: '任意のホストのスクリプトとインラインスクリプトを許可しており、XSS を止められません。frame-ancestors も無いため、iframe で埋め込まれます。',
  },
  goodCode: {
    title: 'nonce 付き CSP と frame-ancestors',
    lang: 'javascript',
    code: `import crypto from 'node:crypto'

app.use((req, res, next) => {
  // 1. リクエストごとに nonce を発行する
  const nonce = crypto.randomBytes(16).toString('base64')
  res.locals.cspNonce = nonce

  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      \`script-src 'self' 'nonce-\${nonce}' https://cdn.example.com\`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://cdn.example.com",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      // 2. 他サイトからの埋め込みを拒否する
      "frame-ancestors 'none'",
      'upgrade-insecure-requests',
    ].join('; '),
  )
  next()
})

// 3. テンプレートでは、正規のスクリプトにだけ nonce を付ける
// <script nonce="<%= cspNonce %>" src="/app.js"></script>`,
    note: 'X-Frame-Options: DENY を併用すると、古いブラウザにも埋め込み拒否を伝えられます。まずは Report-Only で違反を観測し、段階的に強めます。',
  },
  limits: [
    'CSP は XSS の被害を減らす仕組みで、XSS の原因（出力時のエスケープ漏れ）を除去するものではありません。',
    'nonce はレスポンスごとに生成し、テンプレートへ安全に渡す必要があります。使い回しは効果を下げます。',
    'frame-ancestors は iframe 埋め込みを制御しますが、同一オリジン内の別ページや、別タブでの操作までは防ぎません。',
    'CSP のディレクティブはブラウザごとの対応差があります。実際の挙動は対象ブラウザで確認します。',
  ],
  references: [
    { title: 'Content-Security-Policy', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Content-Security-Policy', source: 'MDN' },
    { title: 'X-Frame-Options', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/X-Frame-Options', source: 'MDN' },
    { title: 'Clickjacking Defense Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'Content Security Policy Level 3', url: 'https://www.w3.org/TR/CSP3/', source: 'W3C' },
  ],
  related: ['xss', 'same-origin-cors'],
  issue: 6,
  minutes: 9,
}

export default lesson
