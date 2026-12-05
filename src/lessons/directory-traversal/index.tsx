import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, KeyValue, Segmented, Verdict } from '../../components/controls';
import { evaluateTraversal, TRAVERSAL_EXAMPLES, type PathPolicy } from '../../lib/traversal';
import type { Lesson } from '../../types';

const POLICIES: { value: PathPolicy; label: string; detail: string }[] = [
  { value: 'none', label: '連結のみ', detail: '基準ディレクトリ + 入力' },
  { value: 'normalize', label: '正規化 + 基準確認', detail: '.. を畳んでから確認' },
  { value: 'allowlist', label: '許可リスト', detail: '範囲 + 拡張子' },
];

function DirectoryTraversalDemo() {
  const [policy, setPolicy] = useState<PathPolicy>('none');
  const [input, setInput] = useState('../app/config.yml');
  const result = evaluateTraversal(input, policy);

  return (
    <DemoFrame
      title="読み込むファイルの解決先を比べる"
      intro="同じ入力でも、パスの扱い方によって「基準ディレクトリの外」に出られるかが変わります。ファイルはすべて架空のサンプルです。"
      footnote="ファイルの読み込みは模擬です。実際のファイルシステムにはアクセスしません。"
    >
      <div className="demo-grid">
        <Field id="traversal-input" label="読み込むファイル名" hint="`..` や URL エンコードを含めて試せます。">
          <input
            className="mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="読み込むファイル名"
          />
        </Field>
        <div className="chips" aria-label="入力例">
          {TRAVERSAL_EXAMPLES.map((example) => (
            <button
              key={example.value}
              type="button"
              className={`chip${input === example.value ? ' is-active' : ''}`}
              onClick={() => setInput(example.value)}
            >
              {example.label}
            </button>
          ))}
        </div>
        <Segmented
          label="パスの扱い"
          value={policy}
          options={POLICIES}
          onChange={(value) => setPolicy(value as PathPolicy)}
        />
        <div className="result-box">
          <KeyValue
            rows={[
              ['組み立てたパス', <code key="full">{result.fullPath}</code>],
              ['正規化したパス', <code key="canonical">{result.canonicalPath ?? '（正規化しない）'}</code>],
              ['解決したファイル', result.file ? <code key="file">{result.file.path}</code> : 'なし'],
              ['機密区分', result.file?.visibility === 'private' ? '非公開（本来読めない）' : result.file ? '公開' : '—'],
            ]}
          />
        </div>
        {result.file ? (
          <div className="browser">
            <div className="browser__bar">
              <span className="browser__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="browser__url">{result.file.path}</span>
            </div>
            <pre className="browser__page mono">{result.file.content}</pre>
          </div>
        ) : null}
        <Verdict
          tone={result.blocked ? (result.blockedBy === 'normalization' || result.blockedBy === 'allowlist' ? 'ok' : 'warn') : 'bad'}
          title={result.blocked ? '読み込みを拒否しました' : '基準ディレクトリの外を読めています'}
        >
          <p>{result.explanation}</p>
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
  slug: 'directory-traversal',
  title: 'ディレクトリトラバーサル — 入力したパスが基準の外へ出る',
  category: 'appsec',
  summary:
    'ファイル名の入力に `../` を連結すると、公開ディレクトリの外にある設定ファイルや個人情報を読めてしまいます。',
  tags: ['パス操作', 'ファイル読み込み', '入力検証', 'CWE-22'],
  overview: [
    'ディレクトリトラバーサルは、ファイル名やパスを受け取る処理で、`../`（親ディレクトリ）などの指定によって基準ディレクトリの外にあるファイルを読み書きしてしまう問題です。',
    '「ユーザーはファイル名だけを入力する」という前提で作られた画面でも、リクエストを直接組み立てれば任意の文字列を渡せます。拡張子の確認や `../` の単純な置換だけでは、エンコードや重複した区切り文字で回避されることがあります。',
    '対策の中心は、入力を文字列として検査することではなく、解決後のパスが許可された範囲に収まっていることを確認することです。',
  ],
  conditions: [
    '利用者が指定したファイル名やパスを、サーバー側のファイル読み込み・書き込みに使っている。',
    '基準ディレクトリからの相対パスをそのまま連結し、正規化後の範囲を確認していない。',
    '`../` の除去や拡張子チェックなど、文字列レベルの検査だけに頼っている。',
    '読み込み処理を実行するプロセスが、公開ディレクトリ以外のファイルにもアクセスできる権限を持っている。',
    'エラーメッセージや応答時間から、ファイルの存在を推測できる。',
  ],
  impact: [
    '設定ファイル・認証情報・顧客データなど、公開を想定していないファイルが読まれます。',
    '書き込みが可能な箇所では、テンプレートやスクリプトを設置してコード実行につながることがあります。',
    '読み取りだけであっても、内部のホスト名・ディレクトリ構成・アカウント名が攻撃の足がかりになります。',
    '1件の脆弱性でも、保存されている全顧客の情報が対象になり得ます。',
  ],
  mechanism: {
    caption: '利用者の入力が、そのままファイルパスとして解決される流れ',
    steps: [
      { from: 'user', to: 'client', label: 'ファイル名を指定', detail: '画面には「資料をダウンロード」とだけ表示されている。' },
      { from: 'client', to: 'network', label: 'GET /download?file=report.pdf', detail: 'リクエストは改ざんでき、画面の入力欄に制約はない。' },
      { from: 'network', to: 'server', label: 'サーバーがパスを組み立てる', detail: '`/var/www/files/` + `report.pdf` のように連結する。' },
      { from: 'server', to: 'server', label: '`../` が解決される', detail: 'OS は `..` を親ディレクトリとして解釈し、基準の外へ移動する。' },
      { from: 'server', to: 'network', label: '非公開ファイルを返す', detail: '設定ファイルや顧客データが、正規の応答として返る。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '存在を推測して繰り返す', detail: 'エラーの有無や応答の違いから、読めるパスを探す。', tone: 'bad' },
    ],
  },
  demo: {
    title: 'パスの解決方法を切り替えて、読める範囲を比べる',
    intro: '連結のみ・正規化・許可リストの3通りで、同じ入力の解決先がどう変わるかを確認します。',
    Component: DirectoryTraversalDemo,
  },
  badCode: {
    title: '入力をそのまま連結している',
    lang: 'javascript',
    code: `// Node.js（Express）の例
app.get('/download', (req, res) => {
  const name = req.query.file; // 例: "../app/config.yml"
  const filePath = path.join('/var/www/files', name);
  res.sendFile(filePath); // 基準ディレクトリの外でも読めてしまう
});`,
    note: '`path.join` は `..` を解決しますが、範囲は確認しません。',
  },
  goodCode: {
    title: '解決後のパスを許可範囲と照合する',
    lang: 'javascript',
    code: `const ROOT = '/var/www/files';
const ALLOWED = new Set(['readme.txt', 'guide.txt']);

app.get('/download', (req, res) => {
  const name = String(req.query.file ?? '');
  const resolved = path.resolve(ROOT, name);
  const inside = resolved === ROOT || resolved.startsWith(ROOT + path.sep);
  const allowed = ALLOWED.has(path.basename(resolved));
  if (!inside || !allowed) {
    return res.status(404).end(); // 存在の有無は返さない
  }
  res.sendFile(resolved);
});`,
    note: '許可リストと範囲確認を併用します。エラーは 404 に揃え、パスの存在を漏らしません。',
  },
  limits: [
    'OS やフレームワークによって `..` の解釈、シンボリックリンクの扱いが異なります。`realpath` で最終的な実体を確認する必要がある場合もあります。',
    'アップロードされたファイル名をそのまま保存する処理にも、同じ問題が現れます（`../` を含む名前で保存先の外に書く）。',
    '許可リストは運用で増えるため、定期的な見直しと、追加時のレビューが必要です。',
    'この教材のファイルは架空のサンプルで、実際のファイルシステムにはアクセスしません。',
  ],
  references: [
    { title: 'Path Traversal', url: 'https://owasp.org/www-community/attacks/Path_Traversal', source: 'OWASP' },
    { title: 'CWE-22: Improper Limitation of a Pathname to a Restricted Directory', url: 'https://cwe.mitre.org/data/definitions/22.html', source: 'その他' },
    { title: 'path.resolve()', url: 'https://nodejs.org/api/path.html#pathresolvepaths', source: 'その他' },
    { title: 'File Upload Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['sql-injection', 'ssrf'],
  issue: 16,
  minutes: 11,
};

export default lesson;

