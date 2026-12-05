import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const idor: RiskTopic = {
  id: 'idor',
  title: 'IDOR（オブジェクト単位の認可）',
  subtitle: '資源 ID の露出と所有者確認の有無から、他人のデータ参照を確認します。',
  lessonSlug: 'session-idor',
  lessonTitle: '認証と認可（IDOR）',
  questions: [
    EXPOSURE,
    {
      id: 'objectIdsInUrl',
      label: 'URL や API に資源 ID が出ていますか',
      hint: '例: /documents/42、?user_id=123。推測可能な連番かどうかも確認します。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'authzCheck',
      label: '資源ごとに所有者・権限を確認していますか',
      hint: 'ログイン確認だけでなく、その資源を触ってよいかの確認。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sensitiveData',
      label: '他人に見られたくないデータを扱っていますか',
      hint: '個人情報・契約・請求・社内文書など。',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers) {
    const ids = answerOf(answers, 'objectIdsInUrl');
    const authz = answerOf(answers, 'authzCheck');
    const sensitive = answerOf(answers, 'sensitiveData');
    const unknownIds = ['objectIdsInUrl', 'authzCheck', 'sensitiveData'];
    const labels = ['資源 ID の露出', '所有者確認', '機密データ'];

    if (no(ids)) {
      return {
        level: 'likely-na',
        title: '資源 ID を外部から指定できないため、IDOR の成立条件がありません',
        reasons: ['URL や API に資源 ID が出ていません。', '利用者が ID を差し替える経路が無い構成です。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['間接的に ID を指定できる API（検索・エクスポート）がないか。'],
        mitigations: ['将来 ID を公開する場合は、所有者確認をセットで設計する。'],
        residualRisk: 'API 追加時に条件が変わります。',
        basis: BASIS,
      };
    }

    if (yes(ids) && no(authz) && yes(sensitive)) {
      return {
        level: 'fix-now',
        title: 'ID を差し替えるだけで他人のデータを取得できます',
        reasons: [
          'URL / API に資源 ID が出ており、利用者が値を変えられます。',
          '資源ごとの所有者・権限確認がありません。',
          '機密データを扱っているため、他人の資源を読まれる影響が大きい状態です。',
        ],
        assumptions: [
          ...commonAssumptions(answers),
          '利用者が正規のアカウントでログインしている前提です（認証は突破されなくても成立します）。',
        ],
        nextChecks: [
          '全の資源取得 API で、所有者確認が実装されているか。',
          'ID が連番・推測可能か。',
          '404 と 403 の使い分けで存在を漏らしていないか。',
        ],
        mitigations: [
          '資源取得時に「その利用者が所有・参照可能か」をサーバー側で必ず確認する。',
          '他人の資源は 404 を返して存在を秘匿する。',
          '可能なら推測困難な ID を使う（ただし認可の代替にはしない）。',
        ],
        residualRisk: '認可の実装漏れが 1 箇所でも残ると、そこから破られます。',
        basis: BASIS,
      };
    }

    if (yes(ids) && no(authz) && no(sensitive)) {
      return {
        level: 'recommended',
        title: 'ID を差し替えると、他人の資源を参照できる可能性があります',
        reasons: [
          'URL / API に資源 ID が出ており、利用者が値を変えられます。',
          '資源ごとの所有者・権限確認がありません。',
          '機密データではないと回答していますが、影響範囲は資源の内容次第です。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['資源取得 API で所有者確認が行われているか。', '一覧・検索・エクスポートに認可漏れがないか。'],
        mitigations: ['資源取得時に所有者・権限をサーバー側で確認する。', '他人の資源は 404 を返して存在を秘匿する。'],
        residualRisk: '機密性の低い資源でも、改ざんや削除ができる場合は影響が広がります。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, unknownIds)) {
      return {
        level: 'investigate',
        title: '資源 ID と認可の実装を確認してください',
        reasons: [...unknownNote(answers, unknownIds, labels), '所有者確認の有無で結論が大きく変わります。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['資源取得 API の認可実装を確認する。', 'ID の形式（連番・UUID）を確認する。'],
        mitigations: ['確認後、資源単位の認可を強制する。'],
        residualRisk: '未確認の間は、他人のデータを読める前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'review',
      title: '所有者確認はありますが、適用範囲を確認してください',
      reasons: ['資源ごとの所有者確認があります。', '一覧・検索・エクスポートなど、別経路の認可漏れがないか確認が必要です。'],
      assumptions: commonAssumptions(answers),
      nextChecks: ['一覧 API が他人の資源を混ぜていないか。', '管理職・共有などの例外経路の認可。'],
      mitigations: ['認可を共通部品化し、全エンドポイントで強制する。'],
      residualRisk: '新しいエンドポイントで認可を付け忘れると再発します。',
      basis: BASIS,
    };
  },
};

