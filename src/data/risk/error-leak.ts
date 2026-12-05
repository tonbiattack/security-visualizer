import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, yes } from './shared';
import type { RiskTopic } from './shared';

export const errorLeak: RiskTopic = {
  id: 'error-leak',
  title: 'エラーメッセージによる情報漏洩',
  subtitle: 'エラー応答に含まれる内部情報と、存在を推測できる差分から影響を確認します。',
  lessonSlug: 'error-information-leak',
  lessonTitle: 'エラーメッセージによる情報漏洩',
  questions: [
    EXPOSURE,
    {
      id: 'verboseDetailed',
      label: '本番で、例外やスタックトレースを返していますか',
      hint: 'フレームワークの既定のエラーページを含む。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'debugMode',
      label: '本番環境でデバッグモードが有効ですか',
      hint: '詳細なエラー画面や、設定値の表示。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sqlOrPath',
      label: 'エラーに SQL・内部パス・ホスト名が含まれますか',
      hint: 'DB エラーや接続エラーの本文。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'correlation',
      label: '利用者向けの相関 ID と内部ログを分けていますか',
      hint: '問い合わせ時に、ログと突き合わせられるか。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'existenceOracle',
      label: 'エラーの有無や文言から、存在を推測できますか',
      hint: '「ユーザーが存在しません」と「パスワードが違います」の区別など。',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers) {
    const verbose = answerOf(answers, 'verboseDetailed');
    const debug = answerOf(answers, 'debugMode');
    const details = answerOf(answers, 'sqlOrPath');
    const correlation = answerOf(answers, 'correlation');
    const oracle = answerOf(answers, 'existenceOracle');
    const ids = ['verboseDetailed', 'debugMode', 'sqlOrPath', 'correlation', 'existenceOracle'];
    const labels = ['詳細エラー', 'デバッグモード', 'SQL・パス', '相関 ID', '存在の推測'];

    if (yes(debug)) {
      return {
        level: 'fix-now',
        title: '本番でデバッグモードが有効になっています',
        reasons: [
          'デバッグモードは、設定値・スタックトレース・環境変数まで表示することがあります。',
          'エラーを起こすだけで、内部構成をまとめて取得されます。',
          yes(details) ? 'SQL や内部パスも含まれています。' : '表示内容はフレームワークの設定に依存します。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['本番の環境変数とフレームワーク設定を確認する。', 'エラー画面に認証情報が出ていないか。'],
        mitigations: ['本番ではデバッグモードを無効にし、汎用のエラー応答にする。'],
        residualRisk: '無効化後も、過去のログに機密情報が残っていないか確認が必要です。',
        basis: BASIS,
      };
    }

    if (yes(verbose) && yes(details)) {
      return {
        level: 'recommended',
        title: 'エラー応答から内部構成を読み取れます',
        reasons: [
          'スタックトレースや SQL エラーが、利用者向けの応答に含まれています。',
          '内部ホスト名・テーブル名・ソースパスが、次の攻撃の手がかりになります。',
          yes(correlation) ? '相関 ID の仕組みはありますが、詳細を返す設定が残っています。' : '相関 ID と内部ログの分離も未整備です。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['エラー応答に含まれる情報を、実際の画面で確認する。', 'ログ側のマスキング状況。'],
        mitigations: ['利用者向けは汎用メッセージ + 相関 ID にし、詳細は内部ログだけに残す。'],
        residualRisk: '応答時間やステータスコードの差から、推測できる経路は残ります。',
        basis: BASIS,
      };
    }

    if (yes(oracle)) {
      return {
        level: 'recommended',
        title: 'エラーの差分から、アカウントや資源の存在を推測できます',
        reasons: [
          '「存在しない」と「権限がない」で、メッセージやステータスが変わっています。',
          '列挙によって、攻撃対象のアカウント・ファイル・注文 ID を絞られます。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['認証・検索・ダウンロードのエラー文言を統一できるか。'],
        mitigations: ['存在しない場合と権限がない場合を、同じ応答に揃える。'],
        residualRisk: '応答時間の差は残るため、タイミングの均一化も検討します。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: 'エラー応答の中身を確認してください',
        reasons: [...unknownNote(answers, ids, labels), '詳細の有無で影響が変わります。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['本番のエラー応答を、実際にエラーを起こして確認する。'],
        mitigations: ['確認後、汎用メッセージと内部ログに分ける。'],
        residualRisk: '未確認の間は、内部情報が漏れている前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'review',
      title: '詳細は返していません。存在の推測経路を確認してください',
      reasons: [
        'スタックトレースや SQL エラーは、応答に含まれていません。',
        'エラーの有無・文言の差から、存在を推測できる経路が残っていないか確認が必要です。',
      ],
      assumptions: commonAssumptions(answers),
      nextChecks: ['認証・検索・ダウンロードのエラー文言。', '404 と 403 の使い分け。'],
      mitigations: ['存在を漏らさない範囲で、利用者に必要な情報だけを返す。'],
      residualRisk: '新しい機能のエラー処理で、詳細が混ざる可能性があります。',
      basis: BASIS,
    };
  },
};

