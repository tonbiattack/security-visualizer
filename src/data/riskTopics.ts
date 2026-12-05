import {
  answerOf,
  commonAssumptions,
  hasUnknown,
  unknownNote,
  type RiskAnswers,
  type RiskAssessment,
  type RiskQuestion,
  type RiskTopicId,
} from '../lib/risk';

export interface RiskTopic {
  id: RiskTopicId;
  title: string;
  subtitle: string;
  lessonSlug: string;
  lessonTitle: string;
  questions: RiskQuestion[];
  decide: (answers: RiskAnswers) => RiskAssessment;
}

export type { RiskTopicId };

const EXPOSURE: RiskQuestion = {
  id: 'exposure',
  label: 'この機能の公開範囲',
  hint: '「社内だけ」は安全の根拠になりません。端末侵害や内部不正からの到達も想定します。',
  kind: 'exposure',
};

function yes(value: unknown): boolean {
  return value === 'yes';
}

function no(value: unknown): boolean {
  return value === 'no';
}

const BASIS = 'OWASP Risk Rating Methodology と CVSS v4.0 の考え方を参考にした簡易評価です。';

export const RISK_TOPICS: RiskTopic[] = [
  {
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
        hint: '未設定はブラウザ既定の Lax として扱われます。None は Secure が必須です。',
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
              ? 'SameSite 未設定（Lax 既定）で、トップレベル遷移の GET は送信されます'
              : 'SameSite=None により、クロスサイトのリクエストでも送信されます',
          reasons: [
            'Secure と HttpOnly は設定されています。',
            sameSite === 'unset'
              ? 'SameSite 未設定はブラウザ既定の Lax として扱われ、トップレベルの GET 遷移では Cookie が送られます。'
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
  },
  {
    id: 'csrf',
    title: 'CSRF（クロスサイトリクエストフォージェリ）',
    subtitle: '状態変更操作・Cookie 認証・対策の有無から、他サイトからの操作成立を確認します。',
    lessonSlug: 'csrf',
    lessonTitle: 'CSRF と対策',
    questions: [
      EXPOSURE,
      {
        id: 'stateChanging',
        label: '状態を変える操作がありますか',
        hint: '投稿・削除・送金・設定変更など、結果が残る操作を指します。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'cookieAuth',
        label: 'Cookie で認証していますか',
        hint: 'Authorization ヘッダーなど、ブラウザが自動付与しない認証なら CSRF は成立しにくくなります。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'tokenCheck',
        label: 'CSRF トークンを検証していますか',
        hint: 'セッションごとに発行し、状態変更リクエストで照合しているか。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'samesiteOrOrigin',
        label: 'SameSite か Origin 検証の対策がありますか',
        hint: 'SameSite=Lax/Strict、または Origin / Referer の検証。',
        kind: 'yes-no-unknown',
      },
    ],
    decide(answers) {
      const state = answerOf(answers, 'stateChanging');
      const cookie = answerOf(answers, 'cookieAuth');
      const token = answerOf(answers, 'tokenCheck');
      const samesite = answerOf(answers, 'samesiteOrOrigin');
      const ids = ['stateChanging', 'cookieAuth', 'tokenCheck', 'samesiteOrOrigin'];
      const labels = ['状態変更の有無', 'Cookie 認証か', 'トークン検証', 'SameSite / Origin'];

      if (no(state)) {
        return {
          level: 'likely-na',
          title: '状態を変える操作がないため、CSRF の成立条件がありません',
          reasons: ['参照のみの機能では、CSRF で成立する操作がありません。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['今後、状態変更の API を追加する予定がないか。'],
          mitigations: ['状態変更を追加する時点で、トークンと SameSite を設計に入れる。'],
          residualRisk: '機能追加時に条件が変わります。',
          basis: BASIS,
        };
      }

      if (yes(state) && yes(cookie) && no(token) && no(samesite)) {
        return {
          level: 'fix-now',
          title: '他サイトから状態変更を成立させられる構成です',
          reasons: [
            '状態を変える操作があり、Cookie 認証が使われています。',
            'CSRF トークンの照合がなく、SameSite / Origin の防御もありません。',
            '攻撃者は自サイトにフォームや fetch を置くだけで、利用者の Cookie を伴うリクエストを送れます。',
          ],
          assumptions: [
            ...commonAssumptions(answers),
            '利用者がログイン済みで、攻撃ページを開く状況を想定しています。',
          ],
          nextChecks: [
            '状態変更のエンドポイントをすべて列挙する（GET で状態変更していないか）。',
            'Cookie の SameSite 設定と、クロスサイト送信が必要な機能の有無を確認する。',
          ],
          mitigations: [
            '状態変更リクエストに CSRF トークンを必須にし、サーバーで照合する。',
            'セッション Cookie を SameSite=Lax 以上にする。',
            'Origin / Referer の検証を追加する（多層防御）。',
          ],
          residualRisk: 'トークンが推測可能、または XSS が併存する場合は防御が破られます。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'CSRF の成立条件を確認する必要があります',
          reasons: [
            ...unknownNote(answers, ids, labels),
            '状態変更・Cookie 認証・対策の組み合わせで結論が変わります。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: [
            '状態変更 API の認証方式（Cookie か、ヘッダーか）を確認する。',
            'CSRF トークンの発行・照合箇所を確認する。',
          ],
          mitigations: ['確認後、トークン + SameSite の併用を基本にする。'],
          residualRisk: '未確認の間は、成立し得る前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: yes(token) && yes(samesite) ? 'review' : 'recommended',
        title: yes(token) && yes(samesite) ? '主要な対策はありますが、適用範囲を確認してください' : 'CSRF 対策を追加することを推奨します',
        reasons: [
          yes(token) ? 'CSRF トークンの照合があります。' : 'CSRF トークンの照合がありません。',
          yes(samesite) ? 'SameSite または Origin 検証があります。' : 'SameSite / Origin の防御がありません。',
          'どちらか一方だけでは、実装の抜けや XSS 併存時に破られ得ます。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: [
          'トークンがセッション単位で発行され、全の状態変更で照合されているか。',
          'SameSite=None が必要な機能がないか。',
        ],
        mitigations: ['トークンと SameSite を併用し、状態変更は POST に限定する。'],
        residualRisk: 'XSS が成立するとトークンを読まれるため、XSS 対策と併用が必要です。',
        basis: BASIS,
      };
    },
  },
  {
    id: 'cors',
    title: 'CORS（クロスオリジン資源共有）',
    subtitle: '許可オリジンと認証情報の組み合わせから、他サイトからの読み取り可否を確認します。',
    lessonSlug: 'same-origin-cors',
    lessonTitle: '同一オリジンポリシーと CORS',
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
    decide(answers) {
      const any = answerOf(answers, 'allowAnyOrigin');
      const reflect = answerOf(answers, 'reflectOrigin');
      const cred = answerOf(answers, 'credentials');
      const tight = answerOf(answers, 'allowlistTight');
      const ids = ['allowAnyOrigin', 'reflectOrigin', 'credentials', 'allowlistTight'];
      const labels = ['任意オリジン許可', 'Origin の反射', '認証情報の許可', '許可リストの限定'];

      if (yes(reflect) && yes(cred)) {
        return {
          level: 'fix-now',
          title: '任意のサイトが認証済みの応答を読める構成です',
          reasons: [
            'リクエストの Origin をそのまま許可しているため、どのサイトからでも認証済みの応答を読めます。',
            '利用者の Cookie を伴うリクエストに対して、攻撃者のサイトが応答本文を取得できます。',
            'ブラウザは「送信」ではなく「読み取り」を制限する仕組みなので、読み取りを許すと機密データが渡ります。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: [
            'Access-Control-Allow-Origin がリクエストごとに動的に変わっていないか。',
            'Vary: Origin が付いているか（キャッシュ汚染の確認）。',
          ],
          mitigations: [
            '許可オリジンを完全一致の一覧にし、その値だけを返す。',
            '認証情報が必要な場合はワイルドカードや反射を使わない。',
            '認可はサーバー側で別途行う（CORS は認可の代替ではない）。',
          ],
          residualRisk: '許可リストの運用漏れやサブドメインの乗っ取りで再発し得ます。',
          basis: BASIS,
        };
      }

      if (yes(any) && yes(cred) && no(reflect)) {
        return {
          level: 'recommended',
          title: 'ワイルドカードと認証情報の併用は、ブラウザが応答を遮断します',
          reasons: [
            'Access-Control-Allow-Origin: * と認証情報を併用しています。',
            '仕様上この組み合わせは認められず、ブラウザは応答を JavaScript に渡しません。',
            'ただし設定不備であり、単純リクエストは送信されサーバー側で処理され得ます。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: [
            '認証情報が必要な応答で * を返していないか。',
            '同一オリジンからの利用だけで足りないか（CORS 自体が不要な可能性）。',
          ],
          mitigations: [
            '認証情報を扱う場合は、完全一致の許可オリジンを返す。',
            '公開データのみ * を許可し、認証付きの経路と分ける。',
          ],
          residualRisk: '単純リクエストの副作用は、応答が読めなくても実行されます。',
          basis: BASIS,
        };
      }

      if (yes(reflect)) {
        return {
          level: 'recommended',
          title: 'Origin の反射は、意図しないサイトにも許可を与えます',
          reasons: [
            'リクエストの Origin をそのまま返しています。',
            '認証情報を許可していなくても、想定外のオリジンに読み取りを許す可能性があります。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['反射した Origin を検証する処理があるか。', '許可リストと完全一致で比較しているか。'],
          mitigations: ['許可リストとの完全一致に変更し、一致した値だけを返す。'],
          residualRisk: '許可リストの照合が部分一致だと、攻撃者のドメインが通ります。',
          basis: BASIS,
        };
      }

      if (yes(any) && no(cred)) {
        return {
          level: 'recommended',
          title: '公開データなら許容され得ますが、意図の確認が必要です',
          reasons: [
            '任意のオリジンを許可していますが、認証情報は許可していません。',
            '誰でも読める公開データであれば、ワイルドカードは一般的な設計です。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['応答に個人情報や内部情報が含まれないか。'],
          mitigations: ['公開範囲を明確にし、必要ならオリジン許可リストへ移行する。'],
          residualRisk: '応答内容が変わると、情報公開の範囲が広がります。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'CORS の許可設定を確認する必要があります',
          reasons: [
            ...unknownNote(answers, ids, labels),
            '任意オリジンと認証情報の組み合わせで、影響が大きく変わります。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['実際の応答ヘッダー（Allow-Origin / Allow-Credentials / Vary）を確認する。'],
          mitigations: ['確認後、必要なオリジンだけを完全一致で許可する。'],
          residualRisk: '未確認の間は、任意サイトから読める前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'review',
        title: '許可オリジンは限定されていますが、認可の確認を推奨します',
        reasons: [
          '任意オリジンの許可はありません。',
          tight === 'yes' ? '許可リストは必要最小限に見えます。' : '許可リストの範囲は追加確認が必要です。',
          'CORS はブラウザの読み取り制御であり、サーバー側の認可を置き換えません。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['許可リストの各オリジンを実際に管理しているか。', '認可が資源単位で行われているか。'],
        mitigations: ['許可リストを定期的に見直し、認可をサーバー側で強制する。'],
        residualRisk: '許可したオリジンが侵害されると、その権限で読まれます。',
        basis: BASIS,
      };
    },
  },
  {
    id: 'hsts',
    title: 'HSTS（HTTPS 強制）',
    subtitle: '平文 HTTP の到達可否と HSTS の有無から、最初の通信の保護を確認します。',
    lessonSlug: 'http-tls',
    lessonTitle: 'HTTP・HTTPS・TLS',
    questions: [
      EXPOSURE,
      {
        id: 'plainHttpReachable',
        label: '同じホストへ HTTP で到達できますか',
        hint: 'リダイレクトで HTTPS へ送る場合も、最初のリクエストは平文です。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'hsts',
        label: 'HSTS ヘッダーを返していますか',
        hint: 'Strict-Transport-Security: max-age=... を HTTPS の応答で返しているか。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'redirectOnly',
        label: 'HTTP はリダイレクトのみで運用していますか',
        hint: 'リダイレクトは最初の平文リクエストを防ぎません。',
        kind: 'yes-no-unknown',
      },
    ],
    decide(answers) {
      const plain = answerOf(answers, 'plainHttpReachable');
      const hsts = answerOf(answers, 'hsts');
      const redirect = answerOf(answers, 'redirectOnly');
      const ids = ['plainHttpReachable', 'hsts'];
      const labels = ['HTTP 到達可否', 'HSTS の有無'];

      if (yes(plain) && no(hsts)) {
        return {
          level: 'recommended',
          title: '最初の HTTP リクエストが平文のまま届きます',
          reasons: [
            'HTTP で同じホストへ到達できます。',
            'HSTS が無いため、ブラウザは最初のアクセスを HTTP で送ります。',
            yes(redirect)
              ? 'リダイレクトで HTTPS へ送っていても、リダイレクト前のリクエストは平文で観測・改ざんできます。'
              : 'リダイレクトの有無に関わらず、最初の平文リクエストが残ります。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['HTTPS 応答に Strict-Transport-Security が付いているか。', 'max-age と includeSubDomains の設定値。'],
          mitigations: [
            'HTTPS 応答で HSTS を返す（max-age を十分長く、必要なら includeSubDomains）。',
            'HTTP は 301 で HTTPS へリダイレクトし続ける。',
          ],
          residualRisk: 'HSTS の初回適用前や、preload 未登録の初回訪問では平文リクエストが残ります。',
          basis: BASIS,
        };
      }

      if (no(plain) && no(hsts)) {
        return {
          level: 'likely-na',
          title: 'HTTP で到達できないため、HSTS の欠如による影響は限定的です',
          reasons: ['HTTP の待受が無い、または到達できない構成です。', '平文の経路が無いため、HSTS が無くても最初のリクエストは暗号化されます。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['別ポートや別ホスト名で HTTP が待ち受けていないか。', '将来 HTTP を有効化する予定がないか。'],
          mitigations: ['構成変更に備えて HSTS を設定しておく。'],
          residualRisk: 'HTTP を有効化した時点で条件が変わります。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'HTTP の到達可否と HSTS の有無を確認してください',
          reasons: [...unknownNote(answers, ids, labels), 'どちらか一方の回答で結論が変わります。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['HTTP の応答有無を確認する。', 'HTTPS 応答の HSTS ヘッダーを確認する。'],
          mitigations: ['確認後、HTTP を閉じるか HSTS を設定する。'],
          residualRisk: '未確認の間は、平文経路が残る前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'review',
        title: 'HSTS は設定されています。適用範囲を確認してください',
        reasons: ['HSTS ヘッダーがあります。', 'max-age が短い、includeSubDomains が無い場合は保護が限定的です。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['max-age の値と includeSubDomains の有無。', 'preload の要否。'],
        mitigations: ['max-age を延ばし、サブドメインまで対象にする。'],
        residualRisk: '初回訪問や preload 未登録の環境では、依然として平文の余地があります。',
        basis: BASIS,
      };
    },
  },
  {
    id: 'csp',
    title: 'CSP（Content Security Policy）',
    subtitle: '入力の反映とインラインスクリプトの有無から、XSS 時の実行緩和を確認します。',
    lessonSlug: 'csp-clickjacking',
    lessonTitle: 'CSP とクリックジャッキング',
    questions: [
      EXPOSURE,
      {
        id: 'userInputRendered',
        label: '利用者の入力を画面に表示していますか',
        hint: 'コメント・検索語・プロフィールなど、入力が HTML に反映される箇所。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'inlineScripts',
        label: 'インラインスクリプトや unsafe-inline 相当の実装がありますか',
        hint: 'onclick 属性、<script> 直書き、eval など。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'cspPresent',
        label: 'CSP ヘッダーを返していますか',
        hint: 'Content-Security-Policy（または Report-Only）の有無。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'nonceOrHash',
        label: 'nonce か hash でスクリプトを限定していますか',
        hint: 'unsafe-inline を外し、nonce / hash / strict-dynamic で許可しているか。',
        kind: 'yes-no-unknown',
      },
    ],
    decide(answers) {
      const input = answerOf(answers, 'userInputRendered');
      const inline = answerOf(answers, 'inlineScripts');
      const csp = answerOf(answers, 'cspPresent');
      const nonce = answerOf(answers, 'nonceOrHash');
      const ids = ['userInputRendered', 'inlineScripts', 'cspPresent', 'nonceOrHash'];
      const labels = ['入力の表示', 'インラインスクリプト', 'CSP の有無', 'nonce / hash'];

      if (no(csp) && yes(inline) && yes(input)) {
        return {
          level: 'recommended',
          title: 'XSS が成立したときに実行を止める層がありません',
          reasons: [
            '利用者の入力が画面に反映されています。',
            'インラインスクリプトを許す実装があり、CSP による制限もありません。',
            'エスケープ漏れが 1 箇所でもあれば、そのままスクリプトが実行されます。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['出力箇所ごとのエスケープ（HTML・属性・JS・URL）を確認する。', 'CSP を導入する場合の既存スクリプトの棚卸し。'],
          mitigations: [
            '出力時の文脈別エスケープを最優先で修正する。',
            'CSP を nonce / hash ベースで導入し、unsafe-inline を外す。',
          ],
          residualRisk: 'CSP は XSS の緩和であり、エスケープ漏れ自体は別途修正が必要です。',
          basis: BASIS,
        };
      }

      if (no(csp)) {
        return {
          level: 'recommended',
          title: 'CSP が無く、XSS 時の緩和層がありません',
          reasons: [
            'CSP ヘッダーが返っていません。',
            yes(input)
              ? '入力の反映箇所があるため、XSS が成立した場合の影響を抑える層が必要です。'
              : '現時点で入力の反映が無くても、将来の変更や第三者スクリプトの侵害に備えられます。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['既存のインラインスクリプトと外部スクリプトの一覧。', 'Report-Only で違反を観測できるか。'],
          mitigations: ['Report-Only から始め、nonce / hash ベースの CSP へ移行する。'],
          residualRisk: 'CSP が無い間は、XSS 成立時の被害が大きくなります。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'CSP と入力の扱いを確認する必要があります',
          reasons: [...unknownNote(answers, ids, labels), 'CSP の有無だけでなく、入力の反映とインラインの有無で評価が変わります。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['応答ヘッダーの CSP を確認する。', '入力の反映箇所とインラインスクリプトを棚卸しする。'],
          mitigations: ['確認後、nonce / hash ベースの CSP を設計する。'],
          residualRisk: '未確認の間は、XSS が成立し得る前提で扱ってください。',
          basis: BASIS,
        };
      }

      if (yes(csp) && yes(inline) && no(nonce)) {
        return {
          level: 'recommended',
          title: 'CSP はありますが、インライン許可が残っています',
          reasons: ['CSP ヘッダーがあります。', 'インラインスクリプトを許す指定があり、XSS 時の緩和効果が弱まっています。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['unsafe-inline が残っているディレクティブ。', 'nonce / hash へ移行できるか。'],
          mitigations: ['unsafe-inline を外し、nonce か hash で許可する。'],
          residualRisk: 'インライン許可が残る限り、CSP の防御効果は限定的です。',
          basis: BASIS,
        };
      }

      return {
        level: 'review',
        title: 'CSP の適用範囲を確認してください',
        reasons: ['CSP ヘッダーがあり、大きな抜けは見当たりません。', 'frame-ancestors や object-src など、目的に合ったディレクティブか確認が必要です。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['frame-ancestors の設定（クリックジャッキング対策）。', 'Report-Only での違反観測。'],
        mitigations: ['frame-ancestors を none か self にし、違反レポートを監視する。'],
        residualRisk: 'CSP は多層防御の一層であり、単体で XSS を防ぐものではありません。',
        basis: BASIS,
      };
    },
  },
  {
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
  },
  {
    id: 'sql-injection',
    title: 'SQL インジェクション',
    subtitle: '外部入力の到達・プレースホルダ・DB 権限から、読み取りと書き換えの成立を確認します。',
    lessonSlug: 'sql-injection',
    lessonTitle: 'SQL インジェクション',
    questions: [
      EXPOSURE,
      {
        id: 'inputReaches',
        label: '外部からの入力が SQL の組み立てに届きますか',
        hint: '検索条件・並び順・ID など、画面や API から受け取る値。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'parameterized',
        label: '値の埋め込みにプレースホルダを使っていますか',
        hint: '`WHERE id = ?` のように、値と構文を分けて渡しているか。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'identifierInput',
        label: 'テーブル名・列名・並び順を入力から組み立てていますか',
        hint: 'プレースホルダでは識別子を渡せないため、許可リストが必要になります。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'dbPrivilege',
        label: 'アプリが使う DB アカウントの権限',
        hint: '参照だけか、更新・削除・管理まで可能か。',
        kind: 'choice',
        options: [
          { value: 'read', label: '参照のみ' },
          { value: 'write', label: '更新・削除も可' },
          { value: 'admin', label: '管理権限' },
          { value: 'unknown', label: '不明' },
        ],
      },
      {
        id: 'sensitiveData',
        label: '同じ DB に機密性の高いデータがありますか',
        hint: '個人情報・認証情報・契約情報など。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'waf',
        label: 'WAF や監視がありますか',
        hint: '検知には役立ちますが、プレースホルダの代わりにはなりません。',
        kind: 'yes-no-unknown',
      },
    ],
    decide(answers) {
      const reaches = answerOf(answers, 'inputReaches');
      const param = answerOf(answers, 'parameterized');
      const identifier = answerOf(answers, 'identifierInput');
      const privilege = answerOf(answers, 'dbPrivilege');
      const sensitive = answerOf(answers, 'sensitiveData');
      const waf = yes(answerOf(answers, 'waf'));
      const ids = ['inputReaches', 'parameterized', 'identifierInput', 'dbPrivilege', 'sensitiveData'];
      const labels = ['入力の到達', 'プレースホルダ', '識別子の組み立て', 'DB 権限', '機密データ'];
      const wafNote = waf
        ? 'WAF や監視は既知のパターンの検知に役立ちますが、構文のばらつきやエンコードで通過し得ます。優先度は下げません。'
        : '';

      if (no(reaches)) {
        return {
          level: 'likely-na',
          title: 'SQL の組み立てに外部入力が届いていません',
          reasons: [
            '画面や API からの入力が、SQL の文字列に到達しない構成です。',
            '内部のバッチや別システムからの入力は、この回答に含まれていない可能性があります。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['バッチ・管理ツール・別サービス経由の入力が無いか。', '将来、検索条件を追加する予定がないか。'],
          mitigations: ['入力を受け取る時点で、値と構文を分ける設計を維持する。'],
          residualRisk: '入力の経路が増えた時点で条件が変わります。',
          basis: BASIS,
        };
      }

      if (yes(reaches) && no(param)) {
        const severe = yes(identifier) || privilege === 'write' || privilege === 'admin' || yes(sensitive);
        return {
          level: severe ? 'fix-now' : 'recommended',
          title: severe
            ? '入力が SQL の構文として解釈され、読み取り・書き換えが成立し得ます'
            : '入力が SQL の構文として解釈されます（参照のみの権限）',
          reasons: [
            '外部入力が、SQL の文字列にそのまま埋め込まれています。',
            yes(identifier)
              ? 'テーブル名・列名・並び順も入力から組み立てており、引用符の外側に構文を差し込めます。'
              : '値の位置に引用符やコメントを差し込むことで、条件を書き換えられます。',
            privilege === 'admin'
              ? 'DB アカウントが管理権限を持ち、他のスキーマや設定にも影響が及びます。'
              : privilege === 'write'
                ? '更新・削除が可能なため、データの改ざん・削除まで成立します。'
                : '参照のみの権限でも、機密データの読み取りは成立します。',
            wafNote,
          ].filter(Boolean),
          assumptions: [
            ...commonAssumptions(answers),
            '攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。',
          ],
          nextChecks: [
            'SQL を組み立てている箇所をすべて列挙する（ORM の生クエリを含む）。',
            'DB アカウントの権限を最小化できるか。',
            'エラー表示から DB の構造が漏れていないか。',
          ],
          mitigations: [
            '値はプレースホルダ（バインド変数）で渡す。',
            '識別子は許可リストと照合する。',
            'DB アカウントの権限を参照・必要最小限に絞る。',
          ],
          residualRisk: 'プレースホルダ以外の箇所（識別子・並び順）に、同様の組み立てが残っていないか確認が必要です。',
          basis: BASIS,
        };
      }

      if (yes(reaches) && yes(param) && yes(identifier)) {
        return {
          level: 'recommended',
          title: '識別子の組み立てに、入力が残っています',
          reasons: [
            '値はプレースホルダで安全に渡しています。',
            'テーブル名・列名・並び順はプレースホルダで扱えないため、入力が構文の一部になっています。',
            '許可リストに無い値を拒否しないと、構文の差し込みが成立します。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['識別子を受け取る画面・API を列挙する。', '許可リストの値が固定されているか。'],
          mitigations: ['識別子は固定の許可リストと完全一致で照合する。'],
          residualRisk: '許可リストの追加時に、外部入力を受け入れないようレビューが必要です。',
          basis: BASIS,
        };
      }

      if (yes(reaches) && yes(param)) {
        return {
          level: 'review',
          title: '値は安全に渡しています。権限と別経路を確認してください',
          reasons: [
            '値の埋め込みにプレースホルダを使っています。',
            '識別子の組み立ては無いとの回答です。',
            'DB 権限が広い、またはエラー表示が詳細な場合は、別の経路で影響が広がります。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['ORM の生クエリ・管理画面・バッチに、文字列連結が残っていないか。', 'DB 権限が最小化されているか。'],
          mitigations: ['現状の実装を維持し、新規のクエリ追加時にレビューする。'],
          residualRisk: '新しく追加されたクエリで、プレースホルダが漏れる可能性があります。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'SQL の組み立て方と到達経路を確認してください',
          reasons: [...unknownNote(answers, ids, labels), 'プレースホルダの有無で結論が大きく変わります。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['クエリの組み立て箇所と、入力の出所を突き合わせる。', 'DB アカウントの権限を確認する。'],
          mitigations: ['確認後、値はプレースホルダ・識別子は許可リストを基本とする。'],
          residualRisk: '未確認の間は、成立し得る前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'investigate',
        title: '回答の組み合わせを確認してください',
        reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['クエリの組み立て箇所を確認する。'],
        mitigations: ['値はプレースホルダで渡す。'],
        residualRisk: '判断できない間は、安全側で扱ってください。',
        basis: BASIS,
      };
    },
  },
  {
    id: 'traversal',
    title: 'ディレクトリトラバーサル',
    subtitle: '入力のパス解決と許可範囲から、基準ディレクトリの外を読めるかを確認します。',
    lessonSlug: 'directory-traversal',
    lessonTitle: 'ディレクトリトラバーサル',
    questions: [
      EXPOSURE,
      {
        id: 'inputToPath',
        label: '利用者の入力がファイルパスに使われますか',
        hint: 'ダウンロード・画像表示・テンプレート読み込みなど。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'normalized',
        label: '解決後のパスを正規化し、基準ディレクトリを確認していますか',
        hint: '`path.resolve` の結果が許可範囲の内側かを確認する。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'allowlist',
        label: '読み込めるファイルを許可リストで限定していますか',
        hint: '拡張子だけではなく、ファイル名そのものを列挙する。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'leastPrivilege',
        label: '読み込みプロセスの権限は最小限ですか',
        hint: '公開ディレクトリ以外を読めないアカウントか。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'sensitiveFiles',
        label: '同じホストに機密ファイルがありますか',
        hint: '設定ファイル・認証情報・顧客データなど。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'waf',
        label: 'WAF や監視がありますか',
        hint: '`../` のパターン検知には役立ちますが、エンコードで通過し得ます。',
        kind: 'yes-no-unknown',
      },
    ],
    decide(answers) {
      const input = answerOf(answers, 'inputToPath');
      const normalized = answerOf(answers, 'normalized');
      const allowlist = answerOf(answers, 'allowlist');
      const least = answerOf(answers, 'leastPrivilege');
      const sensitive = answerOf(answers, 'sensitiveFiles');
      const waf = yes(answerOf(answers, 'waf'));
      const ids = ['inputToPath', 'normalized', 'allowlist', 'leastPrivilege', 'sensitiveFiles'];
      const labels = ['入力の利用', '正規化と範囲確認', '許可リスト', '最小権限', '機密ファイル'];
      const wafNote = waf
        ? 'WAF の `../` 検知は、エンコードや重複した区切り文字で回避され得ます。根本対策の代わりにはなりません。'
        : '';

      if (no(input)) {
        return {
          level: 'likely-na',
          title: '利用者の入力がファイルパスに使われていません',
          reasons: ['ダウンロードや読み込みの対象が、固定のファイル名・ID から決まっています。', wafNote].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['将来、ファイル名を入力から受け取る予定がないか。'],
          mitigations: ['入力をパスに使う場合は、解決後の範囲確認を設計に入れる。'],
          residualRisk: '機能追加時に条件が変わります。',
          basis: BASIS,
        };
      }

      if (yes(input) && no(normalized) && no(allowlist)) {
        return {
          level: yes(sensitive) ? 'fix-now' : 'recommended',
          title: yes(sensitive)
            ? '`../` で基準ディレクトリの外の機密ファイルを読める構成です'
            : '`../` で基準ディレクトリの外を読める構成です',
          reasons: [
            '利用者の入力が、そのままファイルパスとして解決されます。',
            '正規化後の範囲確認も、ファイル名の許可リストもありません。',
            yes(sensitive)
              ? '同じホストに機密ファイルがあるため、読み取りの影響が大きくなります。'
              : '機密ファイルが無くても、内部の構成を知る手がかりになります。',
            wafNote,
          ].filter(Boolean),
          assumptions: [
            ...commonAssumptions(answers),
            '攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。',
          ],
          nextChecks: [
            'ファイルパスを組み立てている箇所を列挙する。',
            '読み込みプロセスの権限と、公開ディレクトリの範囲を確認する。',
            'エラー表示からファイルの存在が分からないか。',
          ],
          mitigations: [
            '解決後のパスが基準ディレクトリの内側かを確認する。',
            'ファイル名は許可リストと照合する。',
            '読み込みプロセスの権限を最小化する。',
          ],
          residualRisk: 'シンボリックリンクや OS ごとの解釈差が残ります。実体パスの確認も検討します。',
          basis: BASIS,
        };
      }

      if (yes(input) && yes(normalized) && no(allowlist)) {
        return {
          level: 'recommended',
          title: '範囲確認はありますが、許可リストがありません',
          reasons: [
            '正規化後に基準ディレクトリの内側であることを確認しています。',
            '内側のファイルであれば、任意の名前を読めます（別利用者のファイルなど）。',
            yes(least) ? '' : '読み込みプロセスの権限が広い場合、別の経路で影響が広がります。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['基準ディレクトリ内に、利用者ごとのファイルが混在していないか。'],
          mitigations: ['ファイル名（または ID）を許可リスト・所有者確認と組み合わせる。'],
          residualRisk: '範囲確認だけでは、内側のアクセス制御までは担保できません。',
          basis: BASIS,
        };
      }

      if (yes(input) && yes(normalized) && yes(allowlist)) {
        return {
          level: 'review',
          title: '範囲確認と許可リストが揃っています。運用を確認してください',
          reasons: [
            '解決後の範囲確認と、ファイル名の許可リストがあります。',
            '許可リストの追加・変更時に、外部入力を受け入れない運用が必要です。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['許可リストの更新手順とレビュー体制。', 'シンボリックリンクの扱い。'],
          mitigations: ['現状の実装を維持し、追加時のレビューを徹底する。'],
          residualRisk: '許可リストの管理ミスや、別経路のパス組み立てで再発し得ます。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'パスの解決方法と読み込み範囲を確認してください',
          reasons: [...unknownNote(answers, ids, labels), '正規化と許可リストの有無で結論が変わります。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['パスを組み立てるコードを確認する。', '読み込みプロセスの権限を確認する。'],
          mitigations: ['確認後、範囲確認と許可リストを併用する。'],
          residualRisk: '未確認の間は、外を読める前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'investigate',
        title: '回答の組み合わせを確認してください',
        reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['パスの組み立て箇所を確認する。'],
        mitigations: ['範囲確認と許可リストを併用する。'],
        residualRisk: '判断できない間は、安全側で扱ってください。',
        basis: BASIS,
      };
    },
  },
  {
    id: 'command',
    title: 'コマンドインジェクション',
    subtitle: 'シェルを介する実行と入力の許可リストから、追加コマンドの実行可否を確認します。',
    lessonSlug: 'command-injection',
    lessonTitle: 'コマンドインジェクション',
    questions: [
      EXPOSURE,
      {
        id: 'inputToShell',
        label: '入力がシェルを介するコマンド実行に渡りますか',
        hint: '`exec` や `sh -c` など、シェルが構文を解釈する実行。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'argv',
        label: 'シェルを介さず引数配列で渡していますか',
        hint: '`execFile` / `spawn` で、入力は1つの引数として渡す。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'allowlist',
        label: '入力の形式を許可リストで確認していますか',
        hint: 'ファイル名の文字種・拡張子を限定する。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'leastPrivilege',
        label: '実行プロセスの権限は最小限ですか',
        hint: 'アプリの権限で、設定ファイルの読み取りや外部送信ができないか。',
        kind: 'yes-no-unknown',
      },
      {
        id: 'waf',
        label: 'WAF や監視がありますか',
        hint: '既知の区切り文字の検知には役立ちますが、回避され得ます。',
        kind: 'yes-no-unknown',
      },
    ],
    decide(answers) {
      const shell = answerOf(answers, 'inputToShell');
      const argv = answerOf(answers, 'argv');
      const allowlist = answerOf(answers, 'allowlist');
      const least = answerOf(answers, 'leastPrivilege');
      const waf = yes(answerOf(answers, 'waf'));
      const ids = ['inputToShell', 'argv', 'allowlist', 'leastPrivilege'];
      const labels = ['シェル経由', '引数配列', '許可リスト', '最小権限'];
      const wafNote = waf
        ? 'WAF の区切り文字検知は、引用やエンコードの工夫で回避され得ます。根本対策の代わりにはなりません。'
        : '';

      if (no(shell)) {
        return {
          level: 'likely-na',
          title: '入力がシェルの構文として解釈されていません',
          reasons: ['コマンドはシェルを介さず実行されているか、入力がコマンドの引数になっていません。', wafNote].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['将来、外部コマンドを追加する予定がないか。'],
          mitigations: ['コマンド実行が必要な場合は、引数配列と許可リストを使う。'],
          residualRisk: '実行するプログラム自体の脆弱性は残ります。',
          basis: BASIS,
        };
      }

      if (yes(shell) && no(argv) && no(allowlist)) {
        return {
          level: 'fix-now',
          title: '`;` や `$()` で追加のコマンドを実行できる構成です',
          reasons: [
            '入力がシェルを介する実行に渡り、引用も許可リストもありません。',
            '`;` `|` `$()` バッククォートなどで、別のコマンドが実行されます。',
            yes(least) ? '' : '実行プロセスの権限が広く、読み取り・送信・削除まで及びます。',
            wafNote,
          ].filter(Boolean),
          assumptions: [
            ...commonAssumptions(answers),
            '攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。',
          ],
          nextChecks: [
            'コマンドを組み立てている箇所を列挙する。',
            '実行プロセスの権限と、外部コマンドの必要性を確認する。',
          ],
          mitigations: [
            'シェルを介さず、引数配列（`execFile` / `spawn`）で渡す。',
            '入力は許可リストで形式を限定する。',
            '実行プロセスの権限を最小化する。',
          ],
          residualRisk: '引数配列でも、実行するプログラムの脆弱性は残ります。',
          basis: BASIS,
        };
      }

      if (yes(shell) && yes(argv)) {
        return {
          level: 'recommended',
          title: 'シェル経由の実行指定と、引数配列の回答が混在しています',
          reasons: [
            '「シェルを介する」と「引数配列で渡す」が同時に「はい」になっています。',
            '実行箇所ごとに方式が異なる可能性があり、シェル経由の箇所は注入が成立します。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['実行箇所ごとに、`exec` か `execFile` かを確認する。'],
          mitigations: ['シェル経由の実行を引数配列へ置き換える。'],
          residualRisk: '置き換え漏れの箇所が残ると、同じ問題が続きます。',
          basis: BASIS,
        };
      }

      if (yes(shell) && no(argv) && yes(allowlist)) {
        return {
          level: 'recommended',
          title: '許可リストはありますが、シェル経由の実行が残っています',
          reasons: [
            '入力の形式は許可リストで確認していますが、シェルを介する実行です。',
            '許可リストの検証をすり抜ける入力や、実行するプログラム側の解釈で注入が成立し得ます。',
            wafNote,
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['引数配列へ置き換えられるか。', '許可リストの検証が実行の直前か。'],
          mitigations: ['シェルを介さない実行に変更し、許可リストと併用する。'],
          residualRisk: 'シェル経由である限り、入力の解釈に依存するリスクが残ります。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'コマンドの実行方法を確認してください',
          reasons: [...unknownNote(answers, ids, labels), 'シェル経由か引数配列かで結論が変わります。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['コマンドを組み立てるコードを確認する。', '実行プロセスの権限を確認する。'],
          mitigations: ['確認後、引数配列と許可リストを基本とする。'],
          residualRisk: '未確認の間は、注入が成立する前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'investigate',
        title: '回答の組み合わせを確認してください',
        reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['実行箇所を確認する。'],
        mitigations: ['引数配列と許可リストを使う。'],
        residualRisk: '判断できない間は、安全側で扱ってください。',
        basis: BASIS,
      };
    },
  },
  {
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
  },
  {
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
  },
  {
    id: 'open-redirect',
    title: 'オープンリダイレクト',
    subtitle: '遷移先の受け取り方と検証方法から、外部サイトへ飛ばされるかを確認します。',
    lessonSlug: 'open-redirect',
    lessonTitle: 'オープンリダイレクト',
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
    decide(answers) {
      const fromRequest = answerOf(answers, 'targetFromRequest');
      const validation = answerOf(answers, 'validation');
      const oauth = answerOf(answers, 'oauthFlow');
      const state = answerOf(answers, 'stateParam');
      const ids = ['targetFromRequest', 'validation', 'oauthFlow', 'stateParam'];
      const labels = ['遷移先の受け取り', '検証方法', 'OAuth の利用', 'state の検証'];

      if (no(fromRequest)) {
        return {
          level: 'likely-na',
          title: '遷移先を外部から受け取っていません',
          reasons: ['戻り先が固定、またはサーバー側で決まっています。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['将来、戻り先をパラメータで受け取る予定がないか。'],
          mitigations: ['受け取る場合は、固定の許可リストと照合する。'],
          residualRisk: '機能追加時に条件が変わります。',
          basis: BASIS,
        };
      }

      if (validation === 'none') {
        return {
          level: yes(oauth) ? 'fix-now' : 'recommended',
          title: yes(oauth)
            ? '認可コードが外部サイトへ渡る可能性があります'
            : '任意の外部サイトへ遷移できる構成です',
          reasons: [
            '遷移先をリクエストから受け取り、検証していません。',
            '`//evil.example` や `https://app.example@evil.example` で、正規ドメインから外部へ飛ばせます。',
            yes(oauth) ? 'OAuth の戻り先に使うと、認可コードを攻撃者のサーバーへ渡せます。' : '',
            yes(state) ? 'state の検証はありますが、遷移先の検証とは別の対策です。' : '',
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['遷移先を受け取るパラメータを列挙する。', 'OAuth のリダイレクト URI 登録を確認する。'],
          mitigations: [
            '遷移先は固定の許可リストと照合する。',
            'OAuth のリダイレクト URI は完全一致で登録する。',
          ],
          residualRisk: '許可リストの追加時に、外部ドメインを受け入れないレビューが必要です。',
          basis: BASIS,
        };
      }

      if (validation === 'prefix') {
        return {
          level: 'recommended',
          title: '先頭一致だけでは、外部サイトへの遷移を止められません',
          reasons: [
            '`/` で始まることだけを確認しています。',
            '`//evil.example` はブラウザがプロトコル相対 URL として外部と解釈します。',
            '`/\\evil.example` も、ブラウザによっては別ホストとして扱われます。',
            yes(oauth) ? 'OAuth の戻り先では、認可コードの漏洩につながります。' : '',
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['ブラウザごとの `\\` の解釈。', '許可リスト方式へ移行できるか。'],
          mitigations: ['固定の許可リスト、または URL 解析 + 同一オリジン確認に置き換える。'],
          residualRisk: '文字列の前後比較では、解析の差を吸収できません。',
          basis: BASIS,
        };
      }

      if (validation === 'allowlist' || validation === 'parsed') {
        return {
          level: 'review',
          title: '遷移先の検証があります。適用範囲を確認してください',
          reasons: [
            validation === 'allowlist' ? '固定の許可リストと照合しています。' : 'URL 解析と同一オリジン確認を行っています。',
            yes(oauth) ? 'OAuth の戻り先として使う場合、登録 URI との完全一致も必要です。' : '',
            yes(state) ? 'state の検証があります。' : '',
          ].filter(Boolean),
          assumptions: commonAssumptions(answers),
          nextChecks: ['許可リストの更新手順。', 'OAuth のリダイレクト URI 登録。', '`javascript:` などスキームの制限。'],
          mitigations: ['検証を共通部品化し、全の遷移で強制する。'],
          residualRisk: '新しい遷移先の追加時に、検証を漏らす可能性があります。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: '遷移先の検証方法を確認してください',
          reasons: [...unknownNote(answers, ids, labels), '検証の有無と方法で結論が変わります。'],
          assumptions: commonAssumptions(answers),
          nextChecks: ['遷移先を組み立てるコードを確認する。', 'OAuth のリダイレクト URI 登録。'],
          mitigations: ['確認後、固定の許可リストか URL 解析 + 同一オリジン確認にする。'],
          residualRisk: '未確認の間は、外部へ飛ばせる前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'investigate',
        title: '回答の組み合わせを確認してください',
        reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['遷移先の検証実装を確認する。'],
        mitigations: ['許可リスト方式にする。'],
        residualRisk: '判断できない間は、安全側で扱ってください。',
        basis: BASIS,
      };
    },
  },
];
