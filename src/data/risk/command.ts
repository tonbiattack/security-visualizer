import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const command: RiskTopic = {
  id: 'command',
  title: 'コマンドインジェクション',
  titleEn: 'Command injection',
  subtitle: 'シェルを介する実行と入力の許可リストから、追加コマンドの実行可否を確認します。',
  subtitleEn: 'Check whether extra commands can run, based on shell invocation and input allowlists.',
  lessonSlug: 'command-injection',
  lessonTitle: 'コマンドインジェクション',
  lessonTitleEn: 'Command injection',
  questions: [
    EXPOSURE,
    {
      id: 'inputToShell',
      label: '入力がシェルを介するコマンド実行に渡りますか',
      hint: '`exec` や `sh -c` など、シェルが構文を解釈する実行。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'argv',
      label: 'シェルを介さず引数配列で渡していますか',
      hint: '`execFile` / `spawn` で、入力は1つの引数として渡す。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'allowlist',
      label: '入力の形式を許可リストで確認していますか',
      hint: 'ファイル名の文字種・拡張子を限定する。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'leastPrivilege',
      label: '実行プロセスの権限は最小限ですか',
      hint: 'アプリの権限で、設定ファイルの読み取りや外部送信ができないか。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'waf',
      label: 'WAF や監視がありますか',
      hint: '既知の区切り文字の検知には役立ちますが、回避され得ます。',
      kind: 'yes-no-unknown',
    },
  ],
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'inputToShell',
      label: 'Does input reach a command run through a shell?',
      hint: 'Anything where the shell parses syntax, such as `exec` or `sh -c`.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'argv',
      label: 'Do you pass input as an argument array without a shell?',
      hint: 'Using `execFile` / `spawn` so input stays a single argument.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'allowlist',
      label: 'Do you validate input against an allowlist?',
      hint: 'Restrict the characters and extension of file names.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'leastPrivilege',
      label: 'Does the process run with minimal privileges?',
      hint: 'Whether the app\'s privileges allow reading config files or reaching out.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'waf',
      label: 'Do you have a WAF or monitoring?',
      hint: 'Helps detect known separators, but can be bypassed.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const shell = answerOf(answers, 'inputToShell');
    const argv = answerOf(answers, 'argv');
    const allowlist = answerOf(answers, 'allowlist');
    const least = answerOf(answers, 'leastPrivilege');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = ['inputToShell', 'argv', 'allowlist', 'leastPrivilege'];
    const labels = [
      t('シェル経由', 'shell invocation'),
      t('引数配列', 'argument array'),
      t('許可リスト', 'allowlist'),
      t('最小権限', 'least privilege'),
    ];
    const basis = t(BASIS, BASIS_EN);
    const wafNote = waf
      ? t(
          'WAF の区切り文字検知は、引用やエンコードの工夫で回避され得ます。根本対策の代わりにはなりません。',
          'Separator detection in a WAF is bypassable with quoting or encoding. It is no substitute for the real fix.',
        )
      : '';

    if (no(shell)) {
      return {
        level: 'likely-na',
        title: t('入力がシェルの構文として解釈されていません', 'Input is not interpreted as shell syntax'),
        reasons: [
          t(
            'コマンドはシェルを介さず実行されているか、入力がコマンドの引数になっていません。',
            'Commands either run without a shell or input never becomes an argument.',
          ),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('将来、外部コマンドを追加する予定がないか。', 'Whether external commands are planned later.')],
        mitigations: [t('コマンド実行が必要な場合は、引数配列と許可リストを使う。', 'If commands are needed, use an argument array and an allowlist.')],
        residualRisk: t('実行するプログラム自体の脆弱性は残ります。', 'Vulnerabilities in the invoked program remain.'),
        basis,
      };
    }

    if (yes(shell) && no(argv) && no(allowlist)) {
      return {
        level: 'fix-now',
        title: t('`;` や `$()` で追加のコマンドを実行できる構成です', '`;` and `$()` can run additional commands'),
        reasons: [
          t('入力がシェルを介する実行に渡り、引用も許可リストもありません。', 'Input reaches a shell invocation with neither quoting nor an allowlist.'),
          t('`;` `|` `$()` バッククォートなどで、別のコマンドが実行されます。', 'Separators, pipes, `$()` or backticks run a different command.'),
          yes(least) ? '' : t('実行プロセスの権限が広く、読み取り・送信・削除まで及びます。', 'The process has broad privileges: reads, outbound traffic and deletes follow.'),
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers, lang),
          t('攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。', 'Assumes an attacker can send hand-built parameters.'),
        ],
        nextChecks: [
          t('コマンドを組み立てている箇所を列挙する。', 'Enumerate every place commands are built.'),
          t('実行プロセスの権限と、外部コマンドの必要性を確認する。', 'Check the process privileges and whether the command is needed at all.'),
        ],
        mitigations: [
          t('シェルを介さず、引数配列（`execFile` / `spawn`）で渡す。', 'Avoid the shell and pass an argument array (`execFile` / `spawn`).'),
          t('入力は許可リストで形式を限定する。', 'Constrain input with an allowlist.'),
          t('実行プロセスの権限を最小化する。', 'Minimize the process privileges.'),
        ],
        residualRisk: t('引数配列でも、実行するプログラムの脆弱性は残ります。', 'Even with an argument array, the invoked program may be vulnerable.'),
        basis,
      };
    }

    if (yes(shell) && yes(argv)) {
      return {
        level: 'recommended',
        title: t('シェル経由の実行指定と、引数配列の回答が混在しています', 'Answers conflict: shell invocation and argument arrays'),
        reasons: [
          t('「シェルを介する」と「引数配列で渡す」が同時に「はい」になっています。', 'You answered yes to both running through a shell and passing an argument array.'),
          t('実行箇所ごとに方式が異なる可能性があり、シェル経由の箇所は注入が成立します。', 'Call sites may differ; the shell-based ones are injectable.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('実行箇所ごとに、`exec` か `execFile` かを確認する。', 'Check per call site whether it uses `exec` or `execFile`.')],
        mitigations: [t('シェル経由の実行を引数配列へ置き換える。', 'Replace shell invocations with argument arrays.')],
        residualRisk: t('置き換え漏れの箇所が残ると、同じ問題が続きます。', 'Any missed call site keeps the same flaw.'),
        basis,
      };
    }

    if (yes(shell) && no(argv) && yes(allowlist)) {
      return {
        level: 'recommended',
        title: t('許可リストはありますが、シェル経由の実行が残っています', 'An allowlist exists, but the shell invocation remains'),
        reasons: [
          t('入力の形式は許可リストで確認していますが、シェルを介する実行です。', 'Input is allowlisted, but the command still runs through a shell.'),
          t('許可リストの検証をすり抜ける入力や、実行するプログラム側の解釈で注入が成立し得ます。', 'Inputs that slip past the allowlist, or interpretation inside the invoked program, can still inject.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('引数配列へ置き換えられるか。', 'Whether an argument array is feasible.'),
          t('許可リストの検証が実行の直前か。', 'Whether validation happens immediately before execution.'),
        ],
        mitigations: [t('シェルを介さない実行に変更し、許可リストと併用する。', 'Move to a non-shell invocation and keep the allowlist.')],
        residualRisk: t('シェル経由である限り、入力の解釈に依存するリスクが残ります。', 'As long as a shell parses input, interpretation risk remains.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('コマンドの実行方法を確認してください', 'Confirm how commands are executed'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('シェル経由か引数配列かで結論が変わります。', 'Shell invocation versus an argument array changes the verdict.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('コマンドを組み立てるコードを確認する。', 'Review the code that builds commands.'),
          t('実行プロセスの権限を確認する。', 'Check the process privileges.'),
        ],
        mitigations: [t('確認後、引数配列と許可リストを基本とする。', 'After confirming, use an argument array plus an allowlist.')],
        residualRisk: t('未確認の間は、注入が成立する前提で扱ってください。', 'Until confirmed, assume injection is possible.'),
        basis,
      };
    }

    return {
      level: 'investigate',
      title: t('回答の組み合わせを確認してください', 'Check the combination of answers'),
      reasons: [t('回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。', 'This combination does not match any known pattern.')],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [t('実行箇所を確認する。', 'Check the execution sites.')],
      mitigations: [t('引数配列と許可リストを使う。', 'Use an argument array and an allowlist.')],
      residualRisk: t('判断できない間は、安全側で扱ってください。', 'While uncertain, assume the worse case.'),
      basis,
    };
  },
};
