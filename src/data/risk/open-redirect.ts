import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const openRedirect: RiskTopic = {
  id: 'open-redirect',
  title: 'オープンリダイレクト',
  titleEn: 'Open redirect',
  subtitle: '遷移先の受け取り方と検証方法から、外部サイトへ飛ばされるかを確認します。',
  subtitleEn: 'Check whether users can be sent to an external site, based on how the destination is taken and validated.',
  lessonSlug: 'open-redirect',
  lessonTitle: 'オープンリダイレクト',
  lessonTitleEn: 'Open redirect',
  questions: [
    EXPOSURE,
    {
      id: 'targetFromRequest',
      label: '遷移先をリクエストから受け取りますか',
      hint: 'ログイン後の戻り先、言語切替、外部リンクのリダイレクト。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'validation',
      label: '遷移先の検証方法',
      hint: '先頭一致だけでは、`//host` や `/\\host` を止められません。',
      kind: 'choice',
      options: [
        { value: 'none', label: '検証なし' },
        { value: 'prefix', label: '先頭が / か' },
        { value: 'allowlist', label: '固定の許可リスト' },
        { value: 'parsed', label: 'URL 解析 + 同一オリジン' },
        { value: 'unknown', label: '不明' },
      ],
    },
    {
      id: 'oauthFlow',
      label: 'OAuth / SSO の戻り先として使っていますか',
      hint: '認可コードが外部へ渡る経路になる。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'stateParam',
      label: 'OAuth で state を検証していますか',
      hint: 'ログイン CSRF と、戻り先のすり替えを検出する。',
      kind: 'yes-no-unknown',
    },
  ],
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'targetFromRequest',
      label: 'Do you take the destination from the request?',
      hint: 'Post-login return targets, language switching, external link redirects.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'validation',
      label: 'How is the destination validated?',
      hint: 'A prefix check alone does not stop `//host` or `/\\host`.',
      kind: 'choice',
      options: [
        { value: 'none', label: 'No validation' },
        { value: 'prefix', label: 'Starts with /' },
        { value: 'allowlist', label: 'A fixed allowlist' },
        { value: 'parsed', label: 'URL parsing + same origin' },
        { value: 'unknown', label: 'Unknown' },
      ],
    },
    {
      id: 'oauthFlow',
      label: 'Is it used as an OAuth / SSO return target?',
      hint: 'That becomes a path for sending the authorization code outside.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'stateParam',
      label: 'Do you validate the OAuth state parameter?',
      hint: 'Detects login CSRF and swapped return targets.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const fromRequest = answerOf(answers, 'targetFromRequest');
    const validation = answerOf(answers, 'validation');
    const oauth = answerOf(answers, 'oauthFlow');
    const state = answerOf(answers, 'stateParam');
    const ids = ['targetFromRequest', 'validation', 'oauthFlow', 'stateParam'];
    const labels = [
      t('遷移先の受け取り', 'destination from the request'),
      t('検証方法', 'validation method'),
      t('OAuth の利用', 'OAuth use'),
      t('state の検証', 'state validation'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (no(fromRequest)) {
      return {
        level: 'likely-na',
        title: t('遷移先を外部から受け取っていません', 'The destination is not taken from outside'),
        reasons: [t('戻り先が固定、またはサーバー側で決まっています。', 'The return target is fixed or decided server-side.')],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('将来、戻り先をパラメータで受け取る予定がないか。', 'Whether the destination will be taken from a parameter later.')],
        mitigations: [t('受け取る場合は、固定の許可リストと照合する。', 'If it is, match it against a fixed allowlist.')],
        residualRisk: t('機能追加時に条件が変わります。', 'The conditions change when features are added.'),
        basis,
      };
    }

    if (validation === 'none') {
      return {
        level: yes(oauth) ? 'fix-now' : 'recommended',
        title: yes(oauth)
          ? t('認可コードが外部サイトへ渡る可能性があります', 'The authorization code may reach an external site')
          : t('任意の外部サイトへ遷移できる構成です', 'Users can be sent to any external site'),
        reasons: [
          t('遷移先をリクエストから受け取り、検証していません。', 'The destination comes from the request and is not validated.'),
          t('`//evil.example` や `https://app.example@evil.example` で、正規ドメインから外部へ飛ばせます。', '`//evil.example` or `https://app.example@evil.example` redirects from the real domain to an attacker\'s.'),
          yes(oauth) ? t('OAuth の戻り先に使うと、認可コードを攻撃者のサーバーへ渡せます。', 'As an OAuth return target, it delivers the authorization code to the attacker.') : '',
          yes(state) ? t('state の検証はありますが、遷移先の検証とは別の対策です。', 'State validation exists, but it is a different control from validating the destination.') : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('遷移先を受け取るパラメータを列挙する。', 'Enumerate every parameter that supplies a destination.'),
          t('OAuth のリダイレクト URI 登録を確認する。', 'Check the registered OAuth redirect URIs.'),
        ],
        mitigations: [
          t('遷移先は固定の許可リストと照合する。', 'Match destinations against a fixed allowlist.'),
          t('OAuth のリダイレクト URI は完全一致で登録する。', 'Register OAuth redirect URIs as exact matches.'),
        ],
        residualRisk: t('許可リストの追加時に、外部ドメインを受け入れないレビューが必要です。', 'Additions to the allowlist need review so no external domain slips in.'),
        basis,
      };
    }

    if (validation === 'prefix') {
      return {
        level: 'recommended',
        title: t('先頭一致だけでは、外部サイトへの遷移を止められません', 'A prefix check alone does not stop external redirects'),
        reasons: [
          t('`/` で始まることだけを確認しています。', 'Only the leading `/` is checked.'),
          t('`//evil.example` はブラウザがプロトコル相対 URL として外部と解釈します。', 'Browsers read `//evil.example` as a protocol-relative URL to an external host.'),
          t('`/\\evil.example` も、ブラウザによっては別ホストとして扱われます。', 'Some browsers treat `/\\evil.example` as another host too.'),
          yes(oauth) ? t('OAuth の戻り先では、認可コードの漏洩につながります。', 'As an OAuth return target, that leaks the authorization code.') : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('ブラウザごとの `\\` の解釈。', 'How each browser interprets `\\`.'),
          t('許可リスト方式へ移行できるか。', 'Whether you can move to an allowlist.'),
        ],
        mitigations: [t('固定の許可リスト、または URL 解析 + 同一オリジン確認に置き換える。', 'Replace it with a fixed allowlist, or URL parsing plus a same-origin check.')],
        residualRisk: t('文字列の前後比較では、解析の差を吸収できません。', 'String prefix checks cannot absorb differences in URL parsing.'),
        basis,
      };
    }

    if (validation === 'allowlist' || validation === 'parsed') {
      return {
        level: 'review',
        title: t('遷移先の検証があります。適用範囲を確認してください', 'Destinations are validated; check the coverage'),
        reasons: [
          validation === 'allowlist'
            ? t('固定の許可リストと照合しています。', 'Destinations are matched against a fixed allowlist.')
            : t('URL 解析と同一オリジン確認を行っています。', 'The URL is parsed and checked for the same origin.'),
          yes(oauth) ? t('OAuth の戻り先として使う場合、登録 URI との完全一致も必要です。', 'As an OAuth return target, an exact match with a registered URI is also required.') : '',
          yes(state) ? t('state の検証があります。', 'State validation is in place.') : '',
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('許可リストの更新手順。', 'The allowlist update process.'),
          t('OAuth のリダイレクト URI 登録。', 'Registered OAuth redirect URIs.'),
          t('`javascript:` などスキームの制限。', 'Scheme restrictions such as blocking `javascript:`.'),
        ],
        mitigations: [t('検証を共通部品化し、全の遷移で強制する。', 'Put the validation in one shared helper and enforce it on every redirect.')],
        residualRisk: t('新しい遷移先の追加時に、検証を漏らす可能性があります。', 'New destinations may skip the validation.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('遷移先の検証方法を確認してください', 'Confirm how the destination is validated'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('検証の有無と方法で結論が変わります。', 'Whether and how validation happens changes the verdict.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('遷移先を組み立てるコードを確認する。', 'Review the code that builds destinations.'),
          t('OAuth のリダイレクト URI 登録。', 'Registered OAuth redirect URIs.'),
        ],
        mitigations: [t('確認後、固定の許可リストか URL 解析 + 同一オリジン確認にする。', 'After confirming, use a fixed allowlist or URL parsing plus a same-origin check.')],
        residualRisk: t('未確認の間は、外部へ飛ばせる前提で扱ってください。', 'Until confirmed, assume external redirects are possible.'),
        basis,
      };
    }

    return {
      level: 'investigate',
      title: t('回答の組み合わせを確認してください', 'Check the combination of answers'),
      reasons: [t('回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。', 'This combination does not match any known pattern.')],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [t('遷移先の検証実装を確認する。', 'Check how destinations are validated.')],
      mitigations: [t('許可リスト方式にする。', 'Use an allowlist.')],
      residualRisk: t('判断できない間は、安全側で扱ってください。', 'While uncertain, assume the worse case.'),
      basis,
    };
  },
};
