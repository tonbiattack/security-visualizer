import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Switch, Verdict } from '../../components/controls'
import { RECORDS, USERS, authorizeDocument } from '../../lib/authz'
import type { Lesson } from '../../types'

function AuthzDemo() {
  const [userId, setUserId] = useState(USERS[0].id)
  const [docId, setDocId] = useState(RECORDS[1].id)
  const [objectLevelCheck, setObjectLevelCheck] = useState(false)

  const result = authorizeDocument(userId, docId, { objectLevelCheck })
  const user = USERS.find((item) => item.id === userId)
  const doc = RECORDS.find((item) => item.id === docId)

  return (
    <DemoFrame
      title="URL の ID を書き換えて、他人の文書を開く"
      intro="ログイン済みの利用者として、文書の URL に含まれる ID を変えてみます。オブジェクト単位の認可があるかで、結果が変わります。"
      footnote="架空の利用者と文書だけを使います。実際のデータベースや認証基盤には接続しません。"
    >
      <div className="demo-grid">
        <div className="field">
          <label className="field__label" htmlFor="authz-user">
            ログインしている利用者
          </label>
          <select id="authz-user" value={userId} onChange={(event) => setUserId(event.target.value)}>
            {USERS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}（{item.role === 'admin' ? '管理者' : 'メンバー'}）
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="authz-doc">
            開こうとしている文書
          </label>
          <select id="authz-doc" value={docId} onChange={(event) => setDocId(event.target.value)}>
            {RECORDS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} — {item.title}（{item.visibility === 'private' ? '非公開' : '公開'}）
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="result-box">
        <span className="result-box__label">リクエスト</span>
        <code className="mono">
          GET /documents/{docId}　（セッション: {user?.name}）
        </code>
      </div>

      <div className="demo-grid">
        <Switch
          label="取得時に所有者を確認する"
          hint="オブジェクト単位の認可（BOLA / IDOR 対策）"
          checked={objectLevelCheck}
          onChange={setObjectLevelCheck}
        />
      </div>

      <Verdict
        tone={result.leaked ? 'bad' : result.status === 200 ? 'ok' : 'warn'}
        title={result.leaked ? '他人の非公開文書が読めてしまう' : result.status === 200 ? '本文が返る' : '拒否される'}
      >
        <p>{result.reason}</p>
      </Verdict>

      <KeyValue
        rows={[
          { key: 'HTTP ステータス', value: String(result.status) },
          { key: '返る本文', value: result.record ? result.record.title : '（本文なし）' },
          { key: '文書の所有者', value: doc ? (USERS.find((item) => item.id === doc.ownerId)?.name ?? doc.ownerId) : '—' },
          { key: '非公開データの露出', value: result.leaked ? 'あり' : 'なし' },
        ]}
      />

      <div className="notes">
        <p className="notes__label">認可の確認順序</p>
        <ul>
          <li>認証: 誰からのリクエストか（セッションやトークンの検証）。</li>
          <li>機能単位の認可: その利用者がこの操作をしてよいか（ロールの確認）。</li>
          <li>オブジェクト単位の認可: その利用者が「この ID の資源」を扱ってよいか（所有者・共有設定の確認）。</li>
          <li>他人の非公開資源は、403 ではなく 404 を返して存在を隠す設計もある。</li>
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

export default lesson
