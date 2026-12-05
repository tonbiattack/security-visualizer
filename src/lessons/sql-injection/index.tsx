import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Verdict } from '../../components/controls'
import { buildSql, runQuery } from '../../lib/sql'
import type { Lesson } from '../../types'

const PRESETS = [
  { label: '1（正規の値）', value: '1' },
  { label: '1 OR 1=1', value: "1' OR '1'='1" },
  { label: 'UNION SELECT', value: "1' UNION SELECT username, password FROM users --" },
  { label: '2; DROP TABLE', value: "2'; DROP TABLE documents; --" },
]

function SqlDemo() {
  const [mode, setMode] = useState<'concat' | 'param'>('concat')
  const [input, setInput] = useState(PRESETS[0].value)

  const outcome = runQuery(mode, input)
  const dangerous = outcome.rows.some((row) => row.visibility === 'private') || outcome.leaked

  return (
    <DemoFrame
      title="文字列連結とプレースホルダを比べる"
      intro="文書を ID で検索する画面を想定します。固定のダミーデータだけを対象に、入力が SQL の構文として解釈されるかを確かめます。"
      footnote="実際のデータベースには接続しません。この評価は教材用の簡易モデルです。"
    >
      <Segmented
        label="SQL の組み立て方"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'concat', label: '文字列連結', detail: '入力を SQL の文字列にそのまま差し込む' },
          { value: 'param', label: 'プレースホルダ', detail: '値をバインドし、構文として解釈させない' },
        ]}
      />

      <div className="field">
        <label className="field__label" htmlFor="sql-input">
          検索する文書 ID
        </label>
        <input id="sql-input" type="text" value={input} onChange={(event) => setInput(event.target.value)} />
        <p className="field__hint">下のボタンで、よくある入力を読み込めます。</p>
      </div>

      <div className="steps-inline">
        {PRESETS.map((preset) => (
          <button key={preset.label} type="button" className="btn btn--ghost" onClick={() => setInput(preset.value)}>
            {preset.label}
          </button>
        ))}
      </div>

      <div className="result-box">
        <span className="result-box__label">実行される SQL</span>
        <pre className="mono" style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
          {buildSql(mode, input)}
        </pre>
      </div>

      <Verdict
        tone={dangerous ? 'bad' : mode === 'param' ? 'ok' : 'warn'}
        title={dangerous ? '本来見えない行が返る' : outcome.rows.length ? '意図した行だけが返る' : '該当なし'}
      >
        <p>
          {dangerous
            ? 'WHERE 句の条件が無効化され、他の利用者の非公開文書や、別の表の行まで返っています。'
            : '入力が値として扱われ、意図した条件の行だけが返っています。'}
        </p>
      </Verdict>

      <div className="table-wrap">
        <table className="matrix">
          <thead>
            <tr>
              <th scope="col">id</th>
              <th scope="col">所有者</th>
              <th scope="col">文書</th>
              <th scope="col">公開範囲</th>
            </tr>
          </thead>
          <tbody>
            {outcome.rows.length === 0 ? (
              <tr>
                <td colSpan={4}>該当する行はありません。</td>
              </tr>
            ) : (
              outcome.rows.map((row) => (
                <tr key={`${row.id}-${row.title}`} className={row.visibility === 'private' ? 'is-bad' : undefined}>
                  <td>{row.id}</td>
                  <td>{row.owner}</td>
                  <td>{row.title}</td>
                  <td>{row.visibility === 'private' ? '非公開' : '公開'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <KeyValue
        rows={[
          { key: '実行された文の数', value: String(outcome.statementCount) },
          { key: '非公開データの露出', value: dangerous ? 'あり' : 'なし' },
        ]}
      />

      {outcome.notes.length > 0 && (
        <div className="notes">
          <p className="notes__label">この入力で起きたこと</p>
          <ul>
            {outcome.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </DemoFrame>
  )
}

const lesson: Lesson = {
  slug: 'sql-injection',
  title: 'SQL インジェクション — 入力が「値」から「構文」に変わる瞬間',
  category: 'appsec',
  summary: '検索入力を SQL に連結した場合と、プレースホルダで値を渡した場合を比べ、条件の無効化・UNION による別表の読み出し・複文の危険を確認します。',
  tags: ['SQLインジェクション', 'プレースホルダ', 'UNION', '認可', '入力検証'],
  overview: [
    'SQL インジェクションは、利用者の入力が SQL 文の一部として解釈され、開発者が意図した条件を書き換えられる脆弱性です。入力が「値」として渡されていれば影響はありませんが、文字列連結で SQL を組み立てると、入力の中の引用符やキーワードが構文として働きます。',
    '典型的な被害は、条件の無効化（OR 1=1）による全件の読み出し、UNION SELECT による別の表の読み出し、複文による更新・削除です。ログイン画面では、パスワードの照合を回避されます。',
    '対策の中心は、SQL を組み立てる段階で入力と構文を分離することです。プレースホルダ（パラメータ化クエリ）を使い、テーブル名や列名など構文に埋め込む必要がある値は、許可リストで選びます。入力のエスケープやブラックリストによる除去は補助であり、根本対策ではありません。',
  ],
  conditions: [
    '利用者の入力を文字列連結やテンプレート文字列で SQL に埋め込んでいる。',
    'ORM を使っていても、生の SQL 断片を連結している箇所がある。',
    '数値パラメータを検証せずにクエリへ渡している（引用符が不要な箇所も同様に危険）。',
    'テーブル名・列名・並び順を、リクエストの値から直接組み立てている。',
    'データベースのエラーをそのまま画面に表示し、スキーマの手がかりを与えている。',
  ],
  impact: [
    '他の利用者の非公開データ、認証情報、API キーが読み出される。',
    'データの更新・削除、テーブルの破壊（DROP）まで実行される。',
    '認証の回避や、管理者権限の付与などの権限昇格につながる。',
    'データベースの機能を通じて、サーバー上のファイル読み書きやコマンド実行に至ることがある。',
  ],
  mechanism: {
    caption: '入力の引用符が SQL の構造を閉じ、後続の条件とコメントが文全体の意味を変える。',
    steps: [
      { from: 'user', to: 'client', label: '検索語を入力', detail: '「1\' OR \'1\'=\'1」のような文字列を送る。', tone: 'bad' },
      { from: 'client', to: 'server', label: 'リクエスト送信', detail: 'パラメータとしてサーバーへ渡る。' },
      { from: 'server', to: 'server', label: 'SQL を連結', detail: 'WHERE id = \'{入力}\' に、入力がそのまま埋め込まれる。', tone: 'bad' },
      { from: 'server', to: 'server', label: '条件が書き換わる', detail: 'OR 1=1 により WHERE 句が常に真になる。', tone: 'bad' },
      { from: 'server', to: 'server', label: '全行を取得', detail: '本来 1 件のはずが、すべての文書が返る。', tone: 'bad' },
      { from: 'server', to: 'client', label: '結果を返す', detail: '非公開の文書が画面に表示される。', tone: 'bad' },
    ],
  },
  demo: {
    title: '連結とプレースホルダを切り替える',
    intro: '固定のダミーデータに対して、入力が SQL の構文として解釈されるかを比べます。',
    Component: SqlDemo,
  },
  badCode: {
    title: '入力を連結して SQL を組み立てる',
    lang: 'javascript',
    code: `app.get('/documents', (req, res) => {
  const id = req.query.id

  // 入力が SQL の構文として解釈される
  const sql = \`SELECT id, owner, title FROM documents WHERE id = '\${id}'\`
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).send(err.message)   // エラーもそのまま返す
    res.json(rows)
  })
})`,
    note: 'id に「1\' OR \'1\'=\'1」を渡すと WHERE 句が常に真になり、全件が返ります。エラーメッセージはスキーマの手がかりになります。',
  },
  goodCode: {
    title: 'プレースホルダで値を渡す',
    lang: 'javascript',
    code: `app.get('/documents', (req, res) => {
  const id = Number.parseInt(req.query.id, 10)

  // 数値として妥当かを確認し、値はプレースホルダで渡す
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'invalid id' })
  }

  db.query(
    'SELECT id, owner, title FROM documents WHERE id = ? AND (visibility = ? OR owner = ?)',
    [id, 'public', req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'internal error' })  // 詳細は返さない
      res.json(rows)
    },
  )
})`,
    note: '値はバインドされ、SQL の構文としては解釈されません。テーブル名や列名を動的に決める場合は、許可リストから選びます。',
  },
  limits: [
    'この教材の「SQL 評価」は教材用の簡易モデルで、実際のデータベースの動作とは異なります。',
    'プレースホルダは値の位置にしか使えません。テーブル名・列名・ORDER BY の方向は、許可リストで検証します。',
    'ORM を使っていても、生 SQL の連結や、外部入力をそのまま条件オブジェクトに渡すと脆弱になります。',
    '入力のエスケープや禁止文字の除去は、データベースや文字コードによって抜けが出ます。根本対策にはなりません。',
    'エラーを隠すだけでは、時間差や応答の違いから情報を推測されることがあります（ブラインド SQL インジェクション）。',
  ],
  references: [
    { title: 'SQL Injection', url: 'https://developer.mozilla.org/ja/docs/Glossary/SQL_Injection', source: 'MDN' },
    { title: 'SQL Injection Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'Query Parameterization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'OWASP Top 10: Injection', url: 'https://owasp.org/Top10/A03_2021-Injection/', source: 'OWASP' },
  ],
  related: ['csrf', 'xss'],
  issue: 5,
  minutes: 9,
}

export default lesson
