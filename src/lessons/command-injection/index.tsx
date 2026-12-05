import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import {
  COMMAND_EXAMPLES,
  evaluateCommand,
  type ArgumentMode,
} from '../../lib/commandInjection';
import type { Lesson } from '../../types';

const MODES: { value: ArgumentMode; label: string; detail: string }[] = [
  { value: 'argv', label: '引数配列', detail: 'execFile / spawn' },
  { value: 'shell-concat', label: 'シェル連結', detail: 'exec("cmd " + 入力)' },
  { value: 'shell-template', label: 'シェル文字列', detail: 'sh -c "..." に埋め込む' },
];

function CommandInjectionDemo() {
  const [mode, setMode] = useState<ArgumentMode>('shell-concat');
  const [input, setInput] = useState('photo.png; id');
  const [allowlist, setAllowlist] = useState(false);
  const result = evaluateCommand(input, mode, allowlist);

  return (
    <DemoFrame
      title="入力がコマンドの一部になるか"
      intro="画像変換ツールにファイル名を渡す処理を例に、実行の組み立て方で何が変わるかを比べます。実際のコマンドは実行しません。"
      footnote="出力はすべて模擬です。外部への通信やファイルの削除は行いません。"
    >
      <div className="demo-grid">
        <Field id="cmd-input" label="ファイル名" hint="セミコロン・パイプ・$() などを試せます。">
          <input
            className="mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label="ファイル名"
          />
        </Field>
        <div className="chips" aria-label="入力例">
          {COMMAND_EXAMPLES.map((example) => (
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
          label="コマンドの組み立て方"
          value={mode}
          options={MODES}
          onChange={(value) => setMode(value as ArgumentMode)}
        />
        <Switch
          label="ファイル名を許可リストで確認する"
          hint="英数字と . _ - だけを許可し、png / jpg に限定します。"
          checked={allowlist}
          onChange={setAllowlist}
        />
        <div className="result-box result-box--bad">
          <p className="result-box__label">組み立てられたコマンド</p>
          <pre className="mono">{result.command}</pre>
        </div>
        {result.extraCommands.length > 0 ? (
          <div className="result-box">
            <p className="result-box__label">追加で実行されたコマンド</p>
            <ul className="steps-inline">
              {result.extraCommands.map((command, index) => (
                <li key={`${command}-${index}`}>
                  <code>{command}</code>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="result-box">
          <p className="result-box__label">出力（模擬）</p>
          <pre className="mono">{result.output}</pre>
        </div>
        <Verdict
          tone={result.injectionDetected || result.allowlistRejected ? 'ok' : 'bad'}
          title={
            result.allowlistRejected
              ? '実行前に拒否されました'
              : result.injectionDetected
                ? '入力の一部が別のコマンドとして実行されました'
                : '入力はコマンドとして解釈されていません'
          }
        >
          <p>{result.explanation}</p>
          <KeyValue
            rows={[
              ['注入の検出', result.injectionDetected ? 'あり' : 'なし'],
              ['実行されたコマンド数', String(1 + result.extraCommands.length)],
            ]}
          />
        </Verdict>
      </div>
    </DemoFrame>
  );
}

const lesson: Lesson = {
  slug: 'command-injection',
  title: 'コマンドインジェクション — 入力がシェルの構文として解釈される',
  category: 'appsec',
  summary:
    'ファイル名やパラメータをシェルコマンドに連結すると、`;` や `$()` で追加のコマンドを実行されます。',
  tags: ['シェル', 'コマンド実行', '引数配列', 'CWE-78'],
  overview: [
    'コマンドインジェクションは、利用者の入力をシェルコマンドの一部として渡すことで、開発者が意図していないコマンドを実行させられる問題です。',
    '画像変換・PDF 生成・バックアップ・ログ集計など、外部コマンドを呼び出す処理は多くあります。入力が「ファイル名の一部」であっても、シェルにとっては区切り文字や置換の構文になり得ます。',
    '実行の組み立て方（シェルを介するか、引数配列で渡すか）と、入力の許可リストを組み合わせて防ぎます。',
  ],
  conditions: [
    '利用者の入力を、`sh -c` や `exec` などシェルを介する実行に渡している。',
    '入力に `;` `|` `&` `$(...)` バッククォートなどが含まれていても、そのまま連結している。',
    'ファイル名の形式確認や許可リストが無く、任意の文字列を受け付ける。',
    'コマンドを実行するプロセスが、アプリの実行に必要な以上の権限を持っている。',
    '実行結果やエラーが画面に返り、何が起きたかを攻撃者が確認できる。',
  ],
  impact: [
    'サーバー上で任意のコマンドが、アプリの権限で実行されます。',
    '設定ファイルの読み取り、データの外部送信、ファイルの削除・改ざんが行われます。',
    '横展開によって、同じネットワーク上の他のシステムへ到達する足がかりになります。',
    '実行ログが残りにくく、気付いたときには広範囲が影響を受けていることがあります。',
  ],
  mechanism: {
    caption: '「ファイル名」として渡した入力が、シェルの構文として評価される流れ',
    steps: [
      { from: 'user', to: 'client', label: 'ファイル名を送る', detail: 'アップロード画面から画像を変換する操作。' },
      { from: 'client', to: 'network', label: 'name=photo.png; id', detail: 'ファイル名の欄にシェルの区切り文字を入れる。' },
      { from: 'network', to: 'server', label: '文字列を連結して実行', detail: '`convert cover.png photo.png; id out.png` を組み立てる。' },
      { from: 'server', to: 'server', label: 'シェルが2つ目のコマンドを解釈', detail: '`;` の後ろが別のコマンドとして実行される。', tone: 'bad' },
      { from: 'server', to: 'network', label: '結果が応答に混ざる', detail: '標準出力がエラー画面やログに現れ、実行できたことが分かる。', tone: 'bad' },
      { from: 'attacker', to: 'server', label: '読み取り・送信・改ざんへ', detail: '`cat` や `curl` に置き換えて、目的の操作を行う。', tone: 'bad' },
    ],
  },
  demo: {
    title: '組み立て方と許可リストを変えて、実行されるコマンドを比べる',
    intro: '引数配列・シェル連結・シェル文字列の3通りで、同じ入力がどう解釈されるかを確認します。',
    Component: CommandInjectionDemo,
  },
  badCode: {
    title: '入力をシェルのコマンド文字列に連結している',
    lang: 'javascript',
    code: `// Node.js の例
const { exec } = require('node:child_process');

app.post('/thumbnail', (req, res) => {
  const name = req.body.name; // 例: "photo.png; id"
  exec(\`convert cover.png \${name} out.png\`, (error, stdout) => {
    res.send(stdout);
  });
});`,
    note: '`exec` はシェルを介します。`name` に区切り文字や置換が含まれると、そのまま解釈されます。',
  },
  goodCode: {
    title: 'シェルを介さず、引数配列と許可リストで渡す',
    lang: 'javascript',
    code: `const { execFile } = require('node:child_process');

const NAME = /^[A-Za-z0-9._-]+\\.(png|jpg)$/;

app.post('/thumbnail', (req, res) => {
  const name = String(req.body.name ?? '');
  if (!NAME.test(name)) return res.status(400).end();

  execFile('convert', ['cover.png', name, 'out.png'], (error, stdout) => {
    if (error) return res.status(500).end(); // 内部の詳細は返さない
    res.end(stdout);
  });
});`,
    note: '`execFile` はシェルを介しません。入力は「1つの引数」として渡り、`;` や `$()` はコマンドになりません。',
  },
  limits: [
    '引数配列でも、渡した先のプログラム（ImageMagick など）自体に脆弱性があれば影響を受けます。依存の更新が必要です。',
    'シェルスクリプトを自分で書く場合、`"$@"` の扱いや `eval` の使用に注意が必要です。',
    '許可リストはファイル名の形式だけを守るもので、パスの意味までは保証しません。ディレクトリトラバーサルと併せて対策します。',
    'この教材はコマンドを実行せず、文字列の解釈と模擬出力だけを表示します。',
  ],
  references: [
    { title: 'OS Command Injection', url: 'https://owasp.org/www-community/attacks/Command_Injection', source: 'OWASP' },
    { title: 'CWE-78: OS Command Injection', url: 'https://cwe.mitre.org/data/definitions/78.html', source: 'その他' },
    { title: 'child_process.execFile()', url: 'https://nodejs.org/api/child_process.html#child_processexecfilefile-args-options-callback', source: 'その他' },
    { title: 'OS Command Injection Defense Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html', source: 'OWASP' },
  ],
  related: ['directory-traversal', 'sql-injection'],
  issue: 17,
  minutes: 11,
};

export default lesson;

