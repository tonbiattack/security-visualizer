import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const cookieFlags: RiskTopic = {
  id: 'cookie-flags',
  title: 'Cookie の属性（Secure / HttpOnly / SameSite）',
  titleEn: 'Cookie attributes (Secure / HttpOnly / SameSite)',
  subtitle:
    'セッション Cookie の送信経路と読み取り可否から、盗聴・窃取・クロスサイト送信の成立条件を確認します。',
  subtitleEn:
    'Check how interception, theft and cross-site sending become possible, based on how the session cookie travels and who can read it.',
  lessonSlug: 'cookie-attributes',
  lessonTitle: 'Cookie 属性の設計',
  lessonTitleEn: 'Designing cookie attributes',
  questions: [
    EXPOSURE,
    {
      id: 'authCookie',
      label: 'この Cookie は認証・セッションに使われていますか',
      hint: 'ログイン状態の維持や API 認証に使う Cookie を指します。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'secureAttr',
      label: 'Secure 属性を付けていますか',
      hint: 'Secure が無い Cookie は、HTTP の経路でそのまま平文送信されます。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'httpOnly',
      label: 'HttpOnly 属性を付けていますか',
      hint: 'HttpOnly が無いと、XSS が成立したときに JavaScript から読まれます。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sameSite',
      label: 'SameSite の設定',
      hint: '主要ブラウザでは未設定は Lax として扱われます。None は Secure が必須です。',
      kind: 'choice',
      options: [
        { value: 'strict', label: 'Strict' },
        { value: 'lax', label: 'Lax' },
        { value: 'none', label: 'None' },
        { value: 'unset', label: '未設定' },
        { value: 'unknown', label: '不明' },
      ],
    },
    {
      id: 'httpsOnly',
      label: 'HTTPS でのみ配信していますか',
      hint: 'HTTP でも同じホストに到達できると、Secure の有無が効いてきます。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'plainHttpReachable',
      label: '同じホストへ HTTP で到達できますか',
      hint: 'リダイレクトのみの場合も、最初のリクエストは平文で送られます。',
      kind: 'yes-no-unknown',
    },
    {
      id: 'waf',
      label: 'WAF や監視などの補助的な対策はありますか',
      hint: '検知と被害低減には役立ちますが、Cookie の送信経路そのものは変えません。',
      kind: 'yes-no-unknown',
    },
  ],
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'authCookie',
      label: 'Is this cookie used for authentication or sessions?',
      hint: 'A cookie that maintains the logged-in state or authenticates API calls.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'secureAttr',
      label: 'Does it carry the Secure attribute?',
      hint: 'Without Secure, the cookie is sent in cleartext over any HTTP path.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'httpOnly',
      label: 'Does it carry the HttpOnly attribute?',
      hint: 'Without HttpOnly, JavaScript can read it when XSS succeeds.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sameSite',
      label: 'SameSite setting',
      hint: 'Major browsers treat unset as Lax. None requires Secure.',
      kind: 'choice',
      options: [
        { value: 'strict', label: 'Strict' },
        { value: 'lax', label: 'Lax' },
        { value: 'none', label: 'None' },
        { value: 'unset', label: 'Not set' },
        { value: 'unknown', label: 'Unknown' },
      ],
    },
    {
      id: 'httpsOnly',
      label: 'Is it served over HTTPS only?',
      hint: 'If the same host is reachable over HTTP, the Secure attribute matters.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'plainHttpReachable',
      label: 'Is the same host reachable over HTTP?',
      hint: 'Even with a redirect, the first request travels in cleartext.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'waf',
      label: 'Do you have supporting controls such as a WAF or monitoring?',
      hint: 'Helps detection and containment, but does not change how the cookie travels.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const auth = answerOf(answers, 'authCookie');
    const secure = answerOf(answers, 'secureAttr');
    const httpOnly = answerOf(answers, 'httpOnly');
    const sameSite = answerOf(answers, 'sameSite');
    const https = answerOf(answers, 'httpsOnly');
    const plain = answerOf(answers, 'plainHttpReachable');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = ['authCookie', 'secureAttr', 'httpOnly', 'sameSite', 'httpsOnly', 'plainHttpReachable'];
    const labels = [
      t('認証 Cookie か', 'auth cookie'),
      t('Secure', 'Secure'),
      t('HttpOnly', 'HttpOnly'),
      t('SameSite', 'SameSite'),
      t('HTTPS のみか', 'HTTPS only'),
      t('HTTP 到達可否', 'HTTP reachable'),
    ];
    const basis = t(BASIS, BASIS_EN);
    const wafNote = waf
      ? t(
          'WAF や監視は検知・被害低減には役立ちますが、Cookie の送信経路は変えません。優先度は上げたままにしています。',
          'A WAF or monitoring helps detection and containment, but does not change how the cookie travels. The priority stays raised.',
        )
      : '';
    const wafResidual = waf
      ? t(
          'WAF があっても、平文で送られた Cookie を経路上で読むことは防げません。',
          'Even with a WAF, a cookie sent in cleartext can be read on the path.',
        )
      : t(
          '平文経路が残る間は、同じネットワーク上の第三者がセッションを奪える可能性があります。',
          'While a cleartext path remains, a third party on the same network may steal the session.',
        );

    if (yes(https) && yes(plain)) {
      return {
        level: 'investigate',
        title: t('HTTPS のみと HTTP 到達可の回答が矛盾しています', 'HTTPS-only and HTTP-reachable conflict'),
        reasons: [
          t('「HTTPS でのみ配信」と「同じホストへ HTTP で到達できる」が同時に「はい」になっています。', 'You answered yes to both "served over HTTPS only" and "the same host is reachable over HTTP".'),
          t('どちらかが誤っている可能性が高く、このままでは平文経路の有無を判断できません。', 'One is probably wrong, and the cleartext path cannot be judged as is.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('同じホスト名で HTTP の待受が残っていないか（リダイレクトだけでなく接続自体）。', 'Whether an HTTP listener remains on the same host name (the connection, not just a redirect).'),
          t('HSTS の max-age と includeSubDomains の設定。', 'HSTS max-age and includeSubDomains.'),
          t('CDN やロードバランサー側で HTTP を許可していないか。', 'Whether the CDN or load balancer allows HTTP.'),
        ],
        mitigations: [t('HTTP の待受を閉じ、HSTS を設定したうえで回答を修正する。', 'Close the HTTP listener, enable HSTS, and correct the answers.')],
        residualRisk: t('回答が矛盾している間は、リスクを正しく評価できません。', 'While the answers conflict, the risk cannot be evaluated correctly.'),
        basis,
      };
    }

    if (no(secure) && sameSite === 'none') {
      return {
        level: 'investigate',
        title: t('SameSite=None と Secure なしの回答が矛盾しています', 'SameSite=None and no Secure conflict'),
        reasons: [
          t('SameSite=None を指定した Cookie は、Secure が無いとブラウザに拒否されます。', 'A cookie with SameSite=None is rejected by browsers unless it is Secure.'),
          t('実際には Secure が付いているか、SameSite が別の値である可能性があります。', 'Either Secure is actually present, or SameSite has a different value.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('実際の Set-Cookie ヘッダーを確認する（開発者ツールの Application タブ）。', 'Inspect the actual Set-Cookie header (Application tab in devtools).'),
          t('フレームワークやセッションミドルウェアが自動で Secure を付けていないか。', 'Whether the framework or session middleware adds Secure automatically.'),
        ],
        mitigations: [t('SameSite を Lax 以上に戻し、必要な場合だけ None + Secure にする。', 'Return SameSite to Lax or stricter; use None + Secure only where needed.')],
        residualRisk: t('回答が矛盾している間は、クロスサイト送信の可否を判断できません。', 'While the answers conflict, cross-site sending cannot be judged.'),
        basis,
      };
    }

    if (yes(auth) && no(secure) && (no(https) || yes(plain))) {
      return {
        level: 'fix-now',
        title: t('認証 Cookie が平文で送信され得る状態です', 'The authentication cookie can be sent in cleartext'),
        reasons: [
          t('認証・セッションに使われる Cookie です。', 'This cookie is used for authentication and sessions.'),
          no(https)
            ? t('HTTPS のみの配信になっておらず、HTTP の経路が残っています。', 'It is not HTTPS-only, so an HTTP path remains.')
            : t('HTTP でも同じホストへ到達できます。', 'The same host is reachable over HTTP.'),
          t('Secure 属性が無い Cookie は、その HTTP 経路で平文送信され、経路上の第三者が読めます。', 'A cookie without Secure travels in cleartext over that HTTP path and can be read by a third party.'),
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers, lang),
          t('利用者のブラウザとサーバーの間に、第三者が経路を観測できる状況を想定しています。', 'Assumes a third party can observe the path between the browser and the server.'),
        ],
        nextChecks: [
          t('セッション Cookie に Secure が付いているか（Set-Cookie の実物）。', 'Whether the session cookie has Secure (the actual Set-Cookie).'),
          t('HTTP の待受が残っている理由（リダイレクトのみか、CMS や管理画面か）。', 'Why the HTTP listener remains (redirect only, a CMS, or an admin panel).'),
          t('HSTS の max-age とサブドメインへの適用。', 'HSTS max-age and coverage of subdomains.'),
        ],
        mitigations: [
          t('セッション Cookie に Secure を付ける。', 'Add Secure to the session cookie.'),
          t('HTTP の待受を閉じ、HSTS を設定する。', 'Close the HTTP listener and enable HSTS.'),
          t('リバースプロキシで X-Forwarded-Proto を正しく渡し、アプリ側が HTTPS と認識できるようにする。', 'Pass X-Forwarded-Proto correctly from the reverse proxy so the app sees HTTPS.'),
        ],
        residualRisk: wafResidual,
        basis,
      };
    }

    if (yes(auth) && no(secure)) {
      return {
        level: 'recommended',
        title: t('Secure 属性が無く、平文経路が復活すると即座に露出します', 'Without Secure, restoring a cleartext path exposes it immediately'),
        reasons: [
          t('認証 Cookie に Secure が付いていません。', 'The authentication cookie lacks Secure.'),
          t('現時点で HTTP の経路は無いとの回答ですが、設定変更や別ホストの追加で平文送信に戻り得ます。', 'You report no HTTP path today, but a config change or another host can bring cleartext back.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('HSTS が有効か（初回接続とサブドメインを含むか）。', 'Whether HSTS is active (including first connection and subdomains).'),
          t('ステージングや旧ドメインなど、HTTP で到達できる別の入り口がないか。', 'Whether staging, an old domain or another entry point is reachable over HTTP.'),
        ],
        mitigations: [t('セッション Cookie に Secure を付ける（HTTPS 前提のサイトでは常に付ける）。', 'Add Secure to the session cookie (always, on HTTPS-only sites).')],
        residualRisk: t('HTTP の入り口が1つでも残ると、その経路で Cookie が平文送信されます。', 'One remaining HTTP entry point sends the cookie in cleartext.'),
        basis,
      };
    }

    if (yes(auth) && yes(secure) && no(httpOnly)) {
      return {
        level: 'recommended',
        title: t('XSS が成立したときにセッション ID を読まれます', 'The session ID is readable when XSS succeeds'),
        reasons: [
          t('Secure により平文経路の漏えいは抑えられています。', 'Secure limits leaks over cleartext paths.'),
          t('HttpOnly が無いため、ページ上の JavaScript から Cookie を読めます。', 'Without HttpOnly, JavaScript on the page can read the cookie.'),
          t('XSS が1箇所でも成立すると、セッションをそのまま奪われます。', 'One XSS anywhere takes over the session.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('XSS の対策（出力エスケープ、CSP）が全ページで効いているか。', 'Whether XSS defenses (output escaping, CSP) cover every page.'),
          t('Cookie を読む必要のある JavaScript が本当にあるか。', 'Whether any JavaScript really needs to read the cookie.'),
        ],
        mitigations: [t('セッション Cookie に HttpOnly を付ける。', 'Add HttpOnly to the session cookie.')],
        residualRisk: t('HttpOnly は XSS 自体を防ぎません。XSS 対策と併用が必要です。', 'HttpOnly does not prevent XSS; it must be paired with XSS defenses.'),
        basis,
      };
    }

    if (yes(auth) && yes(secure) && yes(httpOnly) && (sameSite === 'unset' || sameSite === 'none')) {
      return {
        level: 'recommended',
        title:
          sameSite === 'unset'
            ? t(
                'SameSite 未設定（主要ブラウザでは Lax）で、トップレベル遷移の GET は送信されます',
                'SameSite is unset (Lax in major browsers), so top-level GET navigations send the cookie',
              )
            : t('SameSite=None により、クロスサイトのリクエストでも送信されます', 'SameSite=None sends the cookie on cross-site requests too'),
        reasons: [
          t('Secure と HttpOnly は設定されています。', 'Secure and HttpOnly are set.'),
          sameSite === 'unset'
            ? t(
                'SameSite 未設定は主要ブラウザで Lax として扱われ、トップレベルの GET 遷移では Cookie が送られます。既定の扱いは古いクライアントで保証されません。',
                'Unset SameSite is treated as Lax in major browsers, so top-level GET navigations send the cookie. Older clients do not guarantee that default.',
              )
            : t(
                'SameSite=None はクロスサイト送信を明示的に許可します（iframe 埋め込みや別サイトからの POST など）。',
                'SameSite=None explicitly allows cross-site sending (embedded iframes, a POST from another site, and so on).',
              ),
          sameSite === 'unset'
            ? t('状態変更を GET で行っている場合、リンクや画像から操作が成立し得ます。', 'If state changes happen on GET, a link or image can trigger them.')
            : t('None が必要な機能（埋め込み決済など）以外では、不要に広い許可になります。', 'Outside features that genuinely need None (embedded payments, say), it is needlessly broad.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('状態変更の操作が GET で提供されていないか。', 'Whether any state-changing action is offered over GET.'),
          t('SameSite=None を必要とする埋め込み機能が実際にあるか。', 'Whether an embedded feature really needs SameSite=None.'),
          t('CSRF トークンや Origin 検証を併用しているか。', 'Whether CSRF tokens or Origin checks are used alongside.'),
        ],
        mitigations: [
          t('SameSite を Lax 以上にする（クロスサイト送信が必要な箇所だけ None + Secure）。', 'Use Lax or stricter, with None + Secure only where cross-site sending is needed.'),
          t('状態変更は POST に限定し、CSRF トークンを併用する。', 'Restrict state changes to POST and pair them with CSRF tokens.'),
        ],
        residualRisk: t('SameSite はブラウザごとの解釈や未対応クライアントの影響を受けます。', 'SameSite depends on each browser\'s interpretation and on clients that lack support.'),
        basis,
      };
    }

    if (yes(auth) && yes(secure) && yes(httpOnly) && (sameSite === 'lax' || sameSite === 'strict')) {
      return {
        level: 'review',
        title: t('主要な属性は揃っています。適用範囲を確認してください', 'The main attributes are in place; check the coverage'),
        reasons: [
          t('Secure・HttpOnly・SameSite の主要な属性が設定されています。', 'Secure, HttpOnly and SameSite are all set.'),
          sameSite === 'strict'
            ? t('Strict は別サイトからの遷移時に Cookie が送られず、ログイン状態が切れて見えることがあります。', 'With Strict, cross-site navigations carry no cookie, so the login state can appear lost.')
            : t('Lax はトップレベルの GET 遷移では送信されます。', 'Lax still sends the cookie on top-level GET navigations.'),
          t('属性は Cookie の守備範囲を定めるもので、XSS や CSRF を単独で防ぐものではありません。', 'Attributes define the cookie\'s scope; they do not by themselves stop XSS or CSRF.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('Cookie の Domain が親ドメイン全体に広がっていないか。', 'Whether the cookie Domain spans the whole parent domain.'),
          t('サブドメインや別ポートに、HTTP で到達できる経路が残っていないか。', 'Whether a subdomain or another port is reachable over HTTP.'),
          t('XSS と CSRF の対策が別途あるか。', 'Whether XSS and CSRF have separate defenses.'),
        ],
        mitigations: [t('現状の属性を維持し、Cookie の Domain と送信経路を定期的に確認する。', 'Keep the attributes and review the Domain and sending paths regularly.')],
        residualRisk: t('XSS が成立すれば、HttpOnly でもリクエスト送信自体は可能です。', 'With XSS, requests can still be sent even with HttpOnly.'),
        basis,
      };
    }

    if (no(auth) && yes(https) && no(plain)) {
      return {
        level: 'likely-na',
        title: t('認証に使わない Cookie で、平文経路もありません', 'A non-auth cookie with no cleartext path'),
        reasons: [
          t('認証・セッションに使われていない Cookie です。', 'This cookie is not used for authentication or sessions.'),
          t('HTTPS のみで配信され、HTTP の経路もありません。', 'It is served over HTTPS only, with no HTTP path.'),
          t('盗まれた場合の影響は、用途（設定・トラッキングなど）の機密性に依存します。', 'The impact of theft depends on the sensitivity of its purpose (preferences, tracking and so on).'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('Cookie の用途と、含まれる情報の機密性を確認する。', 'Check the purpose and the sensitivity of the data it holds.')],
        mitigations: [t('用途に応じて Secure / SameSite を設定する。', 'Set Secure / SameSite according to the purpose.')],
        residualRisk: t('用途が変わって認証に使われると、評価も変わります。', 'If its purpose changes to authentication, the evaluation changes too.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('Cookie の送信経路と用途を確認する必要があります', 'The cookie\'s sending paths and purpose need checking'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('認証 Cookie かどうかと、HTTP の経路の有無で結論が大きく変わります。', 'Whether it is an auth cookie and whether an HTTP path exists change the verdict a lot.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('Set-Cookie の実物（Secure / HttpOnly / SameSite / Domain / Path）。', 'The actual Set-Cookie (Secure, HttpOnly, SameSite, Domain, Path).'),
          t('HTTP で到達できる入り口が残っていないか。', 'Whether any entry point is reachable over HTTP.'),
          t('Cookie が認証以外に使われていないか。', 'Whether the cookie serves anything other than authentication.'),
        ],
        mitigations: [t('確認後、認証 Cookie には Secure・HttpOnly・SameSite を基本として付ける。', 'After confirming, make Secure, HttpOnly and SameSite the baseline for auth cookies.')],
        residualRisk: t('未確認の間は、露出し得る前提で扱ってください。', 'Until confirmed, assume it can be exposed.'),
        basis,
      };
    }

    return {
      level: 'investigate',
      title: t('回答の組み合わせを確認してください', 'Check the combination of answers'),
      reasons: [t('回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。', 'This combination does not match any known pattern.')],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [t('Set-Cookie の実物と、HTTP の経路を確認する。', 'Inspect the actual Set-Cookie and the HTTP paths.')],
      mitigations: [t('認証 Cookie には Secure・HttpOnly・SameSite を付ける。', 'Add Secure, HttpOnly and SameSite to auth cookies.')],
      residualRisk: t('判断できない間は、安全側（露出し得る）で扱ってください。', 'While uncertain, assume the worse case (it can be exposed).'),
      basis,
    };
  },
};
