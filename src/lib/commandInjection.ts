export type ArgumentMode = 'argv' | 'shell-concat' | 'shell-template';
export type Lang = 'ja' | 'en';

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

function simulatedOutput(command: string, lang: Lang): { output: string; recognized: boolean } {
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
    return {
      output: lang === 'en' ? 'Data was sent to an external host (simulated).' : '外部ホストへデータを送信しました（模擬）。',
      recognized: true,
    };
  }
  if (/^rm\b/.test(trimmed)) {
    return {
      output: lang === 'en' ? 'The target files were deleted (simulated).' : '対象ファイルを削除しました（模擬）。',
      recognized: true,
    };
  }
  if (/^ls\b/.test(trimmed)) {
    return { output: 'readme.txt  guide.txt  uploads/', recognized: true };
  }
  return {
    output: lang === 'en' ? 'The command ran (simulated).' : 'コマンドを実行しました（模擬）。',
    recognized: false,
  };
}

function t(lang: Lang, ja: string, en: string): string {
  return lang === 'en' ? en : ja;
}

export function evaluateCommand(
  input: string,
  mode: ArgumentMode,
  allowlist: boolean,
  lang: Lang = 'ja',
): CommandResult {
  const converted = t(lang, '画像を変換しました（模擬）。', 'The image was converted (simulated).');

  if (mode === 'argv') {
    if (allowlist && !/^[A-Za-z0-9._-]+\.(png|jpg|jpeg)$/i.test(input)) {
      return {
        command: 'convert -- [input] out.png',
        injectionDetected: false,
        executed: false,
        allowlistRejected: true,
        extraCommands: [],
        output: t(
          lang,
          '許可された形式（png / jpg）ではないため、実行前に拒否しました。',
          'Rejected before running because the format is not allowed (png / jpg).',
        ),
        explanation: t(
          lang,
          'シェルを介さず引数配列で渡しているため、`;` や `$(...)` を書いても「ファイル名の一部」として扱われ、別のコマンドにはなりません。許可リストで形式も確認しています。',
          'The value is passed as an argument array without a shell, so `;` or `$(...)` stays part of the file name and never becomes a command. The allowlist also checks the format.',
        ),
      };
    }
    return {
      command: 'convert -- [input] out.png',
      injectionDetected: false,
      executed: true,
      allowlistRejected: false,
      extraCommands: [],
      output: converted,
      explanation: t(
        lang,
        'シェルを介さず引数配列で渡しているため、入力にメタ文字が含まれてもコマンドとして解釈されません。',
        'The value is passed as an argument array without a shell, so metacharacters in the input are never interpreted as commands.',
      ),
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
      output: converted,
      explanation: template
        ? t(
            lang,
            'シェル文字列に埋め込んでいますが、入力にコマンド置換（$() やバッククォート）が含まれていません。',
            'The value is embedded in a shell string, but it contains no command substitution ($() or backticks).',
          )
        : t(
            lang,
            '入力にシェルの区切り文字が含まれていないため、1つのコマンドとして実行されます。',
            'The input contains no shell separators, so it runs as a single command.',
          ),
    };
  }

  const extraCommands = template
    ? [input.replace(/^.*?\$\(|\).*$/g, '').replace(/`/g, '')]
    : input.split(SEPARATORS).map((part) => part.trim()).filter(Boolean);

  const outputs = extraCommands.map((part) => simulatedOutput(part, lang).output);
  return {
    command,
    injectionDetected: true,
    executed: true,
    allowlistRejected: false,
    extraCommands,
    output: [converted, ...outputs].join('\n'),
    explanation: template
      ? t(
          lang,
          'ダブルクォートで囲んでいても、`$()` やバッククォートはシェルが展開して実行します。',
          'Even inside double quotes, the shell expands and runs `$()` and backticks.',
        )
      : t(
          lang,
          '`;` や `|`、`$(...)` などでコマンドが区切られ、アプリの権限で追加のコマンドが実行されます。',
          '`;`, `|`, `$(...)` and similar split the command, and the extra commands run with the app’s privileges.',
        ),
  };
}

export const COMMAND_EXAMPLES = [
  { label: '通常のファイル名', labelEn: 'A normal file name', value: 'photo.png' },
  { label: 'セミコロンで追加', labelEn: 'Append with a semicolon', value: 'photo.png; id' },
  { label: 'パイプで接続', labelEn: 'Pipe into another command', value: 'photo.png | cat /etc/passwd' },
  { label: 'コマンド置換', labelEn: 'Command substitution', value: '$(id).png' },
  { label: 'バッククォート', labelEn: 'Backticks', value: '`id`.png' },
];
