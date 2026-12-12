import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, NoteList, Segmented, Switch, Verdict } from '../../components/controls';
import { evaluateErrorResponse, type ErrorStyle } from '../../lib/errorLeak';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

const STYLES_JA: { value: ErrorStyle; label: string; detail: string }[] = [
  { value: 'verbose', label: '詳細を返す', detail: '例外をそのまま表示' },
  { value: 'generic', label: '汎用メッセージ', detail: '内部情報なし' },
  { value: 'generic-with-id', label: '汎用 + 相関 ID', detail: 'ログと突き合わせる' },
];

const STYLES_EN: { value: ErrorStyle; label: string; detail: string }[] = [
  { value: 'verbose', label: 'Detailed error', detail: 'Show the exception as it is' },
  { value: 'generic', label: 'Generic message', detail: 'No internal details' },
  { value: 'generic-with-id', label: 'Generic + request ID', detail: 'Match it in the logs' },
];

const DEMO_JA = {
  frameTitle: '同じ障害でも、返す情報で漏れるものが変わる',
  frameIntro:
    'DB 接続に失敗した場面を例に、利用者向けの応答に何を含めるかを比べます。値はすべて架空です。',
  footnote: 'サーバーの内部情報や接続文字列は架空のサンプルです。実際の設定は表示しません。',
  styleLabel: 'エラーの返し方',
  maskLabel: '接続文字列をマスクする',
  maskHint: '詳細を返す設定でも、パスワード部分だけ伏せる場合の比較用です。',
  bodyLabel: 'HTTP 500 のレスポンス本文',
  leakedLabel: '応答から読み取れる情報',
  nothing: '内部情報は含まれていません',
  guidanceLabel: '改善の方向',
  guidanceHint: '利用者には行動に必要な情報だけを返し、調査に必要な詳細は内部ログへ。',
  guidance: '相関 ID を返すと、利用者からの問い合わせに対してログを特定できます。ID 自体に内部情報を含めないことが前提です。',
};

const DEMO_EN: typeof DEMO_JA = {
  frameTitle: 'The same failure leaks different things depending on the response',
  frameIntro:
    'Using a failed database connection as an example, compare what the user-facing response includes. All values are fictional.',
  footnote: 'The internal host and connection string are fictional samples. Real configuration is never shown.',
  styleLabel: 'How errors are returned',
  maskLabel: 'Mask the connection string',
  maskHint: 'For comparison when only the password part is hidden even in the detailed response.',
  bodyLabel: 'Body of the HTTP 500 response',
  leakedLabel: 'What the response reveals',
  nothing: 'No internal details are included',
  guidanceLabel: 'Where to improve',
  guidanceHint: 'Return only what the user needs to act, and send investigation details to internal logs.',
  guidance: 'A correlation ID lets support find the log entry for a user report. The ID itself must not contain internal information.',
};

function ErrorLeakDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? DEMO_EN : DEMO_JA;
  const styles = lang === 'en' ? STYLES_EN : STYLES_JA;
  const [style, setStyle] = useState<ErrorStyle>('verbose');
  const [maskSecrets, setMaskSecrets] = useState(false);
  const result = evaluateErrorResponse(style, maskSecrets, lang);

  return (
    <DemoFrame title={t.frameTitle} intro={t.frameIntro} footnote={t.footnote}>
      <div className="demo-grid">
        <Segmented
          label={t.styleLabel}
          value={style}
          options={styles}
          onChange={(value) => setStyle(value as ErrorStyle)}
        />
        <Switch
          label={t.maskLabel}
          hint={t.maskHint}
          checked={maskSecrets}
          onChange={setMaskSecrets}
          disabled={style !== 'verbose'}
        />
        <div className="result-box result-box--bad">
          <p className="result-box__label">{t.bodyLabel}</p>
          <pre className="mono">{result.body}</pre>
        </div>
        <Verdict tone={result.safe ? 'ok' : 'bad'} title={result.summary}>
          <NoteList label={t.leakedLabel} items={result.leaked.length > 0 ? result.leaked : [t.nothing]} />
          <Field id="error-guidance" label={t.guidanceLabel} hint={t.guidanceHint}>
            <p className="muted">{t.guidance}</p>
          </Field>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const ja: Lesson = {
  slug: 'error-information-leak',
  title: 'エラーメッセージによる情報漏洩 — 失敗の説明が内部を語る',
  category: 'appsec',
  summary:
    '例外やスタックトレースをそのまま返すと、内部ホスト名・DB 構造・ソースパスが攻撃者の地図になります。',
  tags: ['エラー処理', '情報漏洩', 'ログ', 'CWE-209'],
  overview: [
    'エラーレスポンスは、開発中のデバッグには欠かせません。しかし本番環境で同じ詳細を返すと、攻撃者に内部構成を渡すことになります。',
    'スタックトレースにはファイルパスとライブラリのバージョンが、SQL エラーにはテーブル名とクエリが、接続エラーには内部ホストとポートが含まれます。これらは単独でも有用で、組み合わせると攻撃の計画が立てやすくなります。',
    '対策は「詳細を消す」ことではなく、「利用者向けの応答」と「内部の調査ログ」を分けることです。',
  ],
  conditions: [
    '例外を捕捉せず、フレームワークの既定のエラーページをそのまま返している。',
    '開発用の設定（デバッグモード）が本番で有効になっている。',
    'DB や外部 API のエラーを、利用者向けの画面にそのまま表示している。',
    'エラーの有無や文言の違いから、ファイル・アカウント・テーブルの存在を推測できる。',
    'ログに機密情報を出していない一方で、応答には出してしまっている。',
  ],
  impact: [
    '内部ホスト名・ポート・DB 名・テーブル名が露呈し、次の攻撃の対象が絞られます。',
    'ソースパスやライブラリのバージョンから、既知の脆弱性を狙われます。',
    '接続文字列や API キーが混ざっていた場合、そのまま認証情報の漏洩になります。',
    'エラーの出し分けによって、存在するアカウントやファイルを列挙されます。',
  ],
  mechanism: {
    caption: '例外の詳細が、そのまま利用者の画面に届く流れ',
    steps: [
      { from: 'user', to: 'client', label: '存在しない注文を開く', detail: 'URL の ID を書き換える、などの通常の操作。' },
      { from: 'client', to: 'server', label: 'GET /orders/9999', detail: 'サーバー側で DB への問い合わせが失敗する。' },
      { from: 'server', to: 'server', label: '例外を捕捉しない', detail: 'ORM の例外がフレームワークの既定ハンドラへ抜ける。' },
      { from: 'server', to: 'network', label: 'スタックトレースを返す', detail: 'SQL・テーブル名・内部ホスト・ソースパスが本文に載る。', tone: 'bad' },
      { from: 'network', to: 'attacker', label: '内部構成を把握', detail: 'DB の種類、テーブル名、フレームワークのバージョンを知る。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '次の攻撃へ', detail: '得られた名前を使って、SQLi や認証バイパスを試す。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'エラーの返し方を切り替えて、漏れる情報を比べる',
    intro: '詳細表示・汎用メッセージ・相関 ID 付きの3通りで、応答に含まれる情報を確認します。',
    Component: ErrorLeakDemo,
  },
  badCode: {
    title: '例外をそのまま応答に載せている',
    lang: 'javascript',
    code: `// Express の例
app.get('/orders/:id', async (req, res) => {
  try {
    const order = await db.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    res.json(order.rows);
  } catch (error) {
    res.status(500).send(error.stack); // 内部情報がそのまま出る
  }
});`,
    note: 'スタックには接続先やソースパスが含まれます。開発中は便利でも、本番では攻撃の材料になります。',
  },
  goodCode: {
    title: '利用者向けの応答と内部ログを分ける',
    lang: 'javascript',
    code: `app.get('/orders/:id', async (req, res) => {
  const requestId = crypto.randomUUID();
  try {
    const order = await db.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    res.json(order.rows);
  } catch (error) {
    logger.error({ requestId, error }); // 詳細は内部ログだけに
    res.status(500).json({
      message: '処理を完了できませんでした。時間をおいて再度お試しください。',
      requestId, // 問い合わせ時にログと突き合わせる
    });
  }
});`,
    note: '相関 ID は内部情報を含めないランダム値にします。404 と 403 の使い分けも、存在を漏らさない範囲で設計します。',
  },
  limits: [
    'エラーをすべて同じ文言にすると、利用者が原因を理解できず問い合わせが増えます。入力不備は具体的に、内部障害は汎用に分けます。',
    '応答時間の差やステータスコードの違いから、存在を推測される経路は残ります（タイミング攻撃）。',
    'ログ側に機密情報を出さない管理も必要です。マスキングと保存期間を決めます。',
    'この教材の応答は模擬で、実際のサーバーや DB には接続しません。',
  ],
  references: [
    { title: 'Error Handling Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html', source: 'OWASP' },
    { title: 'CWE-209: Generation of Error Message Containing Sensitive Information', url: 'https://cwe.mitre.org/data/definitions/209.html', source: 'その他' },
    { title: 'Improper Error Handling', url: 'https://owasp.org/www-community/Improper_Error_Handling', source: 'OWASP' },
  ],
  related: ['sql-injection', 'xss'],
  issue: 18,
  minutes: 10,
};

export const lessonEn: Lesson = {
  ...ja,
  title: 'Information leaks through error messages — when failure explains the internals',
  summary:
    'Returning exceptions and stack traces as they are turns internal host names, database structure and source paths into a map for attackers.',
  tags: ['Error handling', 'Information leak', 'Logging', 'CWE-209'],
  overview: [
    'Error responses are essential while debugging. Returning the same detail in production hands the internal design to an attacker.',
    'A stack trace contains file paths and library versions, a SQL error contains table names and queries, and a connection error contains the internal host and port. Each is useful on its own, and together they make an attack easier to plan.',
    'The fix is not to hide every detail but to separate the user-facing response from the internal investigation log.',
  ],
  conditions: [
    'Exceptions are not caught, and the framework default error page is returned as it is.',
    'Development settings (debug mode) are enabled in production.',
    'Errors from the database or external APIs are shown directly on the user-facing screen.',
    'The presence or wording of errors lets someone infer that a file, account or table exists.',
    'Secrets are kept out of logs but are still included in the response.',
  ],
  impact: [
    'Internal host names, ports, database names and table names are exposed, narrowing the next target.',
    'Source paths and library versions point to known vulnerabilities to try.',
    'If a connection string or API key is included, credentials leak as they are.',
    'Different error responses let someone enumerate existing accounts and files.',
  ],
  mechanism: {
    caption: 'How exception details reach the user screen',
    steps: [
      { from: 'user', to: 'client', label: 'Open a missing order', detail: 'An ordinary action such as editing the ID in the URL.' },
      { from: 'client', to: 'server', label: 'GET /orders/9999', detail: 'The database query fails on the server.' },
      { from: 'server', to: 'server', label: 'Exception not caught', detail: 'The ORM exception escapes to the framework default handler.' },
      { from: 'server', to: 'network', label: 'Return the stack trace', detail: 'SQL, table name, internal host and source path appear in the body.', tone: 'bad' },
      { from: 'network', to: 'attacker', label: 'Read the internals', detail: 'Learn the database type, table name and framework version.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Next attack', detail: 'Use the names to try SQL injection or authentication bypass.', tone: 'bad' },
    ],
  },
  demo: {
    Component: ErrorLeakDemo,
    title: 'Switch how errors are returned and compare what leaks',
    intro: 'Compare the detailed response, a generic message and a generic message with a correlation ID.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Putting the exception in the response as it is',
    code: `// Express example
app.get('/orders/:id', async (req, res) => {
  try {
    const order = await db.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    res.json(order.rows);
  } catch (error) {
    res.status(500).send(error.stack); // internal details go out
  }
});`,
    note: 'A stack trace contains the connection target and source paths. Convenient in development, attack material in production.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Separate the user response from the internal log',
    code: `app.get('/orders/:id', async (req, res) => {
  const requestId = crypto.randomUUID();
  try {
    const order = await db.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    res.json(order.rows);
  } catch (error) {
    logger.error({ requestId, error }); // details stay in internal logs
    res.status(500).json({
      message: 'We could not complete the request. Please try again later.',
      requestId, // match it with the log when the user asks
    });
  }
});`,
    note: 'The correlation ID must be a random value with no internal information. Design 404 versus 403 so the difference does not reveal existence.',
  },
  limits: [
    'Making every error identical leaves users unable to understand the cause and increases support requests. Be specific for input errors and generic for internal failures.',
    'Differences in response time or status code still allow inference (timing attacks).',
    'Logs also need care. Decide what to mask and how long to keep.',
    'The responses in this lesson are simulated; no real server or database is contacted.',
  ],
};


export default ja;
