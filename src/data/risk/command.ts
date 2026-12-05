import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const command: RiskTopic = {
  id: 'command',
  title: 'コマンドインジェクション',
  subtitle: 'シェルを介する実行と入力の許可リストから、追加コマンドの実行可否を確認します。',
  lessonSlug: 'command-injection',
  lessonTitle: 'コマンドインジェクション',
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
  decide(answers) {
    const shell = answerOf(answers, 'inputToShell');
    const argv = answerOf(answers, 'argv');
    const allowlist = answerOf(answers, 'allowlist');
    const least = answerOf(answers, 'leastPrivilege');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = ['inputToShell', 'argv', 'allowlist', 'leastPrivilege'];
    const labels = ['シェル経由', '引数配列', '許可リスト', '最小権限'];
    const wafNote = waf
      ? 'WAF の区切り文字検知は、引用やエンコードの工夫で回避され得ます。根本対策の代わりにはなりません。'
      : '';

    if (no(shell)) {
      return {
        level: 'likely-na',
        title: '入力がシェルの構文として解釈されていません',
        reasons: ['コマンドはシェルを介さず実行されているか、入力がコマンドの引数になっていません。', wafNote].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['将来、外部コマンドを追加する予定がないか。'],
        mitigations: ['コマンド実行が必要な場合は、引数配列と許可リストを使う。'],
        residualRisk: '実行するプログラム自体の脆弱性は残ります。',
        basis: BASIS,
      };
    }

    if (yes(shell) && no(argv) && no(allowlist)) {
      return {
        level: 'fix-now',
        title: '`;` や `$()` で追加のコマンドを実行できる構成です',
        reasons: [
          '入力がシェルを介する実行に渡り、引用も許可リストもありません。',
          '`;` `|` `$()` バッククォートなどで、別のコマンドが実行されます。',
          yes(least) ? '' : '実行プロセスの権限が広く、読み取り・送信・削除まで及びます。',
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers),
          '攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。',
        ],
        nextChecks: [
          'コマンドを組み立てている箇所を列挙する。',
          '実行プロセスの権限と、外部コマンドの必要性を確認する。',
        ],
        mitigations: [
          'シェルを介さず、引数配列（`execFile` / `spawn`）で渡す。',
          '入力は許可リストで形式を限定する。',
          '実行プロセスの権限を最小化する。',
        ],
        residualRisk: '引数配列でも、実行するプログラムの脆弱性は残ります。',
        basis: BASIS,
      };
    }

    if (yes(shell) && yes(argv)) {
      return {
        level: 'recommended',
        title: 'シェル経由の実行指定と、引数配列の回答が混在しています',
        reasons: [
          '「シェルを介する」と「引数配列で渡す」が同時に「はい」になっています。',
          '実行箇所ごとに方式が異なる可能性があり、シェル経由の箇所は注入が成立します。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['実行箇所ごとに、`exec` か `execFile` かを確認する。'],
        mitigations: ['シェル経由の実行を引数配列へ置き換える。'],
        residualRisk: '置き換え漏れの箇所が残ると、同じ問題が続きます。',
        basis: BASIS,
      };
    }

    if (yes(shell) && no(argv) && yes(allowlist)) {
      return {
        level: 'recommended',
        title: '許可リストはありますが、シェル経由の実行が残っています',
        reasons: [
          '入力の形式は許可リストで確認していますが、シェルを介する実行です。',
          '許可リストの検証をすり抜ける入力や、実行するプログラム側の解釈で注入が成立し得ます。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['引数配列へ置き換えられるか。', '許可リストの検証が実行の直前か。'],
        mitigations: ['シェルを介さない実行に変更し、許可リストと併用する。'],
        residualRisk: 'シェル経由である限り、入力の解釈に依存するリスクが残ります。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: 'コマンドの実行方法を確認してください',
        reasons: [...unknownNote(answers, ids, labels), 'シェル経由か引数配列かで結論が変わります。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['コマンドを組み立てるコードを確認する。', '実行プロセスの権限を確認する。'],
        mitigations: ['確認後、引数配列と許可リストを基本とする。'],
        residualRisk: '未確認の間は、注入が成立する前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'investigate',
      title: '回答の組み合わせを確認してください',
      reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
      assumptions: commonAssumptions(answers),
      nextChecks: ['実行箇所を確認する。'],
      mitigations: ['引数配列と許可リストを使う。'],
      residualRisk: '判断できない間は、安全側で扱ってください。',
      basis: BASIS,
    };
  },
};

