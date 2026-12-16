import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck';
import type { PredictionScenario } from '../../components/PredictionCheck';
import { Segmented, Switch, Verdict } from '../../components/controls';
import { previewRender, sinkContexts } from '../../lib/xss';
import type { SinkContext } from '../../lib/xss';
import { useShell } from '../../lib/lang';
import type { Lang } from '../../lib/i18n';
import type { Lesson } from '../../types';

const PAYLOADS: Record<Lang, { label: string; value: string }[]> = {
  ja: [
    { label: '画像の読み込み失敗を装う', value: '<img src=x onerror="fetch(\'/steal?c=\'+document.cookie)">' },
    { label: '属性を閉じてタグを足す', value: '"><script>alert(document.domain)</script>' },
    { label: 'JavaScript 文字列を抜ける', value: "'; alert(document.cookie); //" },
    { label: 'URL を差し替える', value: 'javascript:alert(document.cookie)' },
  ],
  en: [
    {
      label: 'Fake a broken image',
      value: '<img src=x onerror="fetch(\'/steal?c=\'+document.cookie)">',
    },
    { label: 'Close the attribute and add a tag', value: '"><script>alert(document.domain)</script>' },
    { label: 'Break out of the string', value: "'; alert(document.cookie); //" },
    { label: 'Swap the URL', value: 'javascript:alert(document.cookie)' },
  ],
};

const TEXT = {
  ja: {
    demoTitle: '出力先を変えて、解釈のされ方を比べる',
    demoIntro:
      '同じ入力でも、埋め込む位置とエスケープの有無で意味が変わります。ここでは文字として表示するだけで、スクリプトは実行しません。',
    footnote: '入力されたコードは実行しません。表示はテキストとしてのみ行います。',
    contextLabel: '出力先（コンテキスト）',
    inputLabel: '利用者が入力した値',
    inputHint: '下のボタンで、よくある入力例を読み込めます。',
    escapeLabel: '文脈に応じてエスケープする',
    escapeHint: 'HTML なら文字参照、URL ならパーセントエンコード、JS なら文字列リテラル化',
    positionLabel: 'テンプレート上の位置',
    outputLabel: '実際に出力される文字列',
    empty: '（空）',
    verdictDanger: '危険な出力',
    verdictSafe: '安全側の出力',
    verdictPlain: '解釈の結果',
    principleLabel: 'この出力先での原則',
    principles: [
      'エスケープは「出力する場所」ごとに変える。HTML・属性・JavaScript・URL で必要な処理が異なる。',
      'innerHTML への代入は、信頼できない値を入れる時点で危険。テキストとして挿入する API を使う。',
    ],
  },
  en: {
    demoTitle: 'Change the sink and watch the interpretation change',
    demoIntro:
      'The same input means different things depending on where it is embedded and whether it is escaped. This demo only shows text; it never runs a script.',
    footnote: 'Nothing you type is executed. The output is displayed as text only.',
    contextLabel: 'Sink (context)',
    inputLabel: 'User input',
    inputHint: 'Use the buttons below to load a common payload.',
    escapeLabel: 'Escape for the context',
    escapeHint: 'Character references in HTML, percent-encoding in URLs, a string literal in JavaScript',
    positionLabel: 'Position in the template',
    outputLabel: 'String written to the page',
    empty: '(empty)',
    verdictDanger: 'Dangerous output',
    verdictSafe: 'Escaped output',
    verdictPlain: 'Interpretation',
    principleLabel: 'Rule for this sink',
    principles: [
      'Escape differently for every sink. HTML text, attributes, JavaScript and URLs each need different handling.',
      'Assigning untrusted values to innerHTML is unsafe at the moment of assignment. Insert them as text instead.',
    ],
  },
} as const;

function buildLesson(lang: Lang): Lesson {
  const t = TEXT[lang];
  const je = lang === 'en';

  function XssDemo() {
    const { lang: active } = useShell();
    const text = TEXT[active];
    const [context, setContext] = useState<SinkContext>('html-text');
    const [input, setInput] = useState(PAYLOADS[active][0].value);
    const [escaped, setEscaped] = useState(false);
    const [resetKey, setResetKey] = useState(0);

    const contexts = sinkContexts(active);
    const meta = contexts.find((item) => item.id === context) ?? contexts[0];
    const preview = previewRender(context, input, escaped, active);

    const verdict =
      preview.dangerous ? text.verdictDanger : escaped ? text.verdictSafe : text.verdictPlain;

    const reset = () => {
      setContext('html-text');
      setInput(PAYLOADS[active][0].value);
      setEscaped(false);
      setResetKey((key) => key + 1);
    };

    const scenarios: PredictionScenario[] = active === 'en'
      ? [
          {
            id: 'xss-html',
            question: 'The input is <img src=x onerror=...> and it is written into HTML text without escaping. What happens?',
            options: [
              { id: 'danger', label: 'It is parsed as a tag and the handler can run' },
              { id: 'safe', label: 'It is shown as plain text' },
              { id: 'plain', label: 'It is parsed, but no handler is attached' },
              { id: 'error', label: 'The page fails to render' },
            ],
            correctId: 'danger',
            explanation: 'In an HTML text position the input is parsed as markup, so the img tag and its onerror handler are created. Escaping turns it into text.',
            apply: () => {
              setContext('html-text');
              setInput(PAYLOADS[active][0].value);
              setEscaped(false);
            },
          },
          {
            id: 'xss-js-escaped',
            question: 'The input is \'; alert(document.cookie); // and it is embedded in a JavaScript string with escaping on. What happens?',
            options: [
              { id: 'danger', label: 'It breaks out of the string and runs' },
              { id: 'safe', label: 'It stays inside the string literal' },
              { id: 'plain', label: 'It is parsed as HTML' },
              { id: 'error', label: 'The script fails to parse' },
            ],
            correctId: 'safe',
            explanation: 'Escaping for a JavaScript string turns quotes and backslashes into safe escapes, so the value stays inside the string literal.',
            apply: () => {
              setContext('js-string');
              setInput(PAYLOADS[active][2].value);
              setEscaped(true);
            },
          },
        ]
      : [
          {
            id: 'xss-html',
            question: '入力が <img src=x onerror=...> で、エスケープせずに HTML の本文へ出力します。何が起きますか？',
            options: [
              { id: 'danger', label: 'タグとして解釈され、ハンドラが実行され得る' },
              { id: 'safe', label: '文字としてそのまま表示される' },
              { id: 'plain', label: '解釈されるがハンドラは付かない' },
              { id: 'error', label: 'ページの描画が失敗する' },
            ],
            correctId: 'danger',
            explanation: 'HTML の本文では入力がマークアップとして解釈され、img タグと onerror ハンドラが生成されます。エスケープすると文字列になります。',
            apply: () => {
              setContext('html-text');
              setInput(PAYLOADS[active][0].value);
              setEscaped(false);
            },
          },
          {
            id: 'xss-js-escaped',
            question: '入力が \'; alert(document.cookie); // で、JavaScript の文字列にエスケープして埋め込みます。何が起きますか？',
            options: [
              { id: 'danger', label: '文字列の外へ出て実行される' },
              { id: 'safe', label: '文字列リテラルの中に収まる' },
              { id: 'plain', label: 'HTML として解釈される' },
              { id: 'error', label: 'スクリプトの構文エラーになる' },
            ],
            correctId: 'safe',
            explanation: 'JavaScript 文字列用のエスケープは引用符やバックスラッシュを安全なエスケープに変えるため、値は文字列リテラルの中に収まります。',
            apply: () => {
              setContext('js-string');
              setInput(PAYLOADS[active][2].value);
              setEscaped(true);
            },
          },
        ]

    return (
      <DemoFrame title={text.demoTitle} intro={text.demoIntro} footnote={text.footnote}>
        <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
        <ResetDemoButton onClick={reset} />
        <Segmented<SinkContext>
          label={text.contextLabel}
          value={context}
          onChange={setContext}
          options={contexts.map((item) => ({ value: item.id, label: item.label, detail: item.where }))}
        />

        <div className="field">
          <label className="field__label" htmlFor="xss-input">
            {text.inputLabel}
          </label>
          <textarea id="xss-input" rows={2} value={input} onChange={(event) => setInput(event.target.value)} />
          <p className="field__hint">{text.inputHint}</p>
        </div>

        <div className="steps-inline">
          {PAYLOADS[active].map((payload) => (
            <button
              key={payload.label}
              type="button"
              className="btn btn--ghost"
              onClick={() => setInput(payload.value)}
            >
              {payload.label}
            </button>
          ))}
        </div>

        <div className="demo-grid">
          <Switch
            label={text.escapeLabel}
            hint={text.escapeHint}
            checked={escaped}
            onChange={setEscaped}
          />
        </div>

        <div className="result-box">
          <span className="result-box__label">{text.positionLabel}</span>
          {meta.where}
        </div>

        <div className="result-box">
          <span className="result-box__label">{text.outputLabel}</span>
          <pre className="mono" style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
            {preview.display || text.empty}
          </pre>
        </div>

        <Verdict tone={preview.dangerous ? 'bad' : escaped ? 'ok' : 'warn'} title={verdict}>
          <p>{preview.interpretation}</p>
        </Verdict>

        <div className="notes">
          <p className="notes__label">{text.principleLabel}</p>
          <ul>
            <li>{meta.guidance}</li>
            {text.principles.map((principle) => (
              <li key={principle}>{principle}</li>
            ))}
          </ul>
        </div>
      </DemoFrame>
    );
  }

  const lesson: Lesson = {
    slug: 'xss',
    category: 'appsec',
    tags: je
      ? ['XSS', 'escaping', 'innerHTML', 'CSP', 'output encoding']
      : ['XSS', 'エスケープ', 'innerHTML', 'CSP', '出力エンコード'],
    title: je
      ? 'Cross-site scripting (XSS) — getting the output context wrong'
      : 'クロスサイトスクリプティング（XSS） — 出力の文脈を間違える',
    summary: je
      ? 'Compare how the same input is interpreted when it is placed in HTML text, attributes, JavaScript or URLs, and see the escaping each context requires.'
      : '利用者の入力を HTML・属性・JavaScript・URL のどこに埋め込むかで、タグやスクリプトとして解釈されるかを比べ、文脈ごとのエスケープを確認します。',
    overview: je
      ? [
          'XSS is a vulnerability where user input is interpreted as code rather than data. Every place that echoes user input is a candidate: forum comments, search terms, URL query strings, and display names on a profile.',
          'What matters is that the same input carries a different risk and needs a different fix depending on where it is embedded. In HTML text, converting < and > to character references is enough. In attribute values, quotes must be escaped as well. In a JavaScript string literal, backslashes and line breaks matter too. URLs need percent-encoding plus scheme validation.',
          'When XSS works, arbitrary JavaScript runs with the permissions of the page: stealing cookies, rewriting the screen, logging keystrokes, or sending requests that look like the user made them. HttpOnly blocks cookie reads but does not stop XSS itself. CSP is defense in depth; the root fix is escaping at output.',
        ]
      : [
          'XSS は、利用者が入力した文字列が「データ」ではなく「コード」として解釈される脆弱性です。掲示板のコメント、検索語、URL のクエリ、プロフィールの表示名など、画面に反映される場所すべてが候補になります。',
          '重要なのは、同じ入力でも埋め込む位置によって危険度と必要な対策が変わることです。HTML の本文なら < と > を文字参照にすれば足りますが、属性値では引用符も、JavaScript の文字列ではさらに \\ や改行も扱う必要があります。URL ではパーセントエンコードとスキームの検証が要ります。',
          'XSS が成立すると、そのページの権限で任意の JavaScript が動きます。Cookie の窃取、画面の書き換え、キー入力の収集、正規の操作を装ったリクエストの送信などが可能です。HttpOnly は Cookie の読み取りを防ぎますが、XSS 自体は止めません。CSP は被害を減らす多重防御であり、根本対策は出力時のエスケープです。',
        ],
    conditions: je
      ? [
          'User input is concatenated into HTML without escaping (innerHTML, template strings, server-side string building).',
          'Attribute values are written without quotes, or quotes are not escaped.',
          'Query strings or URL fragments are rendered back into the page as-is.',
          'Values are interpolated into JavaScript string literals without escaping.',
          'Rich text accepts HTML without validating the allowed tags (no sanitizing).',
        ]
      : [
          '利用者の入力を、エスケープせずに HTML に連結している（innerHTML、テンプレート文字列、サーバー側の文字列連結）。',
          '属性値を引用符で囲まずに出力している、または引用符をエスケープしていない。',
          'URL のクエリやハッシュを、そのまま画面に表示している。',
          'JavaScript の文字列リテラルに、エスケープせず値を埋め込んでいる。',
          'リッチテキストとして HTML を受け付け、許可タグの検証（サニタイズ）をしていない。',
        ],
    impact: je
      ? [
          'Session cookies or tokens are stolen and the account is taken over.',
          'Actions such as transfers, deletions or setting changes are performed as the user.',
          'A fake login form collects credentials (phishing).',
          'Keystrokes and screen contents are collected and sent outside.',
        ]
      : [
          'セッション Cookie やトークンを盗まれ、アカウントを乗っ取られる。',
          '利用者の代わりに、送金・削除・設定変更などの操作を実行される。',
          '偽のログイン画面を表示し、資格情報を入力させる（フィッシング）。',
          'キー入力や画面内容を収集され、機密情報が外部へ送信される。',
        ],
    mechanism: {
      caption: je
        ? 'Reflected XSS end to end: input returns into the HTML unescaped and is executed as a script.'
        : '反射型 XSS の流れ。入力がエスケープされないまま HTML に戻り、スクリプトとして実行される。',
      steps: je
        ? [
            {
              from: 'attacker',
              to: 'attacker',
              label: 'Prepare a payload',
              detail: 'Build a string that contains a script. Encode it when it goes into a URL.',
              tone: 'bad',
            },
            {
              from: 'attacker',
              to: 'user',
              label: 'Send a link',
              detail: 'Attach the payload as a query parameter on a search URL of the target site.',
              tone: 'bad',
            },
            {
              from: 'user',
              to: 'client',
              label: 'Open the target',
              detail: 'The user visits what looks like the legitimate site.',
              tone: 'info',
            },
            {
              from: 'client',
              to: 'server',
              label: 'Input is submitted',
              detail: 'The search term or query reaches the server.',
              tone: 'info',
            },
            {
              from: 'server',
              to: 'client',
              label: 'Echoed without escaping',
              detail: 'The server renders “Results for: …” and inserts the input straight into HTML.',
              tone: 'bad',
            },
            {
              from: 'client',
              to: 'client',
              label: 'Runs as a script',
              detail: 'The browser parses the input as markup and fires the event handler.',
              tone: 'bad',
            },
            {
              from: 'client',
              to: 'attacker',
              label: 'Data is sent out',
              detail: 'Cookies and page contents leave for the attacker’s server.',
              tone: 'bad',
            },
          ]
        : [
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
      title: t.demoTitle,
      intro: t.demoIntro,
      Component: XssDemo,
    },
    badCode: {
      title: je ? 'Assigning input directly to innerHTML' : '入力をそのまま innerHTML に代入する',
      lang: 'javascript',
      code: je
        ? `// Put the search term into HTML as-is
const params = new URLSearchParams(location.search)
const keyword = params.get('q') ?? ''

document.querySelector('#result').innerHTML = \`Results for "\${keyword}"\`

// Also used directly inside an attribute
const link = document.createElement('a')
link.href = \`/search?q=\${keyword}\`
link.innerHTML = 'Search'`
        : `// 検索語をそのまま HTML に埋め込む
const params = new URLSearchParams(location.search)
const keyword = params.get('q') ?? ''

document.querySelector('#result').innerHTML = \`「\${keyword}」の検索結果\`

// 属性値にも直接埋め込む
const link = document.createElement('a')
link.href = \`/search?q=\${keyword}\`
link.innerHTML = '検索する'`,
      note: je
        ? 'The input is interpreted as code in both the HTML text and the attribute. The URL is not encoded either, so the URL structure can be broken.'
        : 'HTML の本文と属性値の両方で、入力がコードとして解釈されます。URL もエンコードされず、構造を壊せます。',
    },
    goodCode: {
      title: je
        ? 'Escape for the context and insert as text'
        : '文脈ごとにエスケープし、テキストとして挿入する',
      lang: 'javascript',
      code: je
        ? `const params = new URLSearchParams(location.search)
const keyword = params.get('q') ?? ''

// 1. Insert as a text node (never parsed as markup)
document.querySelector('#result').textContent = \`Results for "\${keyword}"\`

// 2. Build the URL with the URL API (parameters are encoded automatically)
const url = new URL('/search', location.origin)
url.searchParams.set('q', keyword)
const link = document.createElement('a')
link.href = url.toString()
link.textContent = 'Search'

// 3. When rich text needs sanitizing, use an allowlist-based library.
//    (Do not strip tags with your own regular expressions: attributes and
//    encodings will slip through.)`
        : `const params = new URLSearchParams(location.search)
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
      note: je
        ? 'Framework auto-escaping also stops working with dangerouslySetInnerHTML, v-html or {@html}. Use CSP and HttpOnly as additional layers.'
        : 'フレームワークの自動エスケープも、dangerouslySetInnerHTML・v-html・{@html} を使うと無効になります。CSP と HttpOnly は多重防御として併用します。',
    },
    limits: je
      ? [
          'This lesson does not build a DOM; it compares strings and explains the result. Real browser rendering can differ in detail.',
          'Escaping is not a complete answer. Rich text that allows HTML needs allowlist-based sanitizing.',
          'CSP and HttpOnly reduce the damage of XSS but do not remove the cause.',
          'Automatic escaping in frameworks (such as JSX) only covers values passed as children. Attributes and URLs need separate validation.',
          'DOM-based XSS never reaches the server. Validate input in client-side code too.',
        ]
      : [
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
  };

  return lesson;
}

export const lessonEn = buildLesson('en');

export default buildLesson('ja');
