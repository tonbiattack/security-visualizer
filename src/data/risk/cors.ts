import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const cors: RiskTopic = {
  id: 'cors',
  title: 'CORS（クロスオリジン資源共有）',
  titleEn: 'CORS (cross-origin resource sharing)',
  subtitle: '許可オリジンと認証情報の組み合わせから、他サイトからの読み取り可否を確認します。',
  subtitleEn: 'Check whether other sites can read responses, based on allowed origins and credentials.',
  lessonSlug: 'same-origin-cors',
  lessonTitle: '同一オリジンポリシーと CORS',
  lessonTitleEn: 'Same-origin policy and CORS',
  questions: [
    EXPOSURE,
    {
      id: 'allowAnyOrigin',
      label: '任意のオリジンを許可していますか',
      hint: 'Access-Control-Allow-Origin: * を返しているか。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'reflectOrigin',
      label: 'リクエストの Origin をそのまま返していますか',
      hint: '許可リストに照らさず、受け取った Origin を Access-Control-Allow-Origin に反映する実装。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'credentials',
      label: '認証情報（Cookie など）を許可していますか',
      hint: 'Access-Control-Allow-Credentials: true と、Cookie の送信。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'allowlistTight',
      label: '許可オリジンが必要最小限に限定されていますか',
      hint: 'ワイルドカードや部分一致ではなく、完全一致の一覧か。',
      kind: 'yes-no-unknown',
    },
  ],
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'allowAnyOrigin',
      label: 'Do you allow any origin?',
      hint: 'Whether you return Access-Control-Allow-Origin: *.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'reflectOrigin',
      label: 'Do you echo the request Origin as-is?',
      hint: 'Copying the received Origin into Access-Control-Allow-Origin without checking an allowlist.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'credentials',
      label: 'Do you allow credentials such as cookies?',
      hint: 'Access-Control-Allow-Credentials: true, with cookies sent.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'allowlistTight',
      label: 'Is the allowed-origin list kept to the minimum?',
      hint: 'An exact-match list rather than wildcards or partial matches.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const any = answerOf(answers, 'allowAnyOrigin');
    const reflect = answerOf(answers, 'reflectOrigin');
    const cred = answerOf(answers, 'credentials');
    const tight = answerOf(answers, 'allowlistTight');
    const ids = ['allowAnyOrigin', 'reflectOrigin', 'credentials', 'allowlistTight'];
    const labels = [
      t('任意オリジン許可', 'any origin allowed'),
      t('Origin の反射', 'Origin echoed'),
      t('認証情報の許可', 'credentials allowed'),
      t('許可リストの限定', 'allowlist scope'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (yes(reflect) && yes(cred)) {
      return {
        level: 'fix-now',
        title: t('任意のサイトが認証済みの応答を読める構成です', 'Any site can read authenticated responses'),
        reasons: [
          t('リクエストの Origin をそのまま許可しているため、どのサイトからでも認証済みの応答を読めます。', 'Echoing the request Origin lets any site read authenticated responses.'),
          t('利用者の Cookie を伴うリクエストに対して、攻撃者のサイトが応答本文を取得できます。', 'For requests carrying the user\'s cookies, the attacker\'s site gets the response body.'),
          t('ブラウザは「送信」ではなく「読み取り」を制限する仕組みなので、読み取りを許すと機密データが渡ります。', 'Browsers restrict reading, not sending; allowing reads hands over the data.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('Access-Control-Allow-Origin がリクエストごとに動的に変わっていないか。', 'Whether Access-Control-Allow-Origin changes per request.'),
          t('Vary: Origin が付いているか（キャッシュ汚染の確認）。', 'Whether Vary: Origin is present (cache poisoning check).'),
        ],
        mitigations: [
          t('許可オリジンを完全一致の一覧にし、その値だけを返す。', 'Use an exact-match allowlist and return only those values.'),
          t('認証情報が必要な場合はワイルドカードや反射を使わない。', 'Never use wildcards or reflection where credentials are needed.'),
          t('認可はサーバー側で別途行う（CORS は認可の代替ではない）。', 'Authorize on the server separately; CORS is not an authorization control.'),
        ],
        residualRisk: t('許可リストの運用漏れやサブドメインの乗っ取りで再発し得ます。', 'Allowlist maintenance gaps or a taken-over subdomain can reintroduce it.'),
        basis,
      };
    }

    if (yes(any) && yes(cred) && no(reflect)) {
      return {
        level: 'recommended',
        title: t('ワイルドカードと認証情報の併用は、ブラウザが応答を遮断します', 'Browsers block responses combining a wildcard with credentials'),
        reasons: [
          t('Access-Control-Allow-Origin: * と認証情報を併用しています。', 'A wildcard allow-origin is combined with credentials.'),
          t('仕様上この組み合わせは認められず、ブラウザは応答を JavaScript に渡しません。', 'The spec disallows that combination, so browsers do not hand the response to JavaScript.'),
          t('ただし設定不備であり、単純リクエストは送信されサーバー側で処理され得ます。', 'It is still a misconfiguration: simple requests are sent and may be processed server-side.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('認証情報が必要な応答で * を返していないか。', 'Whether responses requiring credentials return *.'),
          t('同一オリジンからの利用だけで足りないか（CORS 自体が不要な可能性）。', 'Whether same-origin use is enough (CORS may not be needed at all).'),
        ],
        mitigations: [
          t('認証情報を扱う場合は、完全一致の許可オリジンを返す。', 'Where credentials are used, return exact-match allowed origins.'),
          t('公開データのみ * を許可し、認証付きの経路と分ける。', 'Allow * only for public data, separate from authenticated paths.'),
        ],
        residualRisk: t('単純リクエストの副作用は、応答が読めなくても実行されます。', 'Side effects of simple requests happen even when the response cannot be read.'),
        basis,
      };
    }

    if (yes(reflect)) {
      return {
        level: 'recommended',
        title: t('Origin の反射は、意図しないサイトにも許可を与えます', 'Echoing the Origin grants access to unintended sites'),
        reasons: [
          t('リクエストの Origin をそのまま返しています。', 'The request Origin is returned as-is.'),
          t('認証情報を許可していなくても、想定外のオリジンに読み取りを許す可能性があります。', 'Even without credentials, this may allow reads from unintended origins.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('反射した Origin を検証する処理があるか。', 'Whether the echoed Origin is validated.'),
          t('許可リストと完全一致で比較しているか。', 'Whether it is compared against the allowlist by exact match.'),
        ],
        mitigations: [t('許可リストとの完全一致に変更し、一致した値だけを返す。', 'Switch to an exact-match allowlist and return only matching values.')],
        residualRisk: t('許可リストの照合が部分一致だと、攻撃者のドメインが通ります。', 'A partial-match allowlist lets an attacker domain through.'),
        basis,
      };
    }

    if (yes(any) && no(cred)) {
      return {
        level: 'recommended',
        title: t('公開データなら許容され得ますが、意図の確認が必要です', 'Acceptable for public data, but confirm the intent'),
        reasons: [
          t('任意のオリジンを許可していますが、認証情報は許可していません。', 'Any origin is allowed, but credentials are not.'),
          t('誰でも読める公開データであれば、ワイルドカードは一般的な設計です。', 'For genuinely public data, a wildcard is a common design.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('応答に個人情報や内部情報が含まれないか。', 'Whether responses include personal or internal data.')],
        mitigations: [t('公開範囲を明確にし、必要ならオリジン許可リストへ移行する。', 'Make the public scope explicit and move to an origin allowlist if needed.')],
        residualRisk: t('応答内容が変わると、情報公開の範囲が広がります。', 'If the response content changes, the exposed scope widens.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('CORS の許可設定を確認する必要があります', 'The CORS configuration needs checking'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('任意オリジンと認証情報の組み合わせで、影響が大きく変わります。', 'The combination of any-origin and credentials changes the impact a lot.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('実際の応答ヘッダー（Allow-Origin / Allow-Credentials / Vary）を確認する。', 'Inspect the actual response headers (Allow-Origin, Allow-Credentials, Vary).')],
        mitigations: [t('確認後、必要なオリジンだけを完全一致で許可する。', 'After confirming, allow only the needed origins by exact match.')],
        residualRisk: t('未確認の間は、任意サイトから読める前提で扱ってください。', 'Until confirmed, assume any site can read the response.'),
        basis,
      };
    }

    return {
      level: 'review',
      title: t('許可オリジンは限定されていますが、認可の確認を推奨します', 'Allowed origins are limited; still verify authorization'),
      reasons: [
        t('任意オリジンの許可はありません。', 'There is no any-origin allowance.'),
        tight === 'yes'
          ? t('許可リストは必要最小限に見えます。', 'The allowlist looks minimal.')
          : t('許可リストの範囲は追加確認が必要です。', 'The allowlist scope needs a closer look.'),
        t('CORS はブラウザの読み取り制御であり、サーバー側の認可を置き換えません。', 'CORS is a browser read control; it does not replace server-side authorization.'),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t('許可リストの各オリジンを実際に管理しているか。', 'Whether each allowed origin is actually under your control.'),
        t('認可が資源単位で行われているか。', 'Whether authorization is per resource.'),
      ],
      mitigations: [t('許可リストを定期的に見直し、認可をサーバー側で強制する。', 'Review the allowlist regularly and enforce authorization server-side.')],
      residualRisk: t('許可したオリジンが侵害されると、その権限で読まれます。', 'If an allowed origin is compromised, it reads with its own permissions.'),
      basis,
    };
  },
};
