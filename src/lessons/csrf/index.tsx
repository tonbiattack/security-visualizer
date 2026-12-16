import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { NoteList, Segmented, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { evaluateCsrf } from '../../lib/csrf'
import type { CsrfDefense } from '../../lib/csrf'
import type { Lang } from '../../lib/i18n'
import type { Lesson } from '../../types'

const DEFENSE_VALUES: CsrfDefense[] = ['none', 'token', 'samesite', 'both']

const TEXT = {
  ja: {
    defenses: [
      { label: '対策なし', detail: 'Cookie のセッションだけで認証する' },
      { label: 'CSRF トークン', detail: 'フォームに秘密の値を埋め、送信時に照合する' },
      { label: 'SameSite 属性', detail: 'クロスサイトのリクエストに Cookie を付けない' },
      { label: '両方を併用', detail: 'トークンと属性の両方で確認する' },
    ],
    demoTitle: '攻撃者のページから送金リクエストを送る',
    demoIntro:
      '被害者が銀行サイトにログイン済みの状態で、攻撃者のページを開いたとします。対策の組み合わせを変えて、リクエストが通るかを比べます。',
    defenseLabel: 'サーバー側の対策',
    switchCross: '攻撃者のページから送信する（クロスサイト）',
    switchCrossHint: 'オフにすると、正規のページから送信した場合を表します',
    switchToken: '攻撃者がトークンの値を知っている',
    switchTokenHint: 'XSS でページ内容を読まれた場合など。ここだけでは防げません',
    requestLabel: '送信されるリクエスト',
    cookieLabel: 'セッション Cookie',
    cookieSent: '自動で付与される',
    cookieDropped: '付与されない',
    notesLabel: 'この条件での補足',
    noNotes: '特筆すべき補足はありません。',
    premiseLabel: 'CSRF が成立する前提',
    premise: [
      'ブラウザが、対象サイトの Cookie をリクエストに自動で付ける。',
      'サーバーが、リクエストの出所を Cookie の有無だけで判断している。',
      '状態を変更する操作が、推測可能なパラメータだけで実行できる。',
    ],
    title: 'クロスサイトリクエストフォージェリ（CSRF） — 正規の Cookie が攻撃者の味方になる',
    summary:
      '被害者のログイン状態を利用して、攻撃者のページから意図しない操作を送り込む流れを再現し、トークンと SameSite 属性でどこを断ち切れるかを比べます。',
    tags: ['CSRF', 'SameSite', 'CSRFトークン', 'Origin検証', 'セッション'],
    overview: [
      'CSRF は、利用者を騙して「本人が意図しないリクエスト」を正規サイトへ送らせる攻撃です。サーバーから見ると、セッション Cookie が付いた正規のリクエストに見えるため、本人の操作と区別できません。',
      '成立には、ブラウザが Cookie を自動送信する性質と、サーバーが出所を Cookie だけで判断していることが重なります。画像タグ、自動送信フォーム、fetch など、方法は問いません。GET で状態を変更する設計だと、リンクを開かせるだけで成立します。',
      '対策の中心は、リクエストが「正規のページから送られた」ことをサーバーが確認できるようにすることです。CSRF トークン、Origin / Referer の検証、SameSite 属性を組み合わせます。ただし、XSS があるとトークンも読み取られるため、XSS 対策が前提になります。',
    ],
    conditions: [
      'セッション Cookie だけで利用者を認証しており、リクエストの出所を検証していない。',
      '状態を変更する操作（送金、削除、設定変更）を GET や単純な POST で受け付けている。',
      'CSRF トークンが無い、またはトークンを検証せずに受け取るだけになっている。',
      'Cookie に SameSite 属性が無い、または SameSite=None で Secure のみに頼っている。',
      'CORS を設定しているが、認証情報付きのクロスサイト送信を許可している。',
    ],
    impact: [
      '被害者の権限で、送金・購入・削除・パスワード変更などの操作を実行される。',
      '管理者を標的にすると、利用者アカウントの追加や設定の改変まで行われる。',
      '操作の記録が被害者本人のものとして残り、検知や否認が難しくなる。',
    ],
    mechanismCaption: '攻撃者のページを開いただけで、被害者の Cookie が付いたリクエストが送信される。',
    steps: [
      { from: 'attacker', to: 'attacker', label: '罠ページを用意', detail: '自動送信フォームや画像タグを置いた HTML を用意する。', tone: 'bad' },
      { from: 'user', to: 'attacker', label: '罠ページを開く', detail: '被害者は掲示板のリンクや広告から遷移する。', tone: 'bad' },
      { from: 'attacker', to: 'client', label: '自動でリクエスト', detail: 'フォームの submit や img の読み込みで、標的サイトへ送信させる。' },
      { from: 'client', to: 'server', label: 'Cookie 付きで到達', detail: 'ブラウザが標的サイトのセッション Cookie を自動で付ける。' },
      { from: 'server', to: 'server', label: '正規利用者と誤認', detail: '出所を検証していないため、本人の操作として処理する。', tone: 'bad' },
      { from: 'server', to: 'attacker', label: '操作が完了', detail: '送金や削除が実行され、攻撃者は結果だけを受け取る。', tone: 'bad' },
    ],
    demo: {
      title: '対策の組み合わせを変える',
      intro: '「対策なし」「CSRF トークン」「SameSite 属性」「両方」を切り替え、クロスサイトからの送信が通るかを確認します。',
    },
    badTitle: 'Cookie だけで認証し、出所を確認しない',
    badNote: '攻撃者のページから送られたリクエストにも、ブラウザが Cookie を付けます。サーバーは本人の操作と区別できません。',
    goodTitle: 'トークン・Origin・SameSite で出所を確認する',
    goodNote: 'トークンは推測できない値にし、セッションごとに発行します。状態を変更する操作は GET で受け付けません。',
    limits: [
      'この教材は固定のダミーデータと判定モデルで説明しており、実際のサーバーやブラウザの Cookie 送信を再現するものではありません。',
      'SameSite=None はクロスサイトでも Cookie が付くため、サードパーティ Cookie が必要な場面ではトークンが必須です。',
      'XSS が成立すると、正規のページからトークンを読み取られます。CSRF 対策だけでは守れません。',
      'Origin / Referer はブラウザやプライバシー設定で欠落することがあります。Referer のみに依存しないでください。',
      'サブドメイン間の Cookie 共有や、同一サイト内の別アプリからのリクエストは SameSite では区別できません。',
    ],
  },
  en: {
    defenses: [
      { label: 'No defense', detail: 'Authenticate with the session cookie alone' },
      { label: 'CSRF token', detail: 'Embed a secret value in the form and check it on submit' },
      { label: 'SameSite attribute', detail: 'Do not attach cookies to cross-site requests' },
      { label: 'Both', detail: 'Check the token and the attribute together' },
    ],
    demoTitle: 'Send a transfer request from the attacker page',
    demoIntro:
      'The victim is signed in to a bank, then opens the attacker page. Change the combination of defenses and compare whether the request goes through.',
    defenseLabel: 'Server-side defense',
    switchCross: 'Send from the attacker page (cross-site)',
    switchCrossHint: 'Turn this off to represent a submission from the genuine page',
    switchToken: 'The attacker knows the token value',
    switchTokenHint: 'For example after reading the page through XSS. A token alone does not help here',
    requestLabel: 'Request that is sent',
    cookieLabel: 'Session cookie',
    cookieSent: 'Attached automatically',
    cookieDropped: 'Not attached',
    notesLabel: 'Notes for this combination',
    noNotes: 'No further notes.',
    premiseLabel: 'What must hold for CSRF to work',
    premise: [
      'The browser attaches the target site cookie to the request automatically.',
      'The server decides the origin of the request only from the presence of that cookie.',
      'A state-changing operation can be triggered with guessable parameters alone.',
    ],
    title: 'Cross-site request forgery (CSRF) — when the victim cookie helps the attacker',
    summary:
      'Reproduce a cross-site request that rides on the victim session, then compare tokens and SameSite to see where the chain breaks.',
    tags: ['CSRF', 'SameSite', 'CSRF token', 'Origin check', 'session'],
    overview: [
      'CSRF tricks a user into sending a request the user never intended. To the server it looks like an ordinary request carrying the session cookie, so it cannot tell it apart from the user’s own action.',
      'Two properties combine: the browser sends cookies automatically, and the server decides the origin only from the cookie. Any delivery method works, such as an image tag, an auto-submitting form or fetch. If GET changes state, opening a link is enough.',
      'The main fix is to let the server check that the request came from the genuine page. Use a CSRF token, Origin / Referer checks and the SameSite attribute together. XSS defeats tokens, because the attacker can read them, so preventing XSS comes first.',
    ],
    conditions: [
      'Users are authenticated by the session cookie alone and the request origin is not checked.',
      'State-changing operations (transfer, delete, settings) accept GET or simple POST.',
      'There is no CSRF token, or the token is read but never checked.',
      'Cookies have no SameSite attribute, or rely on SameSite=None with Secure alone.',
      'CORS is configured to allow credentialed cross-site requests.',
    ],
    impact: [
      'Transfers, purchases, deletions and password changes run with the victim’s privileges.',
      'Against an administrator, the attacker can add accounts or change settings.',
      'The audit trail attributes the action to the victim, making detection and repudiation hard.',
    ],
    mechanismCaption: 'Opening the attacker page is enough to send a request carrying the victim cookie.',
    steps: [
      { from: 'attacker', to: 'attacker', label: 'Prepare the trap page', detail: 'Host HTML with an auto-submitting form or an image tag.', tone: 'bad' },
      { from: 'user', to: 'attacker', label: 'Open the trap page', detail: 'The victim follows a forum link or an ad.', tone: 'bad' },
      { from: 'attacker', to: 'client', label: 'Send automatically', detail: 'A form submit or image load sends the request to the target site.' },
      { from: 'client', to: 'server', label: 'Arrives with cookie', detail: 'The browser attaches the target site session cookie automatically.' },
      { from: 'server', to: 'server', label: 'Mistaken for the user', detail: 'With no origin check, the server processes it as the user’s action.', tone: 'bad' },
      { from: 'server', to: 'attacker', label: 'Operation completes', detail: 'The transfer or deletion runs, and the attacker only observes the result.', tone: 'bad' },
    ],
    demo: {
      title: 'Change the combination of defenses',
      intro: 'Switch between no defense, a CSRF token, SameSite and both, and check whether a cross-site submission goes through.',
    },
    badTitle: 'Authenticate with the cookie alone and skip the origin check',
    badNote: 'The browser also attaches the cookie to requests sent from the attacker page. The server cannot tell them apart from the user’s own action.',
    goodTitle: 'Check origin with a token, Origin and SameSite',
    goodNote: 'Make the token unguessable and issue it per session. Never accept state-changing operations over GET.',
    limits: [
      'This lesson uses fixed dummy data and a decision model. It does not reproduce real server or browser cookie behavior.',
      'SameSite=None still sends cookies cross-site, so third-party cookie scenarios require a token.',
      'XSS lets the attacker read the token from the genuine page. CSRF defenses alone do not help.',
      'Origin and Referer can be missing depending on the browser and privacy settings. Do not rely on Referer alone.',
      'SameSite cannot separate cookies shared across subdomains or requests from another app on the same site.',
    ],
  },
} as const

const BAD_CODE = `// セッション Cookie があれば、本人からの依頼として処理する
app.post('/transfer', (req, res) => {
  const user = sessionFromCookie(req)      // Cookie の検証のみ
  if (!user) return res.status(401).end()

  // 送金先も金額も、リクエストの本文からそのまま受け取る
  transfer(user.accountId, req.body.to, Number(req.body.amount))
  res.json({ ok: true })
})`

const BAD_CODE_EN = `// Treat any request with a session cookie as the user's own
app.post('/transfer', (req, res) => {
  const user = sessionFromCookie(req)      // Cookie check only
  if (!user) return res.status(401).end()

  // Take the destination and the amount straight from the request body
  transfer(user.accountId, req.body.to, Number(req.body.amount))
  res.json({ ok: true })
})`

const GOOD_CODE = `app.use(sessionCookie({ sameSite: 'Lax', secure: true, httpOnly: true }))

app.post('/transfer', (req, res) => {
  const user = sessionFromCookie(req)
  if (!user) return res.status(401).end()

  // 1. 正規のページで発行したトークンと照合する（セッションに紐づける）
  if (!verifyCsrfToken(req.session, req.body.csrfToken)) {
    return res.status(403).json({ error: 'invalid csrf token' })
  }

  // 2. Origin が自サイトかを確認する（SameSite の補助）
  const origin = req.get('origin')
  if (origin && new URL(origin).host !== req.get('host')) {
    return res.status(403).json({ error: 'bad origin' })
  }

  transfer(user.accountId, req.body.to, Number(req.body.amount))
  res.json({ ok: true })
})`

const GOOD_CODE_EN = `app.use(sessionCookie({ sameSite: 'Lax', secure: true, httpOnly: true }))

app.post('/transfer', (req, res) => {
  const user = sessionFromCookie(req)
  if (!user) return res.status(401).end()

  // 1. Compare with the token issued on the genuine page (bound to the session)
  if (!verifyCsrfToken(req.session, req.body.csrfToken)) {
    return res.status(403).json({ error: 'invalid csrf token' })
  }

  // 2. Check that Origin is this site (a complement to SameSite)
  const origin = req.get('origin')
  if (origin && new URL(origin).host !== req.get('host')) {
    return res.status(403).json({ error: 'bad origin' })
  }

  transfer(user.accountId, req.body.to, Number(req.body.amount))
  res.json({ ok: true })
})`

function CsrfDemo({ lang }: { lang: Lang }) {
  const t = TEXT[lang]
  const [defense, setDefense] = useState<CsrfDefense>('none')
  const [crossSite, setCrossSite] = useState(true)
  const [attackerKnowsToken, setAttackerKnowsToken] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  const result = evaluateCsrf({ defense, attackerKnowsToken, crossSite, lang })
  const options = DEFENSE_VALUES.map((value, index) => ({ value, ...t.defenses[index] }))

  const reset = () => {
    setDefense('none')
    setCrossSite(true)
    setAttackerKnowsToken(false)
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'csrf-none',
          question: 'No CSRF defense, the request comes from another site, and the attacker does not know any token. What happens?',
          options: [
            { id: 'executed', label: 'The transfer runs' },
            { id: 'blocked', label: 'The server rejects it' },
            { id: 'nocookie', label: 'The cookie is not sent' },
            { id: 'token', label: 'The token check fails' },
          ],
          correctId: 'executed',
          explanation: 'The browser attaches the bank cookie to the cross-site request, and the server has no check to stop it. The transfer runs.',
          apply: () => {
            setDefense('none');
            setCrossSite(true);
            setAttackerKnowsToken(false);
          },
        },
        {
          id: 'csrf-token',
          question: 'The server checks a CSRF token, and the attacker does not know it. What happens?',
          options: [
            { id: 'executed', label: 'The transfer runs' },
            { id: 'blocked', label: 'The token check fails and the request is rejected' },
            { id: 'nocookie', label: 'The cookie is not sent' },
            { id: 'warn', label: 'It runs but is logged' },
          ],
          correctId: 'blocked',
          explanation: 'The attacker cannot read the token because of the same-origin policy, so the token check fails and the request is rejected.',
          apply: () => {
            setDefense('token');
            setCrossSite(true);
            setAttackerKnowsToken(false);
          },
        },
        {
          id: 'csrf-samesite',
          question: 'SameSite=Lax is set and the request is a cross-site POST. What happens?',
          options: [
            { id: 'executed', label: 'The transfer runs' },
            { id: 'blocked', label: 'The server rejects it' },
            { id: 'nocookie', label: 'The cookie is not sent, so the request is unauthenticated' },
            { id: 'token', label: 'The token check fails' },
          ],
          correctId: 'nocookie',
          explanation: 'SameSite=Lax does not send the cookie on a cross-site POST, so the request arrives without the session and cannot act as the user.',
          apply: () => {
            setDefense('samesite');
            setCrossSite(true);
            setAttackerKnowsToken(false);
          },
        },
      ]
    : [
        {
          id: 'csrf-none',
          question: 'CSRF 対策なし、別サイトからのリクエスト、攻撃者はトークンを知らない。送金はどうなりますか？',
          options: [
            { id: 'executed', label: '送金が実行される' },
            { id: 'blocked', label: 'サーバーが拒否する' },
            { id: 'nocookie', label: 'Cookie が送られない' },
            { id: 'token', label: 'トークン検証で失敗する' },
          ],
          correctId: 'executed',
          explanation: 'ブラウザが別サイトからのリクエストに銀行の Cookie を付けてしまい、サーバー側に止める仕組みが無いため送金が実行されます。',
          apply: () => {
            setDefense('none');
            setCrossSite(true);
            setAttackerKnowsToken(false);
          },
        },
        {
          id: 'csrf-token',
          question: 'サーバーが CSRF トークンを検証し、攻撃者はトークンを知りません。どうなりますか？',
          options: [
            { id: 'executed', label: '送金が実行される' },
            { id: 'blocked', label: 'トークン検証に失敗し、リクエストが拒否される' },
            { id: 'nocookie', label: 'Cookie が送られない' },
            { id: 'warn', label: '実行されるがログに残る' },
          ],
          correctId: 'blocked',
          explanation: '同一オリジンポリシーにより攻撃者はトークンを読めないため、トークン検証が失敗しリクエストは拒否されます。',
          apply: () => {
            setDefense('token');
            setCrossSite(true);
            setAttackerKnowsToken(false);
          },
        },
        {
          id: 'csrf-samesite',
          question: 'SameSite=Lax を設定し、リクエストはクロスサイトの POST です。どうなりますか？',
          options: [
            { id: 'executed', label: '送金が実行される' },
            { id: 'blocked', label: 'サーバーが拒否する' },
            { id: 'nocookie', label: 'Cookie が送られず、未認証のリクエストになる' },
            { id: 'token', label: 'トークン検証で失敗する' },
          ],
          correctId: 'nocookie',
          explanation: 'SameSite=Lax はクロスサイトの POST に Cookie を付けません。セッション無しで届くため、利用者としての操作にはなりません。',
          apply: () => {
            setDefense('samesite');
            setCrossSite(true);
            setAttackerKnowsToken(false);
          },
        },
      ]

  return (
    <DemoFrame title={t.demoTitle} intro={t.demoIntro}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <Segmented<CsrfDefense> label={t.defenseLabel} value={defense} onChange={setDefense} options={options} />

      <div className="demo-grid">
        <Switch label={t.switchCross} hint={t.switchCrossHint} checked={crossSite} onChange={setCrossSite} />
        <Switch
          label={t.switchToken}
          hint={t.switchTokenHint}
          checked={attackerKnowsToken}
          onChange={setAttackerKnowsToken}
          disabled={defense === 'none' || defense === 'samesite'}
        />
      </div>

      <div className="demo-row">
        <div className="result-box">
          <span className="result-box__label">{t.requestLabel}</span>
          <code className="mono">
            {lang === 'en'
              ? 'POST /transfer  from=accountA&to=attacker&amount=100000'
              : 'POST /transfer  from=口座A&to=攻撃者&amount=100000'}
          </code>
        </div>
        <div className={`result-box${result.cookieSent ? ' result-box--bad' : ' result-box--ok'}`}>
          <span className="result-box__label">{t.cookieLabel}</span>
          {result.cookieSent ? t.cookieSent : t.cookieDropped}
        </div>
      </div>

      <Verdict tone={result.verdict} title={result.title}>
        <p>{result.detail}</p>
      </Verdict>

      <NoteList label={t.notesLabel} items={result.notes.length ? result.notes : [t.noNotes]} />

      <div className="notes">
        <p className="notes__label">{t.premiseLabel}</p>
        <ul>
          {t.premise.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </DemoFrame>
  )
}

function buildCsrf(lang: Lang): Lesson {
  const t = TEXT[lang]

  return {
    slug: 'csrf',
    title: t.title,
    category: 'appsec',
    summary: t.summary,
    tags: [...t.tags],
    overview: [...t.overview],
    conditions: [...t.conditions],
    impact: [...t.impact],
    mechanism: {
      caption: t.mechanismCaption,
      steps: t.steps.map((step) => ({ ...step })),
    },
    demo: {
      title: t.demo.title,
      intro: t.demo.intro,
      Component: () => <CsrfDemo lang={lang} />,
    },
    badCode: {
      title: t.badTitle,
      lang: 'javascript',
      code: lang === 'en' ? BAD_CODE_EN : BAD_CODE,
      note: t.badNote,
    },
    goodCode: {
      title: t.goodTitle,
      lang: 'javascript',
      code: lang === 'en' ? GOOD_CODE_EN : GOOD_CODE,
      note: t.goodNote,
    },
    limits: [...t.limits],
    references: [
      {
        title: 'Cross-Site Request Forgery (CSRF)',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/CSRF',
        source: 'MDN',
      },
      {
        title: 'Cross-Site Request Forgery Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      { title: 'SameSite cookies explained', url: 'https://web.dev/articles/samesite-cookies-explained', source: 'その他' },
      { title: 'RFC 6265bis: Cookies: HTTP State Management Mechanism', url: 'https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-rfc6265bis', source: 'RFC' },
    ],
    related: ['xss', 'cookie-attributes', 'same-origin-cors'],
    issue: 5,
    minutes: 9,
  }
}

export const lessonJa = buildCsrf('ja')
export const lessonEn = buildCsrf('en')
export default lessonJa
