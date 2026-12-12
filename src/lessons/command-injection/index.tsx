import { useState } from 'react';
import { DemoFrame } from '../../components/DemoFrame';
import { Field, KeyValue, Segmented, Switch, Verdict } from '../../components/controls';
import {
  COMMAND_EXAMPLES,
  evaluateCommand,
  type ArgumentMode,
} from '../../lib/commandInjection';
import { useShell } from '../../lib/lang';
import type { Lesson } from '../../types';

const MODES_JA: { value: ArgumentMode; label: string; detail: string }[] = [
  { value: 'argv', label: '引数配列', detail: 'execFile / spawn' },
  { value: 'shell-concat', label: 'シェル連結', detail: 'exec("cmd " + 入力)' },
  { value: 'shell-template', label: 'シェル文字列', detail: 'sh -c "..." に埋め込む' },
];

const MODES_EN: { value: ArgumentMode; label: string; detail: string }[] = [
  { value: 'argv', label: 'Argument array', detail: 'execFile / spawn' },
  { value: 'shell-concat', label: 'Shell concatenation', detail: 'exec("cmd " + input)' },
  { value: 'shell-template', label: 'Shell string', detail: 'Embed in sh -c "..."' },
];

const DEMO_JA = {
  title: '入力がコマンドの一部になるか',
  intro:
    '画像変換ツールにファイル名を渡す処理を例に、実行の組み立て方で何が変わるかを比べます。実際のコマンドは実行しません。',
  footnote: '出力はすべて模擬です。外部への通信やファイルの削除は行いません。',
  inputLabel: 'ファイル名',
  inputHint: 'セミコロン・パイプ・$() などを試せます。',
  inputAria: 'ファイル名',
  examplesAria: '入力例',
  modeLabel: 'コマンドの組み立て方',
  switchLabel: 'ファイル名を許可リストで確認する',
  switchHint: '英数字と . _ - だけを許可し、png / jpg に限定します。',
  commandLabel: '組み立てられたコマンド',
  extraLabel: '追加で実行されたコマンド',
  outputLabel: '出力（模擬）',
  okTitleRejected: '実行前に拒否されました',
  okTitleInjected: '入力の一部が別のコマンドとして実行されました',
  okTitlePlain: '入力はコマンドとして解釈されていません',
  rowInjection: '注入の検出',
  rowCount: '実行されたコマンド数',
  yes: 'あり',
  no: 'なし',
};

const DEMO_EN: typeof DEMO_JA = {
  title: 'Does the input become part of the command?',
  intro:
    'Using an image conversion step that takes a file name, compare how the command is assembled. No real command is run.',
  footnote: 'All output is simulated. Nothing is sent externally and no files are deleted.',
  inputLabel: 'File name',
  inputHint: 'Try semicolons, pipes, $() and similar.',
  inputAria: 'File name',
  examplesAria: 'Example inputs',
  modeLabel: 'How the command is assembled',
  switchLabel: 'Check the file name against an allowlist',
  switchHint: 'Allow only letters, digits, . _ - and the png / jpg extensions.',
  commandLabel: 'Assembled command',
  extraLabel: 'Extra commands that ran',
  outputLabel: 'Output (simulated)',
  okTitleRejected: 'Rejected before running',
  okTitleInjected: 'Part of the input ran as another command',
  okTitlePlain: 'The input was not interpreted as a command',
  rowInjection: 'Injection detected',
  rowCount: 'Commands executed',
  yes: 'Yes',
  no: 'No',
};

function CommandInjectionDemo() {
  const { lang } = useShell();
  const t = lang === 'en' ? DEMO_EN : DEMO_JA;
  const modes = lang === 'en' ? MODES_EN : MODES_JA;
  const [mode, setMode] = useState<ArgumentMode>('shell-concat');
  const [input, setInput] = useState('photo.png; id');
  const [allowlist, setAllowlist] = useState(false);
  const result = evaluateCommand(input, mode, allowlist, lang);

  return (
    <DemoFrame title={t.title} intro={t.intro} footnote={t.footnote}>
      <div className="demo-grid">
        <Field id="cmd-input" label={t.inputLabel} hint={t.inputHint}>
          <input
            className="mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-label={t.inputAria}
          />
        </Field>
        <div className="chips" aria-label={t.examplesAria}>
          {COMMAND_EXAMPLES.map((example) => (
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
          label={t.modeLabel}
          value={mode}
          options={modes}
          onChange={(value) => setMode(value as ArgumentMode)}
        />
        <Switch label={t.switchLabel} hint={t.switchHint} checked={allowlist} onChange={setAllowlist} />
        <div className="result-box result-box--bad">
          <p className="result-box__label">{t.commandLabel}</p>
          <pre className="mono">{result.command}</pre>
        </div>
        {result.extraCommands.length > 0 ? (
          <div className="result-box">
            <p className="result-box__label">{t.extraLabel}</p>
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
          <p className="result-box__label">{t.outputLabel}</p>
          <pre className="mono">{result.output}</pre>
        </div>
        <Verdict
          tone={result.injectionDetected || result.allowlistRejected ? 'ok' : 'bad'}
          title={
            result.allowlistRejected
              ? t.okTitleRejected
              : result.injectionDetected
                ? t.okTitleInjected
                : t.okTitlePlain
          }
        >
          <p>{result.explanation}</p>
          <KeyValue
            rows={[
              [t.rowInjection, result.injectionDetected ? t.yes : t.no],
              [t.rowCount, String(1 + result.extraCommands.length)],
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

export const lessonEn: Lesson = {
  ...lesson,
  title: 'Command injection — when input is interpreted as shell syntax',
  summary:
    'Concatenating a file name or parameter into a shell command lets `;` or `$()` run additional commands.',
  tags: ['Shell', 'Command execution', 'Argument arrays', 'CWE-78'],
  overview: [
    'Command injection happens when user input is passed as part of a shell command, letting the user run commands the developer never intended.',
    'Many steps call external commands: image conversion, PDF generation, backups, log aggregation. Even when the input is "part of a file name", it can be a separator or substitution to the shell.',
    'Prevent it by combining how the command is assembled (through a shell or as an argument array) with an allowlist for the input.',
  ],
  conditions: [
    'User input is passed to a shell-mediated execution such as `sh -c` or `exec`.',
    '`;`, `|`, `&`, `$(...)` or backticks are concatenated as-is.',
    'There is no format check or allowlist, so any string is accepted.',
    'The process running the command has more privileges than the app needs.',
    'Command output or errors return to the screen, letting the attacker confirm what happened.',
  ],
  impact: [
    'Arbitrary commands run on the server with the app’s privileges.',
    'Configuration files are read, data is sent out, and files are deleted or tampered with.',
    'Lateral movement gives the attacker a foothold on other systems in the same network.',
    'Execution is rarely logged, so by the time it is noticed the impact can be broad.',
  ],
  mechanism: {
    caption: 'How a value passed as a "file name" is evaluated as shell syntax',
    steps: [
      { from: 'user', to: 'client', label: 'Send a file name', detail: 'An upload screen that converts images.' },
      { from: 'client', to: 'network', label: 'name=photo.png; id', detail: 'A shell separator goes into the file name field.' },
      { from: 'network', to: 'server', label: 'Concatenate and run', detail: 'It builds `convert cover.png photo.png; id out.png`.' },
      { from: 'server', to: 'server', label: 'The shell sees a second command', detail: 'Everything after `;` runs as another command.', tone: 'bad' },
      { from: 'server', to: 'network', label: 'Output leaks into the response', detail: 'Stdout appears in the error page or log, confirming execution.', tone: 'bad' },
      { from: 'attacker', to: 'server', label: 'Read, send, tamper', detail: 'Swap in `cat` or `curl` to do the intended work.', tone: 'bad' },
    ],
  },
  demo: {
    Component: CommandInjectionDemo,
    title: 'Change the assembly and allowlist, compare the commands that run',
    intro: 'Argument array, shell concatenation and shell string show how the same input is interpreted.',
  },
  badCode: {
    lang: 'javascript',
    title: 'Concatenating input into a shell command string',
    code: `// Node.js example
const { exec } = require('node:child_process');

app.post('/thumbnail', (req, res) => {
  const name = req.body.name; // e.g. "photo.png; id"
  exec(\`convert cover.png \${name} out.png\`, (error, stdout) => {
    res.send(stdout);
  });
});`,
    note: '`exec` goes through a shell. Separators and substitutions in `name` are interpreted as-is.',
  },
  goodCode: {
    lang: 'javascript',
    title: 'Skip the shell and pass an argument array with an allowlist',
    code: `const { execFile } = require('node:child_process');

const NAME = /^[A-Za-z0-9._-]+\\.(png|jpg)$/;

app.post('/thumbnail', (req, res) => {
  const name = String(req.body.name ?? '');
  if (!NAME.test(name)) return res.status(400).end();

  execFile('convert', ['cover.png', name, 'out.png'], (error, stdout) => {
    if (error) return res.status(500).end(); // do not return internal details
    res.end(stdout);
  });
});`,
    note: '`execFile` does not use a shell. The input is one argument, so `;` and `$()` never become commands.',
  },
  limits: [
    'Even with an argument array, a vulnerability in the called program (such as ImageMagick) still affects you. Keep dependencies updated.',
    'When writing shell scripts yourself, be careful with `"$@"` and `eval`.',
    'The allowlist only protects the file name format, not the meaning of the path. Combine it with directory traversal defenses.',
    'This lesson runs no commands; it only shows how strings are interpreted, with simulated output.',
  ],
};

export default lesson;
