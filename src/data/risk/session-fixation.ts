import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const sessionFixation: RiskTopic = {
  id: 'session-fixation',
  title: 'セッション固定',
  subtitle: 'ログイン時の ID 再生成と旧 ID の失効から、なりすましの成立を確認します。',
  lessonSlug: 'session-fixation',
  lessonTitle: 'セッション固定',
  questions: [
    EXPOSURE,
    {
      id: 'regenerateOnLogin',
      label: 'ログイン成功時にセッション ID を再生成していますか',
      hint: '認証の前後で ID が変わるか。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'invalidateOld',
      label: '旧 ID をサーバー側で失効させていますか',
      hint: '再生成だけでは、旧 ID が同じセッションを参照し続ける実装がある。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'rotatePrivilege',
      label: '権限昇格時にも ID を再生成していますか',
      hint: '一般ユーザーから管理者への切替など。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'idFromRequest',
      label: 'セッション ID を URL やボディから受け入れていますか',
      hint: 'Cookie 以外の経路は、固定攻撃の入口になる。',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers) {
    const regenerate = answerOf(answers, 'regenerateOnLogin');
    const invalidate = answerOf(answers, 'invalidateOld');
    const rotate = answerOf(answers, 'rotatePrivilege');
    const fromRequest = answerOf(answers, 'idFromRequest');
    const ids = ['regenerateOnLogin', 'invalidateOld', 'rotatePrivilege', 'idFromRequest'];
    const labels = ['ログイン時の再生成', '旧 ID の失効', '権限昇格時の再生成', 'ID の受け入れ経路'];

    if (no(regenerate)) {
      return {
        level: 'fix-now',
        title: '攻撃者が配布した ID のままログインされます',
        reasons: [
          'ログイン前後でセッション ID が変わりません。',
          '攻撃者が事前に知る ID に、利用者の認証状態が結び付きます。',
          yes(fromRequest) ? 'URL やボディからも ID を受け入れており、配布の経路が増えています。' : '',
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers),
          '攻撃者が利用者に、自分の ID を使わせる状況を想定しています。',
        ],
        nextChecks: ['ログイン処理のセッション再生成を確認する。', 'ID を URL から受け入れていないか。'],
        mitigations: [
          '認証成功時に新しい ID を発行し、旧 ID を失効させる。',
          'ID は Cookie だけで扱い、URL・ボディからは受け入れない。',
        ],
        residualRisk: 'XSS が成立すると、HttpOnly でもリクエスト送信は可能です。',
        basis: BASIS,
      };
    }

    if (yes(regenerate) && no(invalidate)) {
      return {
        level: 'recommended',
        title: '再生成はしていますが、旧 ID が有効な可能性があります',
        reasons: [
          'ログイン時に新しい ID を発行しています。',
          '旧 ID をサーバー側で失効させていない場合、旧 ID でも同じセッションを参照できます。',
          yes(fromRequest) ? 'URL やボディからも ID を受け入れています。' : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['セッションストアの実装で、旧 ID が削除されるか。'],
        mitigations: ['再生成と同時に、旧セッションを破棄する。'],
        residualRisk: 'ストアの実装依存で、失効が漏れることがあります。',
        basis: BASIS,
      };
    }

    if (yes(regenerate) && yes(invalidate) && (no(rotate) || yes(fromRequest))) {
      return {
        level: 'review',
        title: 'ログイン時は対策済みです。他の経路を確認してください',
        reasons: [
          'ログイン時の再生成と旧 ID の失効があります。',
          no(rotate) ? '権限昇格時の再生成が無く、権限が変わる場面で ID を引き継ぎます。' : '',
          yes(fromRequest) ? 'URL やボディから ID を受け入れており、固定攻撃の入口が残っています。' : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['権限昇格の処理。', 'Cookie の Domain と、サブドメインからの発行。'],
        mitigations: ['権限が変わる場面でも再生成し、ID は Cookie だけで扱う。'],
        residualRisk: 'XSS や Cookie の上書き経路は別途対策が必要です。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: 'セッション ID の生成と失効を確認してください',
        reasons: [...unknownNote(answers, ids, labels), '再生成と失効の両方が必要です。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['ログイン処理とセッションストアの実装。'],
        mitigations: ['確認後、認証時の再生成と旧 ID の失効を導入する。'],
        residualRisk: '未確認の間は、固定が成立する前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'likely-na',
      title: 'ログイン時の再生成と失効が揃っています',
      reasons: ['ログイン時に ID を再生成し、旧 ID を失効させています。', 'ID を URL・ボディから受け入れていません。'],
      assumptions: commonAssumptions(answers),
      nextChecks: ['権限昇格時の再生成。', 'Cookie の Domain と HttpOnly。'],
      mitigations: ['現状の実装を維持し、認証フローの変更時に再確認する。'],
      residualRisk: 'XSS や Cookie の上書き経路は、別の対策が必要です。',
      basis: BASIS,
    };
  },
};

