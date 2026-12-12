import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const idor: RiskTopic = {
  id: 'idor',
  title: 'IDOR（オブジェクト単位の認可）',
  titleEn: 'IDOR (object-level authorization)',
  subtitle: '資源 ID の露出と所有者確認の有無から、他人のデータ参照を確認します。',
  subtitleEn: 'Check whether someone can read another user\'s data from exposed resource IDs and missing ownership checks.',
  lessonSlug: 'session-idor',
  lessonTitle: '認証と認可（IDOR）',
  lessonTitleEn: 'Authentication and authorization (IDOR)',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'objectIdsInUrl',
      label: 'Do resource IDs appear in URLs or APIs?',
      hint: 'For example /documents/42 or ?user_id=123. Also ask yourself whether the IDs are guessable.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'authzCheck',
      label: 'Do you check ownership or permissions per resource?',
      hint: 'Not only whether the user is signed in, but whether this resource is theirs to touch.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sensitiveData',
      label: 'Does it handle data other people must not see?',
      hint: 'Personal data, contracts, billing, internal documents and the like.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const ids = answerOf(answers, 'objectIdsInUrl');
    const authz = answerOf(answers, 'authzCheck');
    const sensitive = answerOf(answers, 'sensitiveData');
    const unknownIds = ['objectIdsInUrl', 'authzCheck', 'sensitiveData'];
    const labels = [
      t('資源 ID の露出', 'resource IDs exposed'),
      t('所有者確認', 'ownership check'),
      t('機密データ', 'sensitive data'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (no(ids)) {
      return {
        level: 'likely-na',
        title: t(
          '資源 ID を外部から指定できないため、IDOR の成立条件がありません',
          'Resource IDs cannot be supplied from outside, so IDOR has no basis',
        ),
        reasons: [
          t('URL や API に資源 ID が出ていません。', 'No resource IDs appear in URLs or APIs.'),
          t('利用者が ID を差し替える経路が無い構成です。', 'Users have no route to swap an ID.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('間接的に ID を指定できる API（検索・エクスポート）がないか。', 'Whether search or export APIs let an ID be supplied indirectly.'),
        ],
        mitigations: [
          t('将来 ID を公開する場合は、所有者確認をセットで設計する。', 'If IDs are exposed later, design the ownership check alongside them.'),
        ],
        residualRisk: t('API 追加時に条件が変わります。', 'The conditions change when new APIs are added.'),
        basis,
      };
    }

    if (yes(ids) && no(authz) && yes(sensitive)) {
      return {
        level: 'fix-now',
        title: t('ID を差し替えるだけで他人のデータを取得できます', 'Swapping an ID is enough to read another user\'s data'),
        reasons: [
          t('URL / API に資源 ID が出ており、利用者が値を変えられます。', 'Resource IDs are exposed in URLs or APIs and users can change them.'),
          t('資源ごとの所有者・権限確認がありません。', 'There is no ownership or permission check per resource.'),
          t('機密データを扱っているため、他人の資源を読まれる影響が大きい状態です。', 'It handles sensitive data, so exposing another user\'s resource has serious impact.'),
        ],
        assumptions: [
          ...commonAssumptions(answers, lang),
          t('利用者が正規のアカウントでログインしている前提です（認証は突破されなくても成立します）。', 'Assumes a legitimately signed-in user; authentication need not be broken.'),
        ],
        nextChecks: [
          t('全の資源取得 API で、所有者確認が実装されているか。', 'Whether every resource endpoint checks ownership.'),
          t('ID が連番・推測可能か。', 'Whether IDs are sequential or guessable.'),
          t('404 と 403 の使い分けで存在を漏らしていないか。', 'Whether 404/403 choices leak existence.'),
        ],
        mitigations: [
          t('資源取得時に「その利用者が所有・参照可能か」をサーバー側で必ず確認する。', 'Always check server-side whether this user owns or may view the resource.'),
          t('他人の資源は 404 を返して存在を秘匿する。', 'Return 404 for other users\' resources to hide their existence.'),
          t('可能なら推測困難な ID を使う（ただし認可の代替にはしない）。', 'Prefer hard-to-guess IDs where possible, but never as a substitute for authorization.'),
        ],
        residualRisk: t('認可の実装漏れが 1 箇所でも残ると、そこから破られます。', 'A single missing authorization check is enough to break it.'),
        basis,
      };
    }

    if (yes(ids) && no(authz) && no(sensitive)) {
      return {
        level: 'recommended',
        title: t('ID を差し替えると、他人の資源を参照できる可能性があります', 'Swapping an ID may expose another user\'s resource'),
        reasons: [
          t('URL / API に資源 ID が出ており、利用者が値を変えられます。', 'Resource IDs are exposed in URLs or APIs and users can change them.'),
          t('資源ごとの所有者・権限確認がありません。', 'There is no ownership or permission check per resource.'),
          t('機密データではないと回答していますが、影響範囲は資源の内容次第です。', 'You reported no sensitive data, but the impact depends on the resource.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('資源取得 API で所有者確認が行われているか。', 'Whether resource endpoints check ownership.'),
          t('一覧・検索・エクスポートに認可漏れがないか。', 'Whether lists, search and export miss authorization.'),
        ],
        mitigations: [
          t('資源取得時に所有者・権限をサーバー側で確認する。', 'Check ownership and permissions server-side when reading resources.'),
          t('他人の資源は 404 を返して存在を秘匿する。', 'Return 404 for other users\' resources to hide their existence.'),
        ],
        residualRisk: t('機密性の低い資源でも、改ざんや削除ができる場合は影響が広がります。', 'Even low-sensitivity resources widen the impact if they can be modified or deleted.'),
        basis,
      };
    }

    if (hasUnknown(answers, unknownIds)) {
      return {
        level: 'investigate',
        title: t('資源 ID と認可の実装を確認してください', 'Confirm how resource IDs and authorization are implemented'),
        reasons: [
          ...unknownNote(answers, unknownIds, labels, lang),
          t('所有者確認の有無で結論が大きく変わります。', 'The conclusion depends heavily on whether ownership is checked.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('資源取得 API の認可実装を確認する。', 'Review the authorization code on resource endpoints.'),
          t('ID の形式（連番・UUID）を確認する。', 'Check the ID format (sequential or UUID).'),
        ],
        mitigations: [t('確認後、資源単位の認可を強制する。', 'After confirming, enforce per-resource authorization.')],
        residualRisk: t('未確認の間は、他人のデータを読める前提で扱ってください。', 'Until confirmed, assume other users\' data is readable.'),
        basis,
      };
    }

    return {
      level: 'review',
      title: t('所有者確認はありますが、適用範囲を確認してください', 'Ownership checks exist; confirm their coverage'),
      reasons: [
        t('資源ごとの所有者確認があります。', 'Ownership is checked per resource.'),
        t('一覧・検索・エクスポートなど、別経路の認可漏れがないか確認が必要です。', 'Verify that lists, search and export do not miss authorization.'),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t('一覧 API が他人の資源を混ぜていないか。', 'Whether list APIs mix in other users\' resources.'),
        t('管理職・共有などの例外経路の認可。', 'Authorization on exception paths such as managers and sharing.'),
      ],
      mitigations: [t('認可を共通部品化し、全エンドポイントで強制する。', 'Centralize authorization and enforce it on every endpoint.')],
      residualRisk: t('新しいエンドポイントで認可を付け忘れると再発します。', 'It recurs when a new endpoint forgets the check.'),
      basis,
    };
  },
};
