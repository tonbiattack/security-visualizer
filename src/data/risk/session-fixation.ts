import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const sessionFixation: RiskTopic = {
  id: 'session-fixation',
  title: 'セッション固定',
  titleEn: 'Session fixation',
  subtitle: 'ログイン時の ID 再生成と旧 ID の失効から、なりすましの成立を確認します。',
  subtitleEn: 'Check whether impersonation works, based on ID regeneration at login and invalidation of the old ID.',
  lessonSlug: 'session-fixation',
  lessonTitle: 'セッション固定',
  lessonTitleEn: 'Session fixation',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'regenerateOnLogin',
      label: 'Do you regenerate the session ID on successful login?',
      hint: 'Whether the ID changes across authentication.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'invalidateOld',
      label: 'Do you invalidate the old ID on the server?',
      hint: 'Some implementations keep the old ID pointing at the same session.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'rotatePrivilege',
      label: 'Do you regenerate the ID on privilege changes too?',
      hint: 'Such as switching from a normal user to an admin.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'idFromRequest',
      label: 'Do you accept a session ID from the URL or the request body?',
      hint: 'Paths other than the cookie become entry points for fixation.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const regenerate = answerOf(answers, 'regenerateOnLogin');
    const invalidate = answerOf(answers, 'invalidateOld');
    const rotate = answerOf(answers, 'rotatePrivilege');
    const fromRequest = answerOf(answers, 'idFromRequest');
    const ids = ['regenerateOnLogin', 'invalidateOld', 'rotatePrivilege', 'idFromRequest'];
    const labels = [
      t('ログイン時の再生成', 'regeneration at login'),
      t('旧 ID の失効', 'old ID invalidation'),
      t('権限昇格時の再生成', 'regeneration on privilege change'),
      t('ID の受け入れ経路', 'where the ID is accepted'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (no(regenerate)) {
      return {
        level: 'fix-now',
        title: t('攻撃者が配布した ID のままログインされます', 'Login happens under an attacker-supplied ID'),
        reasons: [
          t('ログイン前後でセッション ID が変わりません。', 'The session ID does not change across login.'),
          t('攻撃者が事前に知る ID に、利用者の認証状態が結び付きます。', 'The user\'s authenticated state binds to an ID the attacker already knows.'),
          yes(fromRequest)
            ? t('URL やボディからも ID を受け入れており、配布の経路が増えています。', 'The ID is also accepted from the URL or body, adding delivery channels.')
            : '',
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers, lang),
          t('攻撃者が利用者に、自分の ID を使わせる状況を想定しています。', 'Assumes an attacker can make the user use the attacker\'s ID.'),
        ],
        nextChecks: [
          t('ログイン処理のセッション再生成を確認する。', 'Check session regeneration in the login handler.'),
          t('ID を URL から受け入れていないか。', 'Whether the ID is accepted from the URL.'),
        ],
        mitigations: [
          t('認証成功時に新しい ID を発行し、旧 ID を失効させる。', 'Issue a new ID on successful authentication and invalidate the old one.'),
          t('ID は Cookie だけで扱い、URL・ボディからは受け入れない。', 'Use the ID only from the cookie, never the URL or body.'),
        ],
        residualRisk: t('XSS が成立すると、HttpOnly でもリクエスト送信は可能です。', 'With XSS, requests can still be sent even with HttpOnly.'),
        basis,
      };
    }

    if (yes(regenerate) && no(invalidate)) {
      return {
        level: 'recommended',
        title: t('再生成はしていますが、旧 ID が有効な可能性があります', 'The ID is regenerated, but the old ID may stay valid'),
        reasons: [
          t('ログイン時に新しい ID を発行しています。', 'A new ID is issued at login.'),
          t('旧 ID をサーバー側で失効させていない場合、旧 ID でも同じセッションを参照できます。', 'Unless the old ID is invalidated server-side, it can still reach the same session.'),
          yes(fromRequest) ? t('URL やボディからも ID を受け入れています。', 'The ID is also accepted from the URL or body.') : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('セッションストアの実装で、旧 ID が削除されるか。', 'Whether the session store deletes the old ID.')],
        mitigations: [t('再生成と同時に、旧セッションを破棄する。', 'Destroy the old session at the same time as regenerating.')],
        residualRisk: t('ストアの実装依存で、失効が漏れることがあります。', 'Invalidation can leak, depending on the store.'),
        basis,
      };
    }

    if (yes(regenerate) && yes(invalidate) && (no(rotate) || yes(fromRequest))) {
      return {
        level: 'review',
        title: t('ログイン時は対策済みです。他の経路を確認してください', 'Login is covered; check the other paths'),
        reasons: [
          t('ログイン時の再生成と旧 ID の失効があります。', 'Regeneration at login and invalidation of the old ID are in place.'),
          no(rotate) ? t('権限昇格時の再生成が無く、権限が変わる場面で ID を引き継ぎます。', 'Without regeneration on privilege changes, the ID carries over as privileges change.') : '',
          yes(fromRequest) ? t('URL やボディから ID を受け入れており、固定攻撃の入口が残っています。', 'The ID is still accepted from the URL or body, leaving a fixation entry point.') : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('権限昇格の処理。', 'The privilege-change flow.'),
          t('Cookie の Domain と、サブドメインからの発行。', 'Cookie Domain and issuance from subdomains.'),
        ],
        mitigations: [t('権限が変わる場面でも再生成し、ID は Cookie だけで扱う。', 'Regenerate on any privilege change and use the ID only from the cookie.')],
        residualRisk: t('XSS や Cookie の上書き経路は別途対策が必要です。', 'XSS and cookie overwrite paths need their own defenses.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('セッション ID の生成と失効を確認してください', 'Confirm how the session ID is generated and invalidated'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('再生成と失効の両方が必要です。', 'Both regeneration and invalidation are needed.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('ログイン処理とセッションストアの実装。', 'The login handler and the session store implementation.')],
        mitigations: [t('確認後、認証時の再生成と旧 ID の失効を導入する。', 'After confirming, add regeneration at authentication and invalidation of the old ID.')],
        residualRisk: t('未確認の間は、固定が成立する前提で扱ってください。', 'Until confirmed, assume fixation works.'),
        basis,
      };
    }

    return {
      level: 'likely-na',
      title: t('ログイン時の再生成と失効が揃っています', 'Regeneration and invalidation are in place at login'),
      reasons: [
        t('ログイン時に ID を再生成し、旧 ID を失効させています。', 'The ID is regenerated at login and the old ID is invalidated.'),
        t('ID を URL・ボディから受け入れていません。', 'The ID is not accepted from the URL or body.'),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t('権限昇格時の再生成。', 'Regeneration on privilege change.'),
        t('Cookie の Domain と HttpOnly。', 'Cookie Domain and HttpOnly.'),
      ],
      mitigations: [t('現状の実装を維持し、認証フローの変更時に再確認する。', 'Keep the current design and re-check when the auth flow changes.')],
      residualRisk: t('XSS や Cookie の上書き経路は、別の対策が必要です。', 'XSS and cookie overwrite paths need separate defenses.'),
      basis,
    };
  },
};
