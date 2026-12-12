import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const errorLeak: RiskTopic = {
  id: 'error-leak',
  title: 'エラーメッセージによる情報漏洩',
  titleEn: 'Information leak through error messages',
  subtitle: 'エラー応答に含まれる内部情報と、存在を推測できる差分から影響を確認します。',
  subtitleEn: 'Check the impact of internal details in error responses and of differences that reveal whether something exists.',
  lessonSlug: 'error-information-leak',
  lessonTitle: 'エラーメッセージによる情報漏洩',
  lessonTitleEn: 'Information leak through error messages',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'verboseDetailed',
      label: 'Does production return exceptions or stack traces?',
      hint: 'Including the framework\'s default error page.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'debugMode',
      label: 'Is debug mode enabled in production?',
      hint: 'Detailed error screens and displayed configuration values.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sqlOrPath',
      label: 'Do errors include SQL, internal paths or host names?',
      hint: 'The body of database or connection errors.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'correlation',
      label: 'Are user-facing correlation IDs separated from internal logs?',
      hint: 'Whether a support request can be matched to the logs.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'existenceOracle',
      label: 'Do error presence or wording reveal whether something exists?',
      hint: 'Distinguishing "no such user" from "wrong password", for example.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const verbose = answerOf(answers, 'verboseDetailed');
    const debug = answerOf(answers, 'debugMode');
    const details = answerOf(answers, 'sqlOrPath');
    const correlation = answerOf(answers, 'correlation');
    const oracle = answerOf(answers, 'existenceOracle');
    const ids = ['verboseDetailed', 'debugMode', 'sqlOrPath', 'correlation', 'existenceOracle'];
    const labels = [
      t('詳細エラー', 'verbose errors'),
      t('デバッグモード', 'debug mode'),
      t('SQL・パス', 'SQL and paths'),
      t('相関 ID', 'correlation IDs'),
      t('存在の推測', 'existence oracle'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (yes(debug)) {
      return {
        level: 'fix-now',
        title: t('本番でデバッグモードが有効になっています', 'Debug mode is enabled in production'),
        reasons: [
          t('デバッグモードは、設定値・スタックトレース・環境変数まで表示することがあります。', 'Debug mode can expose configuration, stack traces and environment variables.'),
          t('エラーを起こすだけで、内部構成をまとめて取得されます。', 'Causing one error hands over the internal layout.'),
          yes(details)
            ? t('SQL や内部パスも含まれています。', 'SQL and internal paths are included too.')
            : t('表示内容はフレームワークの設定に依存します。', 'What is shown depends on the framework\'s configuration.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('本番の環境変数とフレームワーク設定を確認する。', 'Check production environment variables and framework settings.'),
          t('エラー画面に認証情報が出ていないか。', 'Whether credentials appear on error screens.'),
        ],
        mitigations: [t('本番ではデバッグモードを無効にし、汎用のエラー応答にする。', 'Disable debug mode in production and return a generic error response.')],
        residualRisk: t('無効化後も、過去のログに機密情報が残っていないか確認が必要です。', 'After disabling, check that past logs do not retain sensitive data.'),
        basis,
      };
    }

    if (yes(verbose) && yes(details)) {
      return {
        level: 'recommended',
        title: t('エラー応答から内部構成を読み取れます', 'The internal layout can be read from error responses'),
        reasons: [
          t('スタックトレースや SQL エラーが、利用者向けの応答に含まれています。', 'Stack traces and SQL errors appear in user-facing responses.'),
          t('内部ホスト名・テーブル名・ソースパスが、次の攻撃の手がかりになります。', 'Internal host names, table names and source paths guide the next attack.'),
          yes(correlation)
            ? t('相関 ID の仕組みはありますが、詳細を返す設定が残っています。', 'A correlation ID scheme exists, but the verbose setting remains.')
            : t('相関 ID と内部ログの分離も未整備です。', 'Correlation IDs and internal logs are not separated either.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('エラー応答に含まれる情報を、実際の画面で確認する。', 'Check what error responses actually contain.'),
          t('ログ側のマスキング状況。', 'The masking applied to logs.'),
        ],
        mitigations: [t('利用者向けは汎用メッセージ + 相関 ID にし、詳細は内部ログだけに残す。', 'Show users a generic message plus a correlation ID; keep details in internal logs only.')],
        residualRisk: t('応答時間やステータスコードの差から、推測できる経路は残ります。', 'Differences in timing or status codes remain as inference channels.'),
        basis,
      };
    }

    if (yes(oracle)) {
      return {
        level: 'recommended',
        title: t('エラーの差分から、アカウントや資源の存在を推測できます', 'Error differences reveal whether accounts or resources exist'),
        reasons: [
          t('「存在しない」と「権限がない」で、メッセージやステータスが変わっています。', '"Does not exist" and "not allowed" produce different messages or statuses.'),
          t('列挙によって、攻撃対象のアカウント・ファイル・注文 ID を絞られます。', 'Enumeration narrows down target accounts, files and order IDs.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('認証・検索・ダウンロードのエラー文言を統一できるか。', 'Whether the wording for auth, search and download errors can be unified.')],
        mitigations: [t('存在しない場合と権限がない場合を、同じ応答に揃える。', 'Return the same response for missing items and for forbidden ones.')],
        residualRisk: t('応答時間の差は残るため、タイミングの均一化も検討します。', 'Timing differences remain; consider equalizing response time too.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('エラー応答の中身を確認してください', 'Confirm what error responses contain'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('詳細の有無で影響が変わります。', 'Whether details are present changes the impact.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('本番のエラー応答を、実際にエラーを起こして確認する。', 'Cause real errors in production and inspect the responses.')],
        mitigations: [t('確認後、汎用メッセージと内部ログに分ける。', 'After confirming, split generic messages from internal logs.')],
        residualRisk: t('未確認の間は、内部情報が漏れている前提で扱ってください。', 'Until confirmed, assume internal details leak.'),
        basis,
      };
    }

    return {
      level: 'review',
      title: t('詳細は返していません。存在の推測経路を確認してください', 'No details are returned; check inference paths'),
      reasons: [
        t('スタックトレースや SQL エラーは、応答に含まれていません。', 'Stack traces and SQL errors are not in responses.'),
        t('エラーの有無・文言の差から、存在を推測できる経路が残っていないか確認が必要です。', 'Check whether error presence or wording still reveals existence.'),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t('認証・検索・ダウンロードのエラー文言。', 'Error wording for auth, search and download.'),
        t('404 と 403 の使い分け。', 'How 404 and 403 are used.'),
      ],
      mitigations: [t('存在を漏らさない範囲で、利用者に必要な情報だけを返す。', 'Return only what users need, without revealing existence.')],
      residualRisk: t('新しい機能のエラー処理で、詳細が混ざる可能性があります。', 'Error handling in new features may leak details again.'),
      basis,
    };
  },
};
