import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck';
import type { PredictionScenario } from '../../components/PredictionCheck';
import { KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import { evaluateCsp } from '../../lib/csp';
import type { CspPolicy } from '../../lib/csp';
import { useShell } from '../../lib/lang';
import type { Lang } from '../../lib/i18n';
import type { Lesson } from '../../types';

const TEXT = {
  ja: {
    demoTitle: 'CSP とフレーム制御を組み立てる',
    demoIntro:
      'CSP のディレクティブと frame-ancestors を切り替えます。インラインスクリプトが実行できるか、他サイトに埋め込めるかが変わります。',
    footnote: '実際のページにヘッダーを付けるものではありません。判定はブラウザの挙動を単純化したモデルです。',
    hasInlineLabel: 'ページにインラインスクリプトがある',
    hasInlineHint: '<script> の中身や onclick 属性。XSS で挿入される形でもある',
    unsafeInlineLabel: "'unsafe-inline' を許可する",
    unsafeInlineHint: 'インラインスクリプトを実行できる。XSS 対策としては最悪の設定',
    nonceLabel: 'nonce を発行する',
    nonceHint: '正規のインラインスクリプトにだけ nonce を付け、それ以外を止める',
    allowCdnLabel: '外部 CDN を許可する',
    allowCdnHint: 'script-src に https://cdn.example.com を追加',
    usesCdnLabel: '実際に CDN のスクリプトを使う',
    usesCdnHint: '許可が無ければ読み込めない',
    frameAncestorsLabel: 'frame-ancestors（埋め込みの許可）',
    frameUnset: '未設定',
    headerLabel: 'レスポンスヘッダー（Content-Security-Policy）',
    inlineLabel: 'インラインスクリプト',
    inlineRun: '実行される',
    inlineBlocked: 'ブロックされる',
    inlineNone: '（対象なし）',
    cdnLabel: 'CDN のスクリプト',
    cdnLoad: '読み込める',
    cdnBlocked: 'ブロックされる',
    cdnUnused: '（使用していない）',
    framingLabel: '他サイトからの iframe 埋め込み',
    framingBlockedText: '拒否される',
    framingAllowedText: '許される',
    verdictOk: 'スクリプトの実行範囲と埋め込みが、どちらも制限されています。',
    verdictBad: '設定の組み合わせに弱点があります。下の注記を確認してください。',
    targetTitle: 'アカウント設定',
    targetSub: '標的サイト（iframe で読み込まれる側）',
    deleteButton: 'アカウントを削除',
    trapText: '無料クーポンを受け取る',
    trapButton: 'ここをクリック',
    hintBlocked: 'frame-ancestors により埋め込みが拒否され、透明なボタンを重ねられません。',
    hintAllowed: '罠ページの透明なボタンが、標的サイトの「削除」ボタンの上に重なっています。',
    notesLabel: '注記',
  },
  en: {
    demoTitle: 'Build a CSP and framing policy',
    demoIntro:
      'Toggle CSP directives and frame-ancestors. Whether inline scripts run and whether other sites can embed the page changes with them.',
    footnote: 'This demo does not add headers to a real page. The verdict is a simplified model of browser behavior.',
    hasInlineLabel: 'The page has an inline script',
    hasInlineHint: 'Script body or an onclick attribute, which is also the shape an XSS payload takes',
    unsafeInlineLabel: "Allow 'unsafe-inline'",
    unsafeInlineHint: 'Lets inline scripts run. The worst setting as an XSS control',
    nonceLabel: 'Issue a nonce',
    nonceHint: 'Tag only legitimate inline scripts with a nonce and block the rest',
    allowCdnLabel: 'Allow an external CDN',
    allowCdnHint: 'Adds https://cdn.example.com to script-src',
    usesCdnLabel: 'Use the CDN script',
    usesCdnHint: 'It cannot load without permission',
    frameAncestorsLabel: 'frame-ancestors (embed permission)',
    frameUnset: 'Not set',
    headerLabel: 'Response header (Content-Security-Policy)',
    inlineLabel: 'Inline script',
    inlineRun: 'Runs',
    inlineBlocked: 'Blocked',
    inlineNone: '(none on page)',
    cdnLabel: 'CDN script',
    cdnLoad: 'Loads',
    cdnBlocked: 'Blocked',
    cdnUnused: '(not used)',
    framingLabel: 'Iframe embed from another site',
    framingBlockedText: 'Rejected',
    framingAllowedText: 'Allowed',
    verdictOk: 'Both script execution and framing are restricted.',
    verdictBad: 'This combination has a weakness. Check the notes below.',
    targetTitle: 'Account settings',
    targetSub: 'Target site (the page loaded in the iframe)',
    deleteButton: 'Delete account',
    trapText: 'Get a free coupon',
    trapButton: 'Click here',
    hintBlocked: 'frame-ancestors rejects the embed, so an invisible button cannot be layered over the page.',
    hintAllowed: 'The trap page puts an invisible button over the target Delete button.',
    notesLabel: 'Notes',
  },
} as const;

function buildLesson(lang: Lang): Lesson {
  const en = lang === 'en';

  function CspClickjackingDemo() {
    const { lang: active } = useShell();
    const text = TEXT[active];
    const [hasInlineScript, setHasInlineScript] = useState(true);
    const [unsafeInline, setUnsafeInline] = useState(true);
    const [nonce, setNonce] = useState(false);
    const [allowCdn, setAllowCdn] = useState(false);
    const [usesCdn, setUsesCdn] = useState(false);
    const [frameAncestors, setFrameAncestors] = useState<CspPolicy['frameAncestors']>('unset');
    const [resetKey, setResetKey] = useState(0);

    const result = evaluateCsp(
      { hasInlineScript, unsafeInline, nonce, allowCdn, usesCdn, frameAncestors },
      active,
    );

    const reset = () => {
      setHasInlineScript(true);
      setUnsafeInline(true);
      setNonce(false);
      setAllowCdn(false);
      setUsesCdn(false);
      setFrameAncestors('unset');
      setResetKey((key) => key + 1);
    };

    const scenarios: PredictionScenario[] = active === 'en'
      ? [
          {
            id: 'csp-nonce',
            question: 'The page has an inline script. With nonce enabled and unsafe-inline turned off, does the inline script run?',
            options: [
              { id: 'run', label: 'Yes: the nonce matches the inline script tag' },
              { id: 'blocked', label: 'No: CSP blocks it because unsafe-inline is off' },
              { id: 'always', label: 'Yes: CSP never blocks inline scripts' },
              { id: 'cdn', label: 'Only if a CDN is allowed' },
            ],
            correctId: 'run',
            explanation: 'A nonce lets one matching inline script run even without unsafe-inline. The rest of the inline script is blocked.',
            apply: () => {
              setHasInlineScript(true);
              setUnsafeInline(false);
              setNonce(true);
            },
          },
          {
            id: 'csp-frame',
            question: 'frame-ancestors is left unset. What can another site do?',
            options: [
              { id: 'none', label: 'Nothing: CSP blocks framing by default' },
              { id: 'frame', label: 'It can load the page in an iframe (clickjacking risk)' },
              { id: 'script', label: 'It can inject an inline script' },
              { id: 'cdn', label: 'It can only read the CDN content' },
            ],
            correctId: 'frame',
            explanation: 'Framing is not blocked unless frame-ancestors is set. Another site can frame the page and overlay UI to trick clicks.',
            apply: () => {
              setFrameAncestors('unset');
            },
          },
        ]
      : [
          {
            id: 'csp-nonce',
            question: 'インラインスクリプトがあるページで、nonce を有効にし unsafe-inline を外すと、スクリプトは実行されますか？',
            options: [
              { id: 'run', label: '実行される：nonce が一致するため' },
              { id: 'blocked', label: '実行されない：unsafe-inline が無いため CSP が遮断する' },
              { id: 'always', label: '実行される：CSP はインラインを遮断しない' },
              { id: 'cdn', label: 'CDN を許可したときだけ' },
            ],
            correctId: 'run',
            explanation: 'nonce が一致したインラインスクリプトは unsafe-inline が無くても実行できます。それ以外のインラインスクリプトは遮断されます。',
            apply: () => {
              setHasInlineScript(true);
              setUnsafeInline(false);
              setNonce(true);
            },
          },
          {
            id: 'csp-frame',
            question: 'frame-ancestors を設定していません。別のサイトは何ができますか？',
            options: [
              { id: 'none', label: '何もできない：CSP が既定でフレーム化を防ぐ' },
              { id: 'frame', label: 'ページを iframe に読み込める（クリックジャッキングの危険）' },
              { id: 'script', label: 'インラインスクリプトを注入できる' },
              { id: 'cdn', label: 'CDN の内容だけ読める' },
            ],
            correctId: 'frame',
            explanation: 'frame-ancestors を設定しないとフレーム化は防がれません。別サイトがページを iframe に読み込み、UI を重ねてクリックを誘導できます。',
            apply: () => {
              setFrameAncestors('unset');
            },
          },
        ]

    return (
      <DemoFrame title={text.demoTitle} intro={text.demoIntro} footnote={text.footnote}>
        <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
        <ResetDemoButton onClick={reset} />
        <div className="demo-grid">
          <Switch
            label={text.hasInlineLabel}
            hint={text.hasInlineHint}
            checked={hasInlineScript}
            onChange={setHasInlineScript}
          />
          <Switch
            label={text.unsafeInlineLabel}
            hint={text.unsafeInlineHint}
            checked={unsafeInline}
            onChange={setUnsafeInline}
          />
          <Switch
            label={text.nonceLabel}
            hint={text.nonceHint}
            checked={nonce}
            onChange={setNonce}
          />
        </div>

        <div className="demo-grid">
          <Switch label={text.allowCdnLabel} hint={text.allowCdnHint} checked={allowCdn} onChange={setAllowCdn} />
          <Switch label={text.usesCdnLabel} hint={text.usesCdnHint} checked={usesCdn} onChange={setUsesCdn} />
        </div>

        <Segmented<CspPolicy['frameAncestors']>
          label={text.frameAncestorsLabel}
          value={frameAncestors}
          onChange={setFrameAncestors}
          compact
          options={[
            { value: 'unset', label: text.frameUnset },
            { value: 'none', label: "'none'" },
            { value: 'self', label: "'self'" },
          ]}
        />

        <div className="result-box">
          <span className="result-box__label">{text.headerLabel}</span>
          {result.header}
        </div>

        <div className="demo-grid">
          <div className={`result-box ${result.inlineAllowed ? 'result-box--bad' : 'result-box--ok'}`}>
            <span className="result-box__label">{text.inlineLabel}</span>
            {hasInlineScript ? (result.inlineAllowed ? text.inlineRun : text.inlineBlocked) : text.inlineNone}
          </div>
          <div className={`result-box ${result.cdnAllowed ? 'result-box--ok' : 'result-box--bad'}`}>
            <span className="result-box__label">{text.cdnLabel}</span>
            {usesCdn ? (result.cdnAllowed ? text.cdnLoad : text.cdnBlocked) : text.cdnUnused}
          </div>
          <div className={`result-box ${result.framingBlocked ? 'result-box--ok' : 'result-box--bad'}`}>
            <span className="result-box__label">{text.framingLabel}</span>
            {result.framingBlocked ? text.framingBlockedText : text.framingAllowedText}
          </div>
        </div>

        <Verdict tone={result.verdict} title={result.summary}>
          <p>{result.verdict === 'ok' ? text.verdictOk : text.verdictBad}</p>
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
              <strong>{text.targetTitle}</strong>
              <br />
              <span className="muted" style={{ fontSize: '0.78rem' }}>
                {text.targetSub}
              </span>
              <div style={{ marginTop: 12 }}>
                <button type="button" className="btn" disabled>
                  {text.deleteButton}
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
                  <p style={{ margin: '0 0 10px', fontSize: '0.82rem' }}>{text.trapText}</p>
                  <span style={{ border: '1px solid #f6f3ea', padding: '4px 12px', fontSize: '0.8rem' }}>
                    {text.trapButton}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
        <p className="field__hint" style={{ textAlign: 'center' }}>
          {result.framingBlocked ? text.hintBlocked : text.hintAllowed}
        </p>

        <KeyValue rows={result.notes.map((note) => ({ key: text.notesLabel, value: note }))} />
      </DemoFrame>
    );
  }

  const lesson: Lesson = {
    slug: 'csp-clickjacking',
    title: en
      ? 'CSP and clickjacking: restrict execution and framing'
      : 'CSP とクリックジャッキング — 実行と埋め込みを制限する',
    category: 'browser',
    summary: en
      ? 'Toggle CSP allowlists and nonces plus frame-ancestors embed limits to see how XSS impact falls and clickjacking is stopped.'
      : 'CSP の許可リスト・nonce と、frame-ancestors による埋め込み制限を切り替え、XSS の被害軽減とクリックジャッキング対策を確認します。',
    tags: en
      ? ['CSP', 'nonce', 'clickjacking', 'frame-ancestors', 'X-Frame-Options']
      : ['CSP', 'nonce', 'クリックジャッキング', 'frame-ancestors', 'X-Frame-Options'],
    overview: en
      ? [
          'Content Security Policy (CSP) declares through a response header which resources a page may load. By default only allowed resources run or load. Even when XSS injects a script, the browser blocks it if it is not on the allowlist.',
          'CSP does not fix XSS at the root. With unsafe-inline, an injected script runs too. The basic pattern is a nonce (a one-time value issued per request) or a hash, so only legitimate scripts are allowed.',
          'Clickjacking embeds a target site in an iframe, layers an invisible button over it, and tricks the user into an unintended action. frame-ancestors (CSP) or X-Frame-Options restricts which origins may embed the page. JavaScript frame busting is easy to bypass and is not recommended.',
        ]
      : [
          'Content Security Policy（CSP）は、ページが読み込んでよいリソースをレスポンスヘッダーで宣言する仕組みです。既定では許可したものだけが実行・読み込みされます。XSS でスクリプトが挿入されても、それが許可リストに無ければブラウザが止めます。',
          'CSP は「XSS を根本から防ぐ」ものではありません。インラインスクリプトを許可する unsafe-inline を付けると、挿入されたスクリプトも実行されます。nonce（リクエストごとに発行する使い捨ての値）やハッシュを使い、正規のスクリプトだけを許可するのが基本です。',
          'クリックジャッキングは、標的サイトを iframe で埋め込み、透明なボタンを重ねて、利用者に意図しない操作をさせる攻撃です。frame-ancestors（CSP）または X-Frame-Options で、埋め込みを許可するオリジンを制限します。JavaScript による frame busting は回避されやすく、推奨されません。',
        ],
    conditions: en
      ? [
          "script-src 'unsafe-inline' is left in the CSP.",
          'CSP is present but default-src is loose and allows scripts from any host.',
          'Neither frame-ancestors nor X-Frame-Options is set.',
          "frame-ancestors * or a misused X-Frame-Options ALLOW-FROM fails to restrict framing.",
          'CSP stays in Report-Only mode in production and blocks nothing.',
        ]
      : [
          "CSP に script-src 'unsafe-inline' を付けたままにしている。",
          'CSP を導入したが default-src を緩く設定し、任意のホストからのスクリプトを許可している。',
          'frame-ancestors も X-Frame-Options も設定していない。',
          "frame-ancestors * や X-Frame-Options: ALLOW-FROM の誤用で、埋め込みを制限できていない。",
          'CSP を Report-Only モードのまま本番運用し、実際には何も止めていない。',
        ],
    impact: en
      ? [
          'When XSS succeeds, script execution cannot be stopped, leading to session theft and actions as the user.',
          'Another site embeds the page and tricks a signed-in user into clicking delete, transfer or settings changes.',
          'A misconfigured CSP breaks legitimate features, and operators respond by adding unsafe-inline, which weakens the policy.',
          'If a third-party script is compromised, it runs on the page with that script permissions.',
        ]
      : [
          'XSS が成立したとき、スクリプトの実行を止められず、セッション窃取や操作の実行につながる。',
          '他サイトに埋め込まれ、ログイン済みの利用者に削除・送金・設定変更をクリックさせる。',
          'CSP の設定不備により、正規の機能まで止まり、運用側が unsafe-inline を追加して弱くなる。',
          'サードパーティのスクリプトが侵害された場合、その権限でページ上で動かれる。',
        ],
    mechanism: {
      caption: en
        ? 'The clickjacking flow. The target site is layered invisibly and the user click is taken over.'
        : 'クリックジャッキングの流れ。標的サイトを透明に重ね、利用者のクリックを奪う。',
      steps: en
        ? [
            { from: 'attacker', to: 'user', label: 'Prepare a trap page', detail: 'Make the page look appealing, for example a coupon offer.', tone: 'bad' },
            { from: 'user', to: 'attacker', label: 'Open the trap page', detail: 'The user visits it thinking it is a legitimate site.', tone: 'bad' },
            { from: 'attacker', to: 'client', label: 'Load the target in an iframe', detail: 'Embed the target site and make it transparent with CSS.', tone: 'bad' },
            { from: 'client', to: 'server', label: 'Request the target', detail: 'If the user is signed in, the target page loads with the session cookie.', tone: 'info' },
            { from: 'attacker', to: 'user', label: 'Layer an invisible button', detail: 'Show a coupon button over the real Delete button.', tone: 'bad' },
            { from: 'user', to: 'server', label: 'Click without noticing', detail: 'The click is sent as an action on the target site.', tone: 'bad' },
            { from: 'server', to: 'server', label: 'The action runs', detail: 'Without frame-ancestors the server cannot tell it from a legitimate action.', tone: 'bad' },
          ]
        : [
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
      title: en ? 'Build a CSP and embed restriction' : 'CSP と埋め込み制限を組み立てる',
      intro: en
        ? 'Toggle inline script permission, nonce, CDN and frame-ancestors to see what is blocked and what passes.'
        : 'インラインスクリプトの許可、nonce、CDN、frame-ancestors を切り替えて、何が止まり何が通るかを確認します。',
      Component: CspClickjackingDemo,
    },
    badCode: {
      title: en ? 'No CSP, unsafe-inline, no framing limit' : 'CSP 無し、unsafe-inline、埋め込み制限なし',
      lang: 'javascript',
      code: en
        ? `// No security headers at all
app.use(express.static('public'))

// Or the weakest CSP, added as a supposed XSS control
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src *; script-src * 'unsafe-inline' 'unsafe-eval'",
  )
  next()
})`
        : `// セキュリティヘッダーを何も付けていない状態
app.use(express.static('public'))

// あるいは、XSS 対策のつもりで最も弱い CSP を付ける
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src *; script-src * 'unsafe-inline' 'unsafe-eval'",
  )
  next()
})`,
      note: en
        ? 'Scripts from any host and inline scripts are allowed, so XSS cannot be stopped. Without frame-ancestors the page can also be embedded in an iframe.'
        : '任意のホストのスクリプトとインラインスクリプトを許可しており、XSS を止められません。frame-ancestors も無いため、iframe で埋め込まれます。',
    },
    goodCode: {
      title: en ? 'CSP with a nonce and frame-ancestors' : 'nonce 付き CSP と frame-ancestors',
      lang: 'javascript',
      code: en
        ? `import crypto from 'node:crypto'

app.use((req, res, next) => {
  // 1. Issue a fresh nonce per request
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
      // 2. Reject embeds from other sites
      "frame-ancestors 'none'",
      'upgrade-insecure-requests',
    ].join('; '),
  )
  next()
})

// 3. In the template, tag only legitimate scripts with the nonce
// <script nonce="<%= cspNonce %>" src="/app.js"></script>`
        : `import crypto from 'node:crypto'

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
      note: en
        ? 'Adding X-Frame-Options: DENY also tells older browsers to reject framing. Start with Report-Only to observe violations, then tighten step by step.'
        : 'X-Frame-Options: DENY を併用すると、古いブラウザにも埋め込み拒否を伝えられます。まずは Report-Only で違反を観測し、段階的に強めます。',
    },
    limits: en
      ? [
          'CSP reduces the impact of XSS. It does not remove the cause, escaping missed at output.',
          'Generate the nonce per response and pass it to the template safely. Reuse lowers the effect.',
          'frame-ancestors controls iframe embeds, but it does not stop actions from another page on the same origin or in another tab.',
          'Browser support differs by directive. Confirm real behavior in the target browsers.',
        ]
      : [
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
  };

  return lesson;
}

export const lessonEn = buildLesson('en');

export default buildLesson('ja');
