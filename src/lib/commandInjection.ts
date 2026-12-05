export type ArgumentMode = 'argv' | 'shell-concat' | 'shell-template';

export interface CommandResult {
  command: string;
  injectionDetected: boolean;
  executed: boolean;
  allowlistRejected: boolean;
  extraCommands: string[];
  output: string;
  explanation: string;
}

const SEPARATORS = /[;&|\n`]/;
const SUBSTITUTION = /\$\(|`/;

function simulatedOutput(command: string): { output: string; recognized: boolean } {
  const trimmed = command.trim();
  if (trimmed.startsWith('id')) {
    return { output: 'uid=33(www-data) gid=33(www-data) groups=33(www-data)', recognized: true };
  }
  if (/^cat\s+\/etc\/passwd/.test(trimmed)) {
    return {
      output: 'root:x:0:0:root:/root:/bin/sh\napp:x:1000:1000:app:/home/app:/bin/sh',
      recognized: true,
    };
  }
  if (/^curl\b/.test(trimmed)) {
    return { output: '外部ホストへデータを送信しました（模擬）。', recognized: true };
  }
  if (/^rm\b/.test(trimmed)) {
    return { output: '対象ファイルを削除しました（模擬）。', recognized: true };
  }
  if (/^ls\b/.test(trimmed)) {
    return { output: 'readme.txt  guide.txt  uploads/', recognized: true };
  }
  return { output: 'コマンドを実行しました（模擬）。', recognized: false };
}

export function evaluateCommand(input: string, mode: ArgumentMode, allowlist: boolean): CommandResult {
  if (mode === 'argv') {
    if (allowlist && !/^[A-Za-z0-9._-]+\.(png|jpg|jpeg)$/i.test(input)) {
      return {
        command: 'convert -- [入力] out.png',
        injectionDetected: false,
        executed: false,
        allowlistRejected: true,
        extraCommands: [],
        output: '許可された形式（png / jpg）ではないため、実行前に拒否しました。',
        explanation:
          'シェルを介さず引数配列で渡しているため、`;` や `$(...)` を書いても「ファイル名の一部」として扱われ、別のコマンドにはなりません。許可リストで形式も確認しています。',
      };
    }
    return {
      command: 'convert -- [入力] out.png',
      injectionDetected: false,
      executed: true,
      allowlistRejected: false,
      extraCommands: [],
      output: '画像を変換しました（模擬）。',
      explanation:
        'シェルを介さず引数配列で渡しているため、入力にメタ文字が含まれてもコマンドとして解釈されません。',
    };
  }

  const template = mode === 'shell-template';
  const command = template ? `sh -c "convert cover.png ${input} out.png"` : `convert cover.png ${input} out.png`;
  const breaks = template ? SUBSTITUTION.test(input) : SEPARATORS.test(input) || SUBSTITUTION.test(input);

  if (!breaks) {
    return {
      command,
      injectionDetected: false,
      executed: true,
      allowlistRejected: false,
      extraCommands: [],
      output: '画像を変換しました（模擬）。',
      explanation: template
        ? 'シェル文字列に埋め込んでいますが、入力にコマンド置換（$() やバッククォート）が含まれていません。'
        : '入力にシェルの区切り文字が含まれていないため、1つのコマンドとして実行されます。',
    };
  }

  const extraCommands = template
    ? [input.replace(/^.*?\$\(|\).*$/g, '').replace(/`/g, '')]
    : input.split(SEPARATORS).map((part) => part.trim()).filter(Boolean);

  const outputs = extraCommands.map((part) => simulatedOutput(part).output);
  return {
    command,
    injectionDetected: true,
    executed: true,
    allowlistRejected: false,
    extraCommands,
    output: ['画像を変換しました（模擬）。', ...outputs].join('\n'),
    explanation: template
      ? 'ダブルクォートで囲んでいても、`$()` やバッククォートはシェルが展開して実行します。'
      : '`;` や `|`、`$(...)` などでコマンドが区切られ、アプリの権限で追加のコマンドが実行されます。',
  };
}

export const COMMAND_EXAMPLES = [
  { label: '通常のファイル名', value: 'photo.png' },
  { label: 'セミコロンで追加', value: 'photo.png; id' },
  { label: 'パイプで接続', value: 'photo.png | cat /etc/passwd' },
  { label: 'コマンド置換', value: '$(id).png' },
  { label: 'バッククォート', value: '`id`.png' },
];
