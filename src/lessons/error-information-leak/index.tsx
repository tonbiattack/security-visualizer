import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, NoteList, Segmented, Switch, Verdict } from '../../components/controls';
import { evaluateErrorResponse, type ErrorStyle } from '../../lib/errorLeak';
import type { Lesson } from '../../types';

const STYLES: { value: ErrorStyle; label: string; detail: string }[] = [
  { value: 'verbose', label: '詳細を返す', detail: '例外をそのまま表示' },
  { value: 'generic', label: '汎用メッセージ', detail: '内部情報なし' },
  { value: 'generic-with-id', label: '汎用 + 相関 ID', detail: 'ログと突き合わせる' },
];

function ErrorLeakDemo() {
  const [style, setStyle] = useState<ErrorStyle>('verbose');
  const [maskSecrets, setMaskSecrets] = useState(false);
  const result = evaluateErrorResponse(style, maskSecrets);

  return (
    <DemoFrame
      title="同じ障害でも、返す情報で漏れるものが変わる"
      intro="DB 接続に失敗した場面を例に、利用者向けの応答に何を含めるかを比べます。値はすべて架空です。"
      footnote="サーバーの内部情報や接続文字列は架空のサンプルです。実際の設定は表示しません。"
    >
      <div className="demo-grid">
        <Segmented
          label="エラーの返し方"
          value={style}
          options={STYLES}
          onChange={(value) => setStyle(value as ErrorStyle)}
        />
        <Switch
          label="接続文字列をマスクする"
          hint="詳細を返す設定でも、パスワード部分だけ伏せる場合の比較用です。"
          checked={maskSecrets}
          onChange={setMaskSecrets}
          disabled={style !== 'verbose'}
        />
        <div className="result-box result-box--bad">
          <p className="result-box__label">HTTP 500 のレスポンス本文</p>
          <pre className="mono">{result.body}</pre>
        </div>
        <Verdict tone={result.safe ? 'ok' : 'bad'} title={result.summary}>
          <NoteList label="応答から読み取れる情報" items={result.leaked.length > 0 ? result.leaked : ['内部情報は含まれていません']} />
          <Field id="error-guidance" label="改善の方向" hint="利用者には行動に必要な情報だけを返し、調査に必要な詳細は内部ログへ。">
            <p className="muted">
              相関 ID を返すと、利用者からの問い合わせに対してログを特定できます。ID 自体に内部情報を含めないことが前提です。
            </p>
          </Field>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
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

export default lesson;

