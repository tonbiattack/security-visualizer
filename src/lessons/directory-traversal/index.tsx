import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, KeyValue, Segmented, Verdict } from '../../components/controls';
import { evaluateTraversal, TRAVERSAL_EXAMPLES, type PathPolicy } from '../../lib/traversal';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

const POLICIES_JA: { value: PathPolicy; label: string; detail: string }[] = [
  { value: 'none', label: '連結のみ', detail: '基準ディレクトリ + 入力' },
  { value: 'normalize', label: '正規化 + 基準確認', detail: '.. を畳んでから確認' },
  { value: 'allowlist', label: '許可リスト', detail: '範囲 + 拡張子' },
];

const POLICIES_EN: { value: PathPolicy; label: string; detail: string }[] = [
  { value: 'none', label: 'Concatenate only', detail: 'Base directory + input' },
  { value: 'normalize', label: 'Normalize + check root', detail: 'Collapse .. then check' },
  { value: 'allowlist', label: 'Allowlist', detail: 'Range + extension' },
];

const DEMO_JA = {
  title: '読み込むファイルの解決先を比べる',
  intro:
    '同じ入力でも、パスの扱い方によって「基準ディレクトリの外」に出られるかが変わります。ファイルはすべて架空のサンプルです。',
  footnote: 'ファイルの読み込みは模擬です。実際のファイルシステムにはアクセスしません。',
  inputLabel: '読み込むファイル名',
  inputHint: '`..` や URL エンコードを含めて試せます。',
  inputAria: '読み込むファイル名',
  examplesAria: '入力例',
  policyLabel: 'パスの扱い',
  rowFull: '組み立てたパス',
  rowCanonical: '正規化したパス',
  rowFile: '解決したファイル',
  rowVisibility: '機密区分',
  notNormalized: '（正規化しない）',
  none: 'なし',
  private: '非公開（本来読めない）',
  public: '公開',
  empty: '—',
  okTitle: '読み込みを拒否しました',
  badTitle: '基準ディレクトリの外を読めています',
};

const DEMO_EN: typeof DEMO_JA = {
  title: 'Compare where a file request resolves',
  intro:
    'With the same input, how the path is handled decides whether it can leave the base directory. All files are fictional samples.',
  footnote: 'File reads are simulated. No real filesystem is accessed.',
  inputLabel: 'File name to load',
  inputHint: 'Try values containing `..` or URL encoding.',
  inputAria: 'File name to load',
  examplesAria: 'Example inputs',
  policyLabel: 'Path handling',
  rowFull: 'Assembled path',
  rowCanonical: 'Canonical path',
  rowFile: 'Resolved file',
  rowVisibility: 'Visibility',
  notNormalized: '(not normalized)',
  none: 'None',
  private: 'Private (should not be readable)',
  public: 'Public',
  empty: '—',
  okTitle: 'The read was rejected',
  badTitle: 'A file outside the base directory is readable',
};

function DirectoryTraversalDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? DEMO_EN : DEMO_JA;
  const policies = lang === 'en' ? POLICIES_EN : POLICIES_JA;
  const [policy, setPolicy] = useState<PathPolicy>('none');
  const [input, setInput] = useState('../app/config.yml');
  const result = evaluateTraversal(input, policy, lang);

  return (
    <DemoFrame title={t.title} intro={t.intro} footnote={t.footnote}>
      <div className="demo-grid">
        <Field id="traversal-input" label={t.inputLabel} hint={t.inputHint}>
          <input
            className="mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label={t.inputAria}
          />
        </Field>
        <div className="chips" aria-label={t.examplesAria}>
          {TRAVERSAL_EXAMPLES.map((example) => (
            <button
              key={example.value}
              type="button"
              className={`chip${input === example.value ? ' is-active' : ''}`}
              onClick={() => setInput(example.value)}
            >
              {lang === 'en' ? example.labelEn : example.label}
            </button>
          ))}
        </div>
        <Segmented
          label={t.policyLabel}
          value={policy}
          options={policies}
          onChange={(value) => setPolicy(value as PathPolicy)}
        />
        <div className="result-box">
          <KeyValue
            rows={[
              [t.rowFull, <code key="full">{result.fullPath}</code>],
              [t.rowCanonical, <code key="canonical">{result.canonicalPath ?? t.notNormalized}</code>],
              [t.rowFile, result.file ? <code key="file">{result.file.path}</code> : t.none],
              [
                t.rowVisibility,
                result.file?.visibility === 'private' ? t.private : result.file ? t.public : t.empty,
              ],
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
          title={result.blocked ? t.okTitle : t.badTitle}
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

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Directory traversal — when an input path escapes the base directory',
  summary:
    'Concatenating `../` onto a file name lets an attacker read configuration files and personal data outside the public directory.',
  tags: ['Path handling', 'File reads', 'Input validation', 'CWE-22'],
  overview: [
    'Directory traversal happens when a handler that takes a file name or path uses `../` (parent directory) and ends up reading or writing files outside the base directory.',
    'Even a screen built on the assumption that users only type a file name can receive arbitrary strings when the request is crafted directly. Extension checks and naive `../` stripping are bypassed by encoding and doubled separators.',
    'The fix is not to inspect the input as a string but to confirm that the resolved path stays inside the allowed range.',
  ],
  conditions: [
    'A user-supplied file name or path is used for server-side file reads or writes.',
    'A relative path is concatenated as-is, and the normalized range is not checked.',
    'Only string-level checks such as removing `../` or checking the extension are used.',
    'The process performing the read can access files outside the public directory.',
    'Error messages or response times reveal whether a file exists.',
  ],
  impact: [
    'Configuration files, credentials and customer data that were never meant to be public are read.',
    'Where writes are possible, templates or scripts can be planted and lead to code execution.',
    'Even a read-only leak gives attackers internal host names, directory layout and account names to build on.',
    'A single vulnerability can expose every stored customer record.',
  ],
  mechanism: {
    caption: 'How user input becomes a file path and resolves outside the base',
    steps: [
      { from: 'user', to: 'client', label: 'Pick a file name', detail: 'The screen only says "Download the document".' },
      { from: 'client', to: 'network', label: 'GET /download?file=report.pdf', detail: 'The request can be edited, and the input has no constraints.' },
      { from: 'network', to: 'server', label: 'The server assembles the path', detail: 'It concatenates `/var/www/files/` + `report.pdf`.' },
      { from: 'server', to: 'server', label: '`../` is resolved', detail: 'The OS treats `..` as the parent directory and moves outside the base.' },
      { from: 'server', to: 'network', label: 'A private file is returned', detail: 'Configuration or customer data comes back as a normal response.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Guess and repeat', detail: 'Error presence and response differences reveal readable paths.', tone: 'bad' },
    ],
  },
  demo: {
    Component: DirectoryTraversalDemo,
    title: 'Switch path handling and compare the readable range',
    intro: 'Concatenation only, normalization and an allowlist show how the same input resolves differently.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Concatenating the input as-is',
    code: `// Node.js (Express) example
app.get('/download', (req, res) => {
  const name = req.query.file; // e.g. "../app/config.yml"
  const filePath = path.join('/var/www/files', name);
  res.sendFile(filePath); // readable outside the base directory too
});`,
    note: '`path.join` resolves `..` but does not check the range.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Compare the resolved path with the allowed range',
    code: `const ROOT = '/var/www/files';
const ALLOWED = new Set(['readme.txt', 'guide.txt']);

app.get('/download', (req, res) => {
  const name = String(req.query.file ?? '');
  const resolved = path.resolve(ROOT, name);
  const inside = resolved === ROOT || resolved.startsWith(ROOT + path.sep);
  const allowed = ALLOWED.has(path.basename(resolved));
  if (!inside || !allowed) {
    return res.status(404).end(); // do not reveal whether it exists
  }
  res.sendFile(resolved);
});`,
    note: 'Combine the allowlist with the range check. Return 404 consistently so path existence does not leak.',
  },
  limits: [
    'How `..` and symbolic links are interpreted differs by OS and framework. You may need `realpath` to check the final target.',
    'The same problem appears when saving uploaded file names as-is (a name containing `../` writes outside the destination).',
    'Allowlists grow with operations, so they need periodic review and review at each addition.',
    'Files in this lesson are fictional samples, and no real filesystem is accessed.',
  ],
};

export default lesson;
