import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { Segmented, Switch, Verdict } from '../../components/controls'
import { SINK_CONTEXTS, previewRender } from '../../lib/xss'
import type { SinkContext } from '../../lib/xss'
import type { Lesson } from '../../types'

const PAYLOADS: { label: string; value: string }[] = [
  { label: '画像の読み込み失敗を装う', value: '<img src=x onerror="fetch(\'/steal?c=\'+document.cookie)">' },
  { label: '属性を閉じてタグを足す', value: '"><script>alert(document.domain)</script>' },
  { label: 'JavaScript 文字列を抜ける', value: "'; alert(document.cookie); //" },
  { label: 'URL を差し替える', value: 'javascript:alert(document.cookie)' },
]

function XssDemo() {
  const [context, setContext] = useState<SinkContext>('html-text')
  const [input, setInput] = useState(PAYLOADS[0].value)
  const [escaped, setEscaped] = useState(false)

  const meta = SINK_CONTEXTS.find((item) => item.id === context) ?? SINK_CONTEXTS[0]
  const preview = previewRender(context, input, escaped)

  return (
    <DemoFrame
      title="出力先を変えて、解釈のされ方を比べる"
      intro="同じ入力でも、埋め込む位置とエスケープの有無で意味が変わります。ここでは文字として表示するだけで、スクリプトは実行しません。"
      footnote="入力されたコードは実行しません。表示はテキストとしてのみ行います。"
    >
      <Segmented<SinkContext>
        label="出力先（コンテキスト）"
        value={context}
        onChange={setContext}
        options={SINK_CONTEXTS.map((item) => ({ value: item.id, label: item.label, detail: item.where }))}
      />

      <div className="field">
        <label className="field__label" htmlFor="xss-input">
          利用者が入力した値
        </label>
        <textarea id="xss-input" rows={2} value={input} onChange={(event) => setInput(event.target.value)} />
        <p className="field__hint">下のボタンで、よくある入力例を読み込めます。</p>
      </div>

      <div className="steps-inline">
        {PAYLOADS.map((payload) => (
          <button key={payload.label} type="button" className="btn btn--ghost" onClick={() => setInput(payload.value)}>
            {payload.label}
          </button>
        ))}
      </div>

      <div className="demo-grid">
        <Switch
          label="文脈に応じてエスケープする"
          hint="HTML なら文字参照、URL ならパーセントエンコード、JS なら文字列リテラル化"
          checked={escaped}
          onChange={setEscaped}
        />
      </div>

      <div className="result-box">
        <span className="result-box__label">テンプレート上の位置</span>
        {meta.where}
      </div>

      <div className="result-box">
        <span className="result-box__label">実際に出力される文字列</span>
        <pre className="mono" style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
          {preview.display || '（空）'}
        </pre>
      </div>

      <Verdict tone={preview.dangerous ? 'bad' : escaped ? 'ok' : 'warn'} title={preview.dangerous ? '危険な出力' : escaped ? '安全側の出力' : '解釈の結果'}>
        <p>{preview.interpretation}</p>
      </Verdict>

      <div className="notes">
        <p className="notes__label">この出力先での原則</p>
        <ul>
          <li>{meta.guidance}</li>
          <li>エスケープは「出力する場所」ごとに変える。HTML・属性・JavaScript・URL で必要な処理が異なる。</li>
          <li>innerHTML への代入は、信頼できない値を入れる時点で危険。テキストとして挿入する API を使う。</li>
        </ul>
      </div>
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'xss',
  title: 'クロスサイトスクリプティング（XSS） — 出力の文脈を間違える',
  category: 'appsec',
  summary: '利用者の入力を HTML・属性・JavaScript・URL のどこに埋め込むかで、タグやスクリプトとして解釈されるかを比べ、文脈ごとのエスケープを確認します。',
  tags: ['XSS', 'エスケープ', 'innerHTML', 'CSP', '出力エンコード'],
  overview: [
    'XSS は、利用者が入力した文字列が「データ」ではなく「コード」として解釈される脆弱性です。掲示板のコメント、検索語、URL のクエリ、プロフィールの表示名など、画面に反映される場所すべてが候補になります。',
    '重要なのは、同じ入力でも埋め込む位置によって危険度と必要な対策が変わることです。HTML の本文なら < と > を文字参照にすれば足りますが、属性値では引用符も、JavaScript の文字列ではさらに \ や改行も扱う必要があります。URL ではパーセントエンコードとスキームの検証が要ります。',
    'XSS が成立すると、そのページの権限で任意の JavaScript が動きます。Cookie の窃取、画面の書き換え、キー入力の収集、正規の操作を装ったリクエストの送信などが可能です。HttpOnly は Cookie の読み取りを防ぎますが、XSS 自体は止めません。CSP は被害を減らす多重防御であり、根本対策は出力時のエスケープです。',
  ],
  conditions: [
    '利用者の入力を、エスケープせずに HTML に連結している（innerHTML、テンプレート文字列、サーバー側の文字列連結）。',
    '属性値を引用符で囲まずに出力している、または引用符をエスケープしていない。',
    'URL のクエリやハッシュを、そのまま画面に表示している。',
    'JavaScript の文字列リテラルに、エスケープせず値を埋め込んでいる。',
    'リッチテキストとして HTML を受け付け、許可タグの検証（サニタイズ）をしていない。',
  ],
  impact: [
    'セッション Cookie やトークンを盗まれ、アカウントを乗っ取られる。',
    '利用者の代わりに、送金・削除・設定変更などの操作を実行される。',
    '偽のログイン画面を表示し、資格情報を入力させる（フィッシング）。',
    'キー入力や画面内容を収集され、機密情報が外部へ送信される。',
  ],
  mechanism: {
    caption: '反射型 XSS の流れ。入力がエスケープされないまま HTML に戻り、スクリプトとして実行される。',
    steps: [
      { from: 'attacker', to: 'attacker', label: 'ペイロードを用意', detail: 'スクリプトを含む文字列を作る。URL に仕込む場合はエンコードする。', tone: 'bad' },
      { from: 'attacker', to: 'user', label: 'リンクを踏ませる', detail: '標的サイトの検索 URL などに、ペイロードをクエリとして付ける。', tone: 'bad' },
      { from: 'user', to: 'client', label: '標的サイトを開く', detail: '利用者は正規のサイトだと思ってアクセスする。', tone: 'info' },
      { from: 'client', to: 'server', label: '入力が送信される', detail: '検索語やクエリがサーバーへ渡る。', tone: 'info' },
      { from: 'server', to: 'client', label: 'エスケープせず埋め込む', detail: '「検索結果: ○○」として、入力をそのまま HTML に差し込む。', tone: 'bad' },
      { from: 'client', to: 'client', label: 'スクリプトとして実行', detail: 'ブラウザは入力をタグとして解釈し、イベントハンドラを実行する。', tone: 'bad' },
      { from: 'client', to: 'attacker', label: '情報を送信', detail: 'Cookie や画面の内容が攻撃者のサーバーへ送られる。', tone: 'bad' },
    ],
  },
  demo: {
    title: '文脈とエスケープを切り替える',
    intro: '出力先を HTML・属性・JavaScript・URL から選び、エスケープの有無で解釈がどう変わるかを確認します。',
    Component: XssDemo,
  },
  badCode: {
    title: '入力をそのまま innerHTML に代入する',
    lang: 'javascript',
    code: `// 検索語をそのまま HTML に埋め込む
const params = new URLSearchParams(location.search)
const keyword = params.get('q') ?? ''

document.querySelector('#result').innerHTML = \`「\${keyword}」の検索結果\`

// 属性値にも直接埋め込む
const link = document.createElement('a')
link.href = \`/search?q=\${keyword}\`
link.innerHTML = '検索する'`,
    note: 'HTML の本文と属性値の両方で、入力がコードとして解釈されます。URL もエンコードされず、構造を壊せます。',
  },
  goodCode: {
    title: '文脈ごとにエスケープし、テキストとして挿入する',
    lang: 'javascript',
    code: `const params = new URLSearchParams(location.search)
const keyword = params.get('q') ?? ''

// 1. テキストノードとして挿入する（タグとして解釈されない）
document.querySelector('#result').textContent = \`「\${keyword}」の検索結果\`

// 2. URL は URL API で組み立てる（パラメータが自動でエンコードされる）
const url = new URL('/search', location.origin)
url.searchParams.set('q', keyword)
const link = document.createElement('a')
link.href = url.toString()
link.textContent = '検索する'

// 3. サニタイズが必要なリッチテキストは、許可リスト方式のライブラリを使う
//    （自前の正規表現でタグを除去しない。属性やエンコーディングの抜けが出る）`,
    note: 'フレームワークの自動エスケープも、dangerouslySetInnerHTML・v-html・{@html} を使うと無効になります。CSP と HttpOnly は多重防御として併用します。',
  },
  limits: [
    'この教材は DOM を生成せず、文字列の比較と説明だけを行います。実際のブラウザでの実行結果とは細部が異なります。',
    'エスケープは万能ではありません。HTML を許可するリッチテキストでは、許可リスト方式のサニタイズが必要です。',
    'CSP や HttpOnly は XSS の被害を減らす多重防御であり、XSS の原因を除去するものではありません。',
    'ブラウザの自動エスケープ（React の JSX など）は、文字列を子要素として渡す場合に限られます。属性や URL では別の検証が要ります。',
    'DOM ベース XSS はサーバーを経由しません。クライアント側のコードも入力を検証します。',
  ],
  references: [
    { title: 'Cross-site scripting (XSS)', url: 'https://developer.mozilla.org/ja/docs/Glossary/Cross-site_scripting', source: 'MDN' },
    { title: 'Cross Site Scripting Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'DOM based XSS Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'Content Security Policy Level 3', url: 'https://www.w3.org/TR/CSP3/', source: 'W3C' },
  ],
  related: ['csp-clickjacking', 'csrf'],
  issue: 5,
  minutes: 10,
}

export default lesson
