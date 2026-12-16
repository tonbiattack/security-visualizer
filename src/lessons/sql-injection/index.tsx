import { useState } from 'react'
import { DemoFrame } from '../../components/DemoFrame'
import { KeyValue, Segmented, Verdict } from '../../components/controls'
import { PredictionCheck, ResetDemoButton } from '../../components/PredictionCheck'
import type { PredictionScenario } from '../../components/PredictionCheck'
import { buildSql, runQuery } from '../../lib/sql'
import type { Lang } from '../../lib/i18n'
import type { Lesson } from '../../types'

const PRESETS = [
  { ja: '1（正規の値）', en: '1 (valid value)', value: '1' },
  { ja: '1 OR 1=1', en: '1 OR 1=1', value: "1' OR '1'='1" },
  { ja: 'UNION SELECT', en: 'UNION SELECT', value: "1' UNION SELECT username, password FROM users --" },
  { ja: '2; DROP TABLE', en: '2; DROP TABLE', value: "2'; DROP TABLE documents; --" },
]

const TEXT = {
  ja: {
    demoTitle: '文字列連結とプレースホルダを比べる',
    demoIntro:
      '文書を ID で検索する画面を想定します。固定のダミーデータだけを対象に、入力が SQL の構文として解釈されるかを確かめます。',
    demoFootnote: '実際のデータベースには接続しません。この評価は教材用の簡易モデルです。',
    modeLabel: 'SQL の組み立て方',
    modes: [
      { label: '文字列連結', detail: '入力を SQL の文字列にそのまま差し込む' },
      { label: 'プレースホルダ', detail: '値をバインドし、構文として解釈させない' },
    ],
    inputLabel: '検索する文書 ID',
    inputHint: '下のボタンで、よくある入力を読み込めます。',
    sqlLabel: '実行される SQL',
    badVerdict: '本来見えない行が返る',
    rowsVerdict: '意図した行だけが返る',
    noneVerdict: '該当なし',
    badDetail: 'WHERE 句の条件が無効化され、他の利用者の非公開文書や、別の表の行まで返っています。',
    okDetail: '入力が値として扱われ、意図した条件の行だけが返っています。',
    cols: ['id', '所有者', '文書', '公開範囲'],
    empty: '該当する行はありません。',
    private: '非公開',
    public: '公開',
    keyStatements: '実行された文の数',
    keyLeak: '非公開データの露出',
    yes: 'あり',
    no: 'なし',
    notesLabel: 'この入力で起きたこと',
    title: 'SQL インジェクション — 入力が「値」から「構文」に変わる瞬間',
    summary:
      '検索入力を SQL に連結した場合と、プレースホルダで値を渡した場合を比べ、条件の無効化・UNION による別表の読み出し・複文の危険を確認します。',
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
    mechanismCaption: '入力の引用符が SQL の構造を閉じ、後続の条件とコメントが文全体の意味を変える。',
    steps: [
      { from: 'user', to: 'client', label: '検索語を入力', detail: '「1\' OR \'1\'=\'1」のような文字列を送る。', tone: 'bad' },
      { from: 'client', to: 'server', label: 'リクエスト送信', detail: 'パラメータとしてサーバーへ渡る。' },
      { from: 'server', to: 'server', label: 'SQL を連結', detail: 'WHERE id = \'{入力}\' に、入力がそのまま埋め込まれる。', tone: 'bad' },
      { from: 'server', to: 'server', label: '条件が書き換わる', detail: 'OR 1=1 により WHERE 句が常に真になる。', tone: 'bad' },
      { from: 'server', to: 'server', label: '全行を取得', detail: '本来 1 件のはずが、すべての文書が返る。', tone: 'bad' },
      { from: 'server', to: 'client', label: '結果を返す', detail: '非公開の文書が画面に表示される。', tone: 'bad' },
    ],
    demo: {
      title: '連結とプレースホルダを切り替える',
      intro: '固定のダミーデータに対して、入力が SQL の構文として解釈されるかを比べます。',
    },
    badTitle: '入力を連結して SQL を組み立てる',
    badNote:
      'id に「1\' OR \'1\'=\'1」を渡すと WHERE 句が常に真になり、全件が返ります。エラーメッセージはスキーマの手がかりになります。',
    goodTitle: 'プレースホルダで値を渡す',
    goodNote:
      '値はバインドされ、SQL の構文としては解釈されません。テーブル名や列名を動的に決める場合は、許可リストから選びます。',
    limits: [
      'この教材の「SQL 評価」は教材用の簡易モデルで、実際のデータベースの動作とは異なります。',
      'プレースホルダは値の位置にしか使えません。テーブル名・列名・ORDER BY の方向は、許可リストで検証します。',
      'ORM を使っていても、生 SQL の連結や、外部入力をそのまま条件オブジェクトに渡すと脆弱になります。',
      '入力のエスケープや禁止文字の除去は、データベースや文字コードによって抜けが出ます。根本対策にはなりません。',
      'エラーを隠すだけでは、時間差や応答の違いから情報を推測されることがあります（ブラインド SQL インジェクション）。',
    ],
  },
  en: {
    demoTitle: 'Compare string concatenation with placeholders',
    demoIntro:
      'This is a document search by ID. Using fixed dummy data only, check whether the input is parsed as SQL syntax.',
    demoFootnote: 'No real database is connected. This evaluation is a simplified teaching model.',
    modeLabel: 'How the SQL is built',
    modes: [
      { label: 'Concatenation', detail: 'Insert the input straight into the SQL string' },
      { label: 'Placeholder', detail: 'Bind the value so it cannot be parsed as syntax' },
    ],
    inputLabel: 'Document ID to search for',
    inputHint: 'The buttons below load common inputs.',
    sqlLabel: 'SQL that runs',
    badVerdict: 'Rows that should stay hidden come back',
    rowsVerdict: 'Only the intended row comes back',
    noneVerdict: 'No match',
    badDetail:
      'The WHERE condition has been neutralized, so other users’ private documents and rows from another table come back.',
    okDetail: 'The input is treated as a value, and only the row matching the intended condition is returned.',
    cols: ['id', 'owner', 'document', 'visibility'],
    empty: 'No rows match.',
    private: 'private',
    public: 'public',
    keyStatements: 'Statements executed',
    keyLeak: 'Private data exposed',
    yes: 'yes',
    no: 'no',
    notesLabel: 'What happened with this input',
    title: 'SQL injection — the moment input turns from a value into syntax',
    summary:
      'Compare concatenated SQL with a bound placeholder, and see condition bypass, UNION reads from another table and the risk of multiple statements.',
    tags: ['SQL injection', 'placeholder', 'UNION', 'authorization', 'input validation'],
    overview: [
      'SQL injection is a flaw where user input is parsed as part of a SQL statement and rewrites the condition the developer intended. If the input is passed as a value there is no impact, but when the SQL is assembled by concatenation, quotes and keywords in the input act as syntax.',
      'Typical outcomes are bypassing the condition (OR 1=1) to read every row, reading another table with UNION SELECT, and running updates or deletes with multiple statements. On a login screen, the password check is skipped entirely.',
      'The core fix is to separate input from syntax while the SQL is assembled. Use placeholders (parameterized queries), and choose table names, column names and other syntax-embedded values from an allowlist. Escaping or blocklisting characters is only a supplement, not the root fix.',
    ],
    conditions: [
      'User input is embedded in SQL through string concatenation or template strings.',
      'Even with an ORM, some places concatenate raw SQL fragments.',
      'Numeric parameters are passed to the query without validation (quotes are not required for the problem to exist).',
      'Table names, column names or sort order are built directly from request values.',
      'Database errors are shown on screen and give hints about the schema.',
    ],
    impact: [
      'Other users’ private data, credentials and API keys are read.',
      'Data is updated or deleted, and tables can be dropped.',
      'Authentication is bypassed, or privileges are escalated to administrator.',
      'Through database features, files on the server can be read or written and commands executed.',
    ],
    mechanismCaption: "A quote in the input closes the SQL structure, and the following conditions and comment change the meaning of the statement.",
    steps: [
      { from: 'user', to: 'client', label: 'Type a search term', detail: 'Send a string such as "1\' OR \'1\'=\'1".', tone: 'bad' },
      { from: 'client', to: 'server', label: 'Request sent', detail: 'It travels to the server as a parameter.' },
      { from: 'server', to: 'server', label: 'SQL assembled', detail: "WHERE id = '{input}' gets the input embedded verbatim.", tone: 'bad' },
      { from: 'server', to: 'server', label: 'Condition rewritten', detail: 'OR 1=1 makes the WHERE clause always true.', tone: 'bad' },
      { from: 'server', to: 'server', label: 'Every row fetched', detail: 'Instead of one document, all documents are returned.', tone: 'bad' },
      { from: 'server', to: 'client', label: 'Result returned', detail: 'Private documents appear on screen.', tone: 'bad' },
    ],
    demo: {
      title: 'Switch between concatenation and placeholders',
      intro: 'Against fixed dummy data, compare whether the input is parsed as SQL syntax.',
    },
    badTitle: 'Concatenate the input into SQL',
    badNote:
      'Passing "1\' OR \'1\'=\'1" as the id makes the WHERE clause always true and returns every row. Error messages also leak hints about the schema.',
    goodTitle: 'Pass the value through a placeholder',
    goodNote:
      'The value is bound and never parsed as SQL syntax. When table or column names must be dynamic, choose them from an allowlist.',
    limits: [
      'The "SQL evaluation" in this lesson is a simplified teaching model and differs from a real database.',
      'Placeholders only work where a value is expected. Table names, column names and ORDER BY direction must be validated against an allowlist.',
      'Even with an ORM, concatenating raw SQL or passing external input straight into a condition object is still vulnerable.',
      'Escaping or stripping forbidden characters leaks depending on the database and encoding. It is not a root fix.',
      'Hiding errors alone still lets attackers infer data from timing and response differences (blind SQL injection).',
    ],
  },
} as const

const BAD_CODE = `app.get('/documents', (req, res) => {
  const id = req.query.id

  // 入力が SQL の構文として解釈される
  const sql = \`SELECT id, owner, title FROM documents WHERE id = '\${id}'\`
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).send(err.message)   // エラーもそのまま返す
    res.json(rows)
  })
})`

const BAD_CODE_EN = `app.get('/documents', (req, res) => {
  const id = req.query.id

  // The input is parsed as SQL syntax
  const sql = \`SELECT id, owner, title FROM documents WHERE id = '\${id}'\`
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).send(err.message)   // Errors are returned verbatim too
    res.json(rows)
  })
})`

const GOOD_CODE = `app.get('/documents', (req, res) => {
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
})`

const GOOD_CODE_EN = `app.get('/documents', (req, res) => {
  const id = Number.parseInt(req.query.id, 10)

  // Check that it is a valid number, and pass the value via a placeholder
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'invalid id' })
  }

  db.query(
    'SELECT id, owner, title FROM documents WHERE id = ? AND (visibility = ? OR owner = ?)',
    [id, 'public', req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'internal error' })  // Do not leak details
      res.json(rows)
    },
  )
})`

function SqlDemo({ lang }: { lang: Lang }) {
  const t = TEXT[lang]
  const [mode, setMode] = useState<'concat' | 'param'>('concat')
  const [input, setInput] = useState(PRESETS[0].value)
  const [resetKey, setResetKey] = useState(0)

  const outcome = runQuery(mode, input, lang)
  const dangerous = outcome.rows.some((row) => row.visibility === 'private') || outcome.leaked

  const reset = () => {
    setMode('concat')
    setInput(PRESETS[0].value)
    setResetKey((key) => key + 1)
  }

  const scenarios: PredictionScenario[] = lang === 'ja'
    ? [
        {
          id: 'or-true',
          question: '文字列連結のまま、入力に「1\' OR \'1\'=\'1」を渡すと、どうなる？',
          options: [
            { id: 'one', label: 'id が 1 の文書だけが返る' },
            { id: 'all', label: '非公開の文書を含む全件が返る' },
            { id: 'none', label: '該当する行は 0 件になる' },
            { id: 'error', label: 'SQL の構文エラーになる' },
          ],
          correctId: 'all',
          explanation: "WHERE 句に埋め込まれた入力が「' OR '1'='1'」で条件を常に真にし、全行が返ります。プレースホルダなら入力は値として扱われ、この書き換えは起きません。",
          apply: () => {
            setMode('concat')
            setInput(PRESETS[1].value)
          },
        },
        {
          id: 'param-union',
          question: 'プレースホルダに切り替えて、入力に「1\' UNION SELECT username, password FROM users --」を渡すと、どうなる？',
          options: [
            { id: 'one', label: 'id が 1 の文書だけが返る' },
            { id: 'all', label: '全件が返る' },
            { id: 'union', label: '別の表の行が返る' },
            { id: 'none', label: '該当する行は 0 件になる' },
          ],
          correctId: 'none',
          explanation: 'プレースホルダでは入力全体が値としてバインドされます。整数の文書 ID と解釈できないため、id が一致する行は 0 件になります。構文として解釈されないので UNION も動きません。',
          apply: () => {
            setMode('param')
            setInput(PRESETS[2].value)
          },
        },
      ]
    : [
        {
          id: 'or-true',
          question: "With string concatenation, what happens when the input is \"1' OR '1'='1\"?",
          options: [
            { id: 'one', label: 'Only the document with id 1 comes back' },
            { id: 'all', label: 'Every row comes back, including private documents' },
            { id: 'none', label: 'No row matches' },
            { id: 'error', label: 'The SQL fails with a syntax error' },
          ],
          correctId: 'all',
          explanation: "The input embedded in the WHERE clause makes the condition always true, so every row comes back. With a placeholder the input is bound as a value and this rewrite cannot happen.",
          apply: () => {
            setMode('concat')
            setInput(PRESETS[1].value)
          },
        },
        {
          id: 'param-union',
          question: "Switching to a placeholder, what happens when the input is \"1' UNION SELECT username, password FROM users --\"?",
          options: [
            { id: 'one', label: 'Only the document with id 1 comes back' },
            { id: 'all', label: 'Every row comes back' },
            { id: 'union', label: 'Rows from another table come back' },
            { id: 'none', label: 'No row matches' },
          ],
          correctId: 'none',
          explanation: 'With a placeholder the whole input is bound as a value. It is not an integer document id, so no row matches, and UNION is never parsed as SQL.',
          apply: () => {
            setMode('param')
            setInput(PRESETS[2].value)
          },
        },
      ]

  return (
    <DemoFrame
      title={t.demoTitle}
      intro={t.demoIntro}
      footnote={t.demoFootnote}
    >
      <PredictionCheck scenarios={scenarios} resetKey={resetKey} />
      <ResetDemoButton onClick={reset} />
      <Segmented<'concat' | 'param'>
        label={t.modeLabel}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'concat', ...t.modes[0] },
          { value: 'param', ...t.modes[1] },
        ]}
      />

      <div className="field">
        <label className="field__label" htmlFor="sql-input">
          {t.inputLabel}
        </label>
        <input id="sql-input" type="text" value={input} onChange={(event) => setInput(event.target.value)} />
        <p className="field__hint">{t.inputHint}</p>
      </div>

      <div className="steps-inline">
        {PRESETS.map((preset) => (
          <button key={preset.value} type="button" className="btn btn--ghost" onClick={() => setInput(preset.value)}>
            {lang === 'en' ? preset.en : preset.ja}
          </button>
        ))}
      </div>

      <div className="result-box">
        <span className="result-box__label">{t.sqlLabel}</span>
        <pre className="mono" style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
          {buildSql(mode, input)}
        </pre>
      </div>

      <Verdict
        tone={dangerous ? 'bad' : mode === 'param' ? 'ok' : 'warn'}
        title={dangerous ? t.badVerdict : outcome.rows.length ? t.rowsVerdict : t.noneVerdict}
      >
        <p>{dangerous ? t.badDetail : t.okDetail}</p>
      </Verdict>

      <div className="table-wrap">
        <table className="matrix">
          <thead>
            <tr>
              {t.cols.map((col) => (
                <th key={col} scope="col">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {outcome.rows.length === 0 ? (
              <tr>
                <td colSpan={4}>{t.empty}</td>
              </tr>
            ) : (
              outcome.rows.map((row) => (
                <tr key={`${row.id}-${row.title}`} className={row.visibility === 'private' ? 'is-bad' : undefined}>
                  <td>{row.id}</td>
                  <td>{row.owner}</td>
                  <td>{row.title}</td>
                  <td>{row.visibility === 'private' ? t.private : t.public}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <KeyValue
        rows={[
          { key: t.keyStatements, value: String(outcome.statementCount) },
          { key: t.keyLeak, value: dangerous ? t.yes : t.no },
        ]}
      />

      {outcome.notes.length > 0 && (
        <div className="notes">
          <p className="notes__label">{t.notesLabel}</p>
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

function buildSqlLesson(lang: Lang): Lesson {
  const t = TEXT[lang]

  return {
    slug: 'sql-injection',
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
      Component: () => <SqlDemo lang={lang} />,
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
      { title: 'SQL Injection', url: 'https://developer.mozilla.org/en-US/docs/Glossary/SQL_Injection', source: 'MDN' },
      {
        title: 'SQL Injection Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'Query Parameterization Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html',
        source: 'OWASP',
      },
      { title: 'OWASP Top 10: Injection', url: 'https://owasp.org/Top10/A03_2021-Injection/', source: 'OWASP' },
    ],
    related: ['csrf', 'xss'],
    issue: 5,
    minutes: 9,
  }
}

export const lessonJa = buildSqlLesson('ja')
export const lessonEn = buildSqlLesson('en')
export default lessonJa
