import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { RECORDS, RECORD_TITLES_EN, USERS, authorizeDocument } from '../../lib/authz'
import { useShell } from '../../lib/lang'
import type { Lesson } from '../../types'

const TEXT_JA = {
  frameTitle: 'URL の ID を書き換えて、他人の文書を開く',
  frameIntro:
    'ログイン済みの利用者として、文書の URL に含まれる ID を変えてみます。オブジェクト単位の認可があるかで、結果が変わります。',
  footnote: '架空の利用者と文書だけを使います。実際のデータベースや認証基盤には接続しません。',
  userLabel: 'ログインしている利用者',
  admin: '管理者',
  member: 'メンバー',
  docLabel: '開こうとしている文書',
  private: '非公開',
  public: '公開',
  requestLabel: 'リクエスト',
  sessionLabel: 'セッション',
  checkLabel: '取得時に所有者を確認する',
  checkHint: 'オブジェクト単位の認可（BOLA / IDOR 対策）',
  leakedTitle: '他人の非公開文書が読めてしまう',
  okTitle: '本文が返る',
  deniedTitle: '拒否される',
  statusRow: 'HTTP ステータス',
  bodyRow: '返る本文',
  noBody: '（本文なし）',
  ownerRow: '文書の所有者',
  leakRow: '非公開データの露出',
  leakYes: 'あり',
  leakNo: 'なし',
  orderLabel: '認可の確認順序',
  order: [
    '認証: 誰からのリクエストか（セッションやトークンの検証）。',
    '機能単位の認可: その利用者がこの操作をしてよいか（ロールの確認）。',
    'オブジェクト単位の認可: その利用者が「この ID の資源」を扱ってよいか（所有者・共有設定の確認）。',
    '他人の非公開資源は、403 ではなく 404 を返して存在を隠す設計もある。',
  ],
}

const TEXT_EN: typeof TEXT_JA = {
  frameTitle: 'Change the ID in the URL and open someone else’s document',
  frameIntro:
    'As a logged-in user, change the ID in the document URL. The result depends on whether object-level authorization exists.',
  footnote: 'Only fictional users and documents are used. No real database or identity system is contacted.',
  userLabel: 'Logged-in user',
  admin: 'Administrator',
  member: 'Member',
  docLabel: 'Document being opened',
  private: 'Private',
  public: 'Public',
  requestLabel: 'Request',
  sessionLabel: 'Session',
  checkLabel: 'Check the owner when fetching',
  checkHint: 'Object-level authorization (BOLA / IDOR protection)',
  leakedTitle: 'Someone else’s private document is readable',
  okTitle: 'The body is returned',
  deniedTitle: 'Rejected',
  statusRow: 'HTTP status',
  bodyRow: 'Body returned',
  noBody: '(no body)',
  ownerRow: 'Document owner',
  leakRow: 'Private data exposed',
  leakYes: 'Yes',
  leakNo: 'No',
  orderLabel: 'Order of authorization checks',
  order: [
    'Authentication: who is making the request (session or token verification).',
    'Function-level authorization: may this user perform this action (role check).',
    'Object-level authorization: may this user touch the resource with this ID (owner and sharing settings).',
    'For another user’s private resource, returning 404 instead of 403 hides that it exists.',
  ],
}

function AuthzDemo() {
  const { lang } = useShell()
  const t = lang === 'en' ? TEXT_EN : TEXT_JA
  const [userId, setUserId] = useState(USERS[0].id)
  const [docId, setDocId] = useState(RECORDS[1].id)
  const [objectLevelCheck, setObjectLevelCheck] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  const result = authorizeDocument(userId, docId, { objectLevelCheck }, lang)
  const user = USERS.find((item) => item.id === userId)
  const doc = RECORDS.find((item) => item.id === docId)
  const docTitle = (id: string, fallback: string) =>
    lang === 'en' ? (RECORD_TITLES_EN[id] ?? fallback) : fallback

  const reset = () => {
    setUserId(USERS[0].id)
    setDocId(RECORDS[1].id)
    setObjectLevelCheck(false)
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'en'
    ? [
        {
          id: 'idor-read',
          question: 'Alice (member) opens doc-77, which Bob owns and marked private. With the object-level check off, what comes back?',
          options: [
            { id: 'ok-body', label: 'HTTP 200 and the body' },
            { id: 'denied', label: 'HTTP 403 Forbidden' },
            { id: 'notfound', label: 'HTTP 404 Not Found' },
            { id: 'no-body', label: 'HTTP 200 with an empty body' },
          ],
          correctId: 'ok-body',
          explanation: 'Authentication passed, so a logged-in user is allowed to receive the body without an owner check. Bob’s private document is exposed to Alice.',
          apply: () => {
            setUserId(USERS[0].id)
            setDocId(RECORDS[1].id)
            setObjectLevelCheck(false)
          },
        },
        {
          id: 'idor-404',
          question: 'Now turn on the object-level check. Alice opens doc-77 again. What comes back?',
          options: [
            { id: 'ok-body', label: 'HTTP 200 and the body' },
            { id: 'denied', label: 'HTTP 403 Forbidden' },
            { id: 'notfound', label: 'HTTP 404 Not Found' },
            { id: 'empty', label: 'HTTP 204 No Content' },
          ],
          correctId: 'notfound',
          explanation: 'The owner, visibility and role checks fail, and the code returns 404 instead of 403. A 403 would reveal that the document exists, while 404 hides it.',
          apply: () => {
            setUserId(USERS[0].id)
            setDocId(RECORDS[1].id)
            setObjectLevelCheck(true)
          },
        },
      ]
    : [
        {
          id: 'idor-read',
          question: 'メンバーの Alice が、Bob 所有の非公開文書 doc-77 を開きます。オブジェクト単位の確認が切れていると、何が返りますか？',
          options: [
            { id: 'ok-body', label: 'HTTP 200 と本文' },
            { id: 'denied', label: 'HTTP 403 Forbidden' },
            { id: 'notfound', label: 'HTTP 404 Not Found' },
            { id: 'no-body', label: 'HTTP 200 で本文なし' },
          ],
          correctId: 'ok-body',
          explanation: '認証は通っているため、所有者チェックが無いとログイン済みの利用者に本文が返ります。Bob の非公開文書が Alice に露出します。',
          apply: () => {
            setUserId(USERS[0].id)
            setDocId(RECORDS[1].id)
            setObjectLevelCheck(false)
          },
        },
        {
          id: 'idor-404',
          question: 'オブジェクト単位の確認をオンにして、同じ Alice が doc-77 を開くと何が返りますか？',
          options: [
            { id: 'ok-body', label: 'HTTP 200 と本文' },
            { id: 'denied', label: 'HTTP 403 Forbidden' },
            { id: 'notfound', label: 'HTTP 404 Not Found' },
            { id: 'empty', label: 'HTTP 204 No Content' },
          ],
          correctId: 'notfound',
          explanation: '所有者・公開設定・管理者ロールのどれも満たさず、403 ではなく 404 を返します。403 は文書の存在を教えてしまうため、404 で隠します。',
          apply: () => {
            setUserId(USERS[0].id)
            setDocId(RECORDS[1].id)
            setObjectLevelCheck(true)
          },
        },
      ]

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <div className="demo-grid">
        <div className="field">
          <label className="field__label" htmlFor="authz-user">
            {t.userLabel}
          </label>
          <select id="authz-user" value={userId} onChange={(event) => setUserId(event.target.value)}>
            {USERS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}（{item.role === 'admin' ? t.admin : t.member}）
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="authz-doc">
            {t.docLabel}
          </label>
          <select id="authz-doc" value={docId} onChange={(event) => setDocId(event.target.value)}>
            {RECORDS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} — {docTitle(item.id, item.title)}（{item.visibility === 'private' ? t.private : t.public}）
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="result-box">
        <span className="result-box__label">{t.requestLabel}</span>
        <code className="mono">
          GET /documents/{docId}　（{t.sessionLabel}: {user?.name}）
        </code>
      </div>

      <div className="demo-grid">
        <Switch
          label={t.checkLabel}
          hint={t.checkHint}
          checked={objectLevelCheck}
          onChange={setObjectLevelCheck}
        />
      </div>

      <Verdict
        tone={result.leaked ? 'bad' : result.status === 200 ? 'ok' : 'warn'}
        title={result.leaked ? t.leakedTitle : result.status === 200 ? t.okTitle : t.deniedTitle}
      >
        <p>{result.reason}</p>
      </Verdict>

      <KeyValue
        rows={[
          { key: t.statusRow, value: String(result.status) },
          { key: t.bodyRow, value: result.record ? docTitle(result.record.id, result.record.title) : t.noBody },
          {
            key: t.ownerRow,
            value: doc ? (USERS.find((item) => item.id === doc.ownerId)?.name ?? doc.ownerId) : '—',
          },
          { key: t.leakRow, value: result.leaked ? t.leakYes : t.leakNo },
        ]}
      />

      <div className="notes">
        <p className="notes__label">{t.orderLabel}</p>
        <ul>
          {t.order.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'session-idor',
  title: 'セッション認証と IDOR — ログインしているだけで許可しない',
  category: 'auth',
  summary: 'セッションで本人確認をしても、URL の ID を書き換えるだけで他人の文書が読めてしまう例を通して、機能単位とオブジェクト単位の認可の違いを確認します。',
  tags: ['IDOR', 'BOLA', '認可', 'セッション', 'アクセス制御'],
  overview: [
    '「ログインしているか」を確認するだけでは、認可としては不十分です。ログイン済みの利用者が、URL やリクエスト本文の ID を書き換えるだけで、他人の資源にアクセスできてしまう脆弱性を IDOR（Insecure Direct Object Reference）や BOLA（Broken Object Level Authorization）と呼びます。',
    '典型的なのは、/documents/42 のような URL の ID をそのまま使って資源を取り出す実装です。サーバーが「ログイン済みか」だけを確認し、その資源の所有者や共有設定を確認しないと、ID を 43 に変えるだけで他人の文書が返ります。',
    '対策は、資源を取得するすべての経路で、オブジェクト単位の認可を必ず行うことです。所有者・共有範囲・ロールを確認し、許可されない場合は拒否します。存在自体を隠したい場合は 403 ではなく 404 を返します。認可の判定を 1 か所にまとめ、個別のエンドポイントで書き漏らさない設計にします。',
  ],
  conditions: [
    'ログイン状態（セッション）だけを確認し、資源の所有者や共有範囲を確認していない。',
    'URL や本文の ID を、そのままデータベースの検索条件に使っている。',
    '一覧画面では他人の資源を隠しているが、詳細画面では確認していない。',
    '管理者向けの機能で、ロールの確認を画面側の表示制御だけに任せている。',
    'ダウンロードやプレビューなど、別経路のエンドポイントで認可を忘れている。',
  ],
  impact: [
    '他人の個人情報、請求書、契約書、メッセージなどが読み出される。',
    '他人の資源を更新・削除され、データが破壊される。',
    'ID を順に試すことで、存在する資源の全体像を推測される。',
    '管理者向けの資源に到達した場合、権限昇格につながる。',
  ],
  mechanism: {
    caption: 'セッションの検証は通るが、資源の所有者の確認が無いため、ID の書き換えが通ってしまう。',
    steps: [
      { from: 'user', to: 'client', label: '自分の文書を開く', detail: '/documents/42 を表示する。' },
      { from: 'client', to: 'server', label: 'セッション付きで要求', detail: 'Cookie により、Alice として認証される。' },
      { from: 'server', to: 'server', label: 'ログインのみ確認', detail: '「ログイン済み」であれば本文を返す実装になっている。', tone: 'bad' },
      { from: 'user', to: 'client', label: 'ID を書き換える', detail: 'URL を /documents/77 に変える（Bob の契約書）。', tone: 'bad' },
      { from: 'client', to: 'server', label: '再度要求', detail: '同じセッションのまま、別の ID を要求する。' },
      { from: 'server', to: 'client', label: '他人の文書を返す', detail: '所有者を確認していないため、本文がそのまま返る。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'ID を書き換えてみる',
    intro: '利用者と文書を選び、所有者の確認がある場合と無い場合で、ステータスと返る本文を比べます。',
    Component: AuthzDemo,
  },
  badCode: {
    title: 'ログイン済みかだけを確認する',
    lang: 'javascript',
    code: `app.get('/documents/:id', requireLogin, (req, res) => {
  // セッションは検証しているが、この文書を読んでよいかは確認していない
  const doc = db.documents.find(req.params.id)
  if (!doc) return res.status(404).end()

  res.json(doc)          // 他人の非公開文書でも返る
})`,
    note: '/documents/42 を /documents/77 に変えるだけで、別の利用者の文書が読めます。ID は推測可能な連番だと特に危険です。',
  },
  goodCode: {
    title: '資源ごとに所有者と共有範囲を確認する',
    lang: 'javascript',
    code: `app.get('/documents/:id', requireLogin, (req, res) => {
  const doc = db.documents.find(req.params.id)

  // 存在しない場合と、権限が無い場合を区別して返す
  if (!doc) return res.status(404).end()

  const canRead =
    doc.visibility === 'public' ||
    doc.ownerId === req.user.id ||
    req.user.role === 'admin'

  if (!canRead) {
    // 存在を隠したい場合は 404。403 だと「存在する」ことが分かる
    return res.status(404).end()
  }

  res.json(doc)
})`,
    note: '認可の判定を関数にまとめ、一覧・詳細・更新・削除・ダウンロードのすべての経路で同じ関数を通します。',
  },
  limits: [
    'この教材は架空の利用者・文書と固定の判定モデルを使っています。実際の認証・認可基盤には接続しません。',
    'ID を推測しにくくする（UUID など）ことは緩和策ですが、認可の代わりにはなりません。',
    '画面側でボタンを隠すだけでは、API を直接呼ばれると防げません。サーバー側で必ず確認します。',
    '404 を返す設計は存在を隠せますが、監査ログには拒否の記録を残します。',
    '管理者ロールの確認は、個別のエンドポイントではなく共通のミドルウェアで行います。',
  ],
  references: [
    { title: 'OWASP Top 10: Broken Access Control', url: 'https://owasp.org/Top10/A01_2021-Broken_Access_Control/', source: 'OWASP' },
    { title: 'Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'Insecure Direct Object Reference Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'MDN: Authorization', url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Authorization', source: 'MDN' },
  ],
  related: ['jwt', 'oauth-pkce', 'csrf'],
  issue: 7,
  minutes: 8,
}

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Session auth and IDOR — being logged in is not permission',
  summary:
    'Through an example where a session identifies the user but changing the URL ID exposes someone else’s document, compare function-level and object-level authorization.',
  tags: ['IDOR', 'BOLA', 'Authorization', 'Sessions', 'Access control'],
  overview: [
    'Checking only "is the user logged in" is not enough for authorization. When a logged-in user can reach another user’s resource just by changing an ID in the URL or request body, that is IDOR (Insecure Direct Object Reference) or BOLA (Broken Object Level Authorization).',
    'The typical case fetches a resource using the ID in a URL such as /documents/42. If the server only checks that the user is logged in and not who owns the resource or how it is shared, changing 42 to 43 returns someone else’s document.',
    'The fix is to enforce object-level authorization on every path that fetches a resource. Check owner, sharing scope and role, and reject when not allowed. To hide existence, return 404 instead of 403. Centralize the decision in one function so individual endpoints cannot forget it.',
  ],
  conditions: [
    'Only the login state (session) is checked; owner and sharing scope are not.',
    'An ID from the URL or body is used directly as the database lookup key.',
    'The list view hides other users’ resources, but the detail view does not check.',
    'Administrator features rely on client-side display control for role checks.',
    'Alternative paths such as downloads and previews forget the authorization check.',
  ],
  impact: [
    'Other users’ personal data, invoices, contracts and messages are read.',
    'Other users’ resources are updated or deleted, destroying data.',
    'Trying IDs in sequence reveals the full set of existing resources.',
    'Reaching administrator resources leads to privilege escalation.',
  ],
  mechanism: {
    caption: 'Session verification passes, but without an owner check a changed ID goes through.',
    steps: [
      { from: 'user', to: 'client', label: 'Open your own document', detail: 'Display /documents/42.' },
      { from: 'client', to: 'server', label: 'Request with the session', detail: 'The cookie authenticates the user as Alice.' },
      { from: 'server', to: 'server', label: 'Check login only', detail: 'The implementation returns the body to any logged-in user.', tone: 'bad' },
      { from: 'user', to: 'client', label: 'Change the ID', detail: 'Change the URL to /documents/77 (Bob’s contract).', tone: 'bad' },
      { from: 'client', to: 'server', label: 'Request again', detail: 'Request a different ID with the same session.' },
      { from: 'server', to: 'client', label: 'Return someone else’s document', detail: 'With no owner check, the body is returned as-is.', tone: 'bad' },
    ],
  },
  demo: {
    Component: AuthzDemo,
    title: 'Change the ID',
    intro: 'Pick a user and a document, then compare the status and body with and without the owner check.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Checking only that the user is logged in',
    code: `app.get('/documents/:id', requireLogin, (req, res) => {
  // The session is verified, but whether this document may be read is not
  const doc = db.documents.find(req.params.id)
  if (!doc) return res.status(404).end()

  res.json(doc)          // returned even for another user's private document
})`,
    note: 'Changing /documents/42 to /documents/77 reads another user’s document. Sequential IDs make this especially dangerous.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Check owner and sharing scope per resource',
    code: `app.get('/documents/:id', requireLogin, (req, res) => {
  const doc = db.documents.find(req.params.id)

  // Distinguish "does not exist" from "not allowed"
  if (!doc) return res.status(404).end()

  const canRead =
    doc.visibility === 'public' ||
    doc.ownerId === req.user.id ||
    req.user.role === 'admin'

  if (!canRead) {
    // Return 404 to hide existence; 403 would reveal that it exists
    return res.status(404).end()
  }

  res.json(doc)
})`,
    note: 'Put the authorization decision in one function and run it on every path: list, detail, update, delete and download.',
  },
  limits: [
    'This lesson uses fictional users and documents with a fixed model. No real identity or authorization system is contacted.',
    'Hard-to-guess IDs (UUIDs) are a mitigation, not a replacement for authorization.',
    'Hiding buttons in the UI does not stop direct API calls. Always check on the server.',
    'Returning 404 hides existence, but keep a record of the denial in the audit log.',
    'Check the administrator role in shared middleware, not per endpoint.',
  ],
}

export default lesson
