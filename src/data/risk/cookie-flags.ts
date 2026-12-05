import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const cookieFlags: RiskTopic = {
  id: 'cookie-flags',
  title: 'Cookie の属性（Secure / HttpOnly / SameSite）',
  subtitle:
    'セッション Cookie の送信経路と読み取り可否から、盗聴・窃取・クロスサイト送信の成立条件を確認します。',
  lessonSlug: 'cookie-attributes',
  lessonTitle: 'Cookie 属性の設計',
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
  decide(answers) {
    const auth = answerOf(answers, 'authCookie');
    const secure = answerOf(answers, 'secureAttr');
    const httpOnly = answerOf(answers, 'httpOnly');
    const sameSite = answerOf(answers, 'sameSite');
    const https = answerOf(answers, 'httpsOnly');
    const plain = answerOf(answers, 'plainHttpReachable');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = [
      'authCookie',
      'secureAttr',
      'httpOnly',
      'sameSite',
      'httpsOnly',
      'plainHttpReachable',
    ];
    const labels = [
      '認証 Cookie か',
      'Secure',
      'HttpOnly',
      'SameSite',
      'HTTPS のみか',
      'HTTP 到達可否',
    ];
    const wafNote = waf
      ? 'WAF や監視は検知・被害低減には役立ちますが、Cookie の送信経路は変えません。優先度は上げたままにしています。'
      : '';
    const wafResidual = waf
      ? 'WAF があっても、平文で送られた Cookie を経路上で読むことは防げません。'
      : '平文経路が残る間は、同じネットワーク上の第三者がセッションを奪える可能性があります。';

    if (yes(https) && yes(plain)) {
      return {
        level: 'investigate',
        title: 'HTTPS のみと HTTP 到達可の回答が矛盾しています',
        reasons: [
          '「HTTPS でのみ配信」と「同じホストへ HTTP で到達できる」が同時に「はい」になっています。',
          'どちらかが誤っている可能性が高く、このままでは平文経路の有無を判断できません。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: [
          '同じホスト名で HTTP の待受が残っていないか（リダイレクトだけでなく接続自体）。',
          'HSTS の max-age と includeSubDomains の設定。',
          'CDN やロードバランサー側で HTTP を許可していないか。',
        ],
        mitigations: ['HTTP の待受を閉じ、HSTS を設定したうえで回答を修正する。'],
        residualRisk: '回答が矛盾している間は、リスクを正しく評価できません。',
        basis: BASIS,
      };
    }

    if (no(secure) && sameSite === 'none') {
      return {
        level: 'investigate',
        title: 'SameSite=None と Secure なしの回答が矛盾しています',
        reasons: [
          'SameSite=None を指定した Cookie は、Secure が無いとブラウザに拒否されます。',
          '実際には Secure が付いているか、SameSite が別の値である可能性があります。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: [
          '実際の Set-Cookie ヘッダーを確認する（開発者ツールの Application タブ）。',
          'フレームワークやセッションミドルウェアが自動で Secure を付けていないか。',
        ],
        mitigations: ['SameSite を Lax 以上に戻し、必要な場合だけ None + Secure にする。'],
        residualRisk: '回答が矛盾している間は、クロスサイト送信の可否を判断できません。',
        basis: BASIS,
      };
    }

    if (yes(auth) && no(secure) && (no(https) || yes(plain))) {
      return {
        level: 'fix-now',
        title: '認証 Cookie が平文で送信され得る状態です',
        reasons: [
          '認証・セッションに使われる Cookie です。',
          no(https)
            ? 'HTTPS のみの配信になっておらず、HTTP の経路が残っています。'
            : 'HTTP でも同じホストへ到達できます。',
          'Secure 属性が無い Cookie は、その HTTP 経路で平文送信され、経路上の第三者が読めます。',
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers),
          '利用者のブラウザとサーバーの間に、第三者が経路を観測できる状況を想定しています。',
        ],
        nextChecks: [
          'セッション Cookie に Secure が付いているか（Set-Cookie の実物）。',
          'HTTP の待受が残っている理由（リダイレクトのみか、CMS や管理画面か）。',
          'HSTS の max-age とサブドメインへの適用。',
        ],
        mitigations: [
          'セッション Cookie に Secure を付ける。',
          'HTTP の待受を閉じ、HSTS を設定する。',
          'リバースプロキシで X-Forwarded-Proto を正しく渡し、アプリ側が HTTPS と認識できるようにする。',
        ],
        residualRisk: wafResidual,
        basis: BASIS,
      };
    }

    if (yes(auth) && no(secure)) {
      return {
        level: 'recommended',
        title: 'Secure 属性が無く、平文経路が復活すると即座に露出します',
        reasons: [
          '認証 Cookie に Secure が付いていません。',
          '現時点で HTTP の経路は無いとの回答ですが、設定変更や別ホストの追加で平文送信に戻り得ます。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: [
          'HSTS が有効か（初回接続とサブドメインを含むか）。',
          'ステージングや旧ドメインなど、HTTP で到達できる別の入り口がないか。',
        ],
        mitigations: ['セッション Cookie に Secure を付ける（HTTPS 前提のサイトでは常に付ける）。'],
        residualRisk: 'HTTP の入り口が1つでも残ると、その経路で Cookie が平文送信されます。',
        basis: BASIS,
      };
    }

    if (yes(auth) && yes(secure) && no(httpOnly)) {
      return {
        level: 'recommended',
        title: 'XSS が成立したときにセッション ID を読まれます',
        reasons: [
          'Secure により平文経路の漏えいは抑えられています。',
          'HttpOnly が無いため、ページ上の JavaScript から Cookie を読めます。',
          'XSS が1箇所でも成立すると、セッションをそのまま奪われます。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: [
          'XSS の対策（出力エスケープ、CSP）が全ページで効いているか。',
          'Cookie を読む必要のある JavaScript が本当にあるか。',
        ],
        mitigations: ['セッション Cookie に HttpOnly を付ける。'],
        residualRisk: 'HttpOnly は XSS 自体を防ぎません。XSS 対策と併用が必要です。',
        basis: BASIS,
      };
    }

    if (yes(auth) && yes(secure) && yes(httpOnly) && (sameSite === 'unset' || sameSite === 'none')) {
      return {
        level: 'recommended',
        title:
          sameSite === 'unset'
            ? 'SameSite 未設定（主要ブラウザでは Lax）で、トップレベル遷移の GET は送信されます'
            : 'SameSite=None により、クロスサイトのリクエストでも送信されます',
        reasons: [
          'Secure と HttpOnly は設定されています。',
          sameSite === 'unset'
            ? 'SameSite 未設定は主要ブラウザで Lax として扱われ、トップレベルの GET 遷移では Cookie が送られます。既定の扱いは古いクライアントで保証されません。'
            : 'SameSite=None はクロスサイト送信を明示的に許可します（iframe 埋め込みや別サイトからの POST など）。',
          sameSite === 'unset'
            ? '状態変更を GET で行っている場合、リンクや画像から操作が成立し得ます。'
            : 'None が必要な機能（埋め込み決済など）以外では、不要に広い許可になります。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: [
          '状態変更の操作が GET で提供されていないか。',
          'SameSite=None を必要とする埋め込み機能が実際にあるか。',
          'CSRF トークンや Origin 検証を併用しているか。',
        ],
        mitigations: [
          'SameSite を Lax 以上にする（クロスサイト送信が必要な箇所だけ None + Secure）。',
          '状態変更は POST に限定し、CSRF トークンを併用する。',
        ],
        residualRisk: 'SameSite はブラウザごとの解釈や未対応クライアントの影響を受けます。',
        basis: BASIS,
      };
    }

    if (yes(auth) && yes(secure) && yes(httpOnly) && (sameSite === 'lax' || sameSite === 'strict')) {
      return {
        level: 'review',
        title: '主要な属性は揃っています。適用範囲を確認してください',
        reasons: [
          'Secure・HttpOnly・SameSite の主要な属性が設定されています。',
          sameSite === 'strict'
            ? 'Strict は別サイトからの遷移時に Cookie が送られず、ログイン状態が切れて見えることがあります。'
            : 'Lax はトップレベルの GET 遷移では送信されます。',
          '属性は Cookie の守備範囲を定めるもので、XSS や CSRF を単独で防ぐものではありません。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: [
          'Cookie の Domain が親ドメイン全体に広がっていないか。',
          'サブドメインや別ポートに、HTTP で到達できる経路が残っていないか。',
          'XSS と CSRF の対策が別途あるか。',
        ],
        mitigations: ['現状の属性を維持し、Cookie の Domain と送信経路を定期的に確認する。'],
        residualRisk: 'XSS が成立すれば、HttpOnly でもリクエスト送信自体は可能です。',
        basis: BASIS,
      };
    }

    if (no(auth) && yes(https) && no(plain)) {
      return {
        level: 'likely-na',
        title: '認証に使わない Cookie で、平文経路もありません',
        reasons: [
          '認証・セッションに使われていない Cookie です。',
          'HTTPS のみで配信され、HTTP の経路もありません。',
          '盗まれた場合の影響は、用途（設定・トラッキングなど）の機密性に依存します。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['Cookie の用途と、含まれる情報の機密性を確認する。'],
        mitigations: ['用途に応じて Secure / SameSite を設定する。'],
        residualRisk: '用途が変わって認証に使われると、評価も変わります。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: 'Cookie の送信経路と用途を確認する必要があります',
        reasons: [
          ...unknownNote(answers, ids, labels),
          '認証 Cookie かどうかと、HTTP の経路の有無で結論が大きく変わります。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: [
          'Set-Cookie の実物（Secure / HttpOnly / SameSite / Domain / Path）。',
          'HTTP で到達できる入り口が残っていないか。',
          'Cookie が認証以外に使われていないか。',
        ],
        mitigations: ['確認後、認証 Cookie には Secure・HttpOnly・SameSite を基本として付ける。'],
        residualRisk: '未確認の間は、露出し得る前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'investigate',
      title: '回答の組み合わせを確認してください',
      reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
      assumptions: commonAssumptions(answers),
      nextChecks: ['Set-Cookie の実物と、HTTP の経路を確認する。'],
      mitigations: ['認証 Cookie には Secure・HttpOnly・SameSite を付ける。'],
      residualRisk: '判断できない間は、安全側（露出し得る）で扱ってください。',
      basis: BASIS,
    };
  },
};



