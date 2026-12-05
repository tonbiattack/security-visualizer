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
    subtitle: 'セッション Cookie の送信経路と読み取り可否から、盗聴・窃取の成立条件を確認します。',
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
        label: 'SameSite を Lax 以上に設定していますか',
        hint: 'None や未設定はクロスサイトのリクエストにも付与されます。Lax はトップレベル遷移の GET のみ送られます。',
        kind: 'yes-no-unknown',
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
        id: 'otherMitigation',
        label: 'WAF や監視などの緩和策がありますか',
        hint: '緩和策は被害を減らせますが、Cookie の送信自体は止めません。',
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
      const mitigated = yes(answerOf(answers, 'otherMitigation'));
      const ids = ['authCookie', 'secureAttr', 'httpOnly', 'sameSite', 'httpsOnly', 'plainHttpReachable'];
      const labels = ['認証 Cookie か', 'Secure', 'HttpOnly', 'SameSite', 'HTTPS のみか', 'HTTP 到達可否'];

      if (yes(auth) && no(secure) && (no(https) || yes(plain))) {
        return {
          level: mitigated ? 'recommended' : 'fix-now',
          title: '認証 Cookie が平文で送信され得る状態です',
          reasons: [
            '認証・セッションに使われる Cookie です。',
            no(https)
              ? 'HTTPS のみの配信になっておらず、HTTP の経路が残っています。'
              : 'HTTP でも同じホストへ到達できます。',
            yes(plain) || no(https)
              ? 'Secure 属性が無い Cookie は、その HTTP 経路で平文送信され、経路上の第三者が読めます。'
              : '',
            mitigated ? 'WAF や監視は検知・被害低減に役立ちますが、Cookie の送信自体は止めません。' : '',
          ].filter(Boolean),
          assumptions: [
            ...commonAssumptions(answers),
            '経路上の第三者が HTTP のリクエストを観測できる前提で評価しています。',
          ],
          nextChecks: [
            'Set-Cookie に Secure / HttpOnly / SameSite が付いているか（実際の応答ヘッダーで確認）。',
            'HTTP から HTTPS へのリダイレクトだけでなく、HSTS が設定されているか。',
            'Cookie の Domain 属性が親ドメイン全体に広がっていないか。',
          ],
          mitigations: [
            '認証 Cookie に Secure を付け、HTTPS のみで配信する。',
            'HSTS（max-age を十分長く）を設定し、最初の平文リクエストを減らす。',
            '漏洩が疑われる場合はセッション ID を再発行する。',
          ],
          residualRisk: mitigated
            ? '緩和策があっても、平文経路が残る限り Cookie の盗聴リスクは残ります。'
            : 'HTTP 経路が残る間は、同じネットワーク上の第三者がセッションを奪える可能性があります。',
          basis: BASIS,
        };
      }

      if (no(auth) && yes(https) && no(plain)) {
        return {
          level: 'likely-na',
          title: '認証 Cookie ではなく、HTTPS のみで配信されています',
          reasons: [
            '認証・セッションに使われていない Cookie です。',
            'HTTP で到達できず、Secure が無くても平文送信の経路がありません。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: [
            '将来的にこの Cookie を認証用途へ転用しないか。',
            '別のサブドメインや API で HTTP が有効になっていないか。',
          ],
          mitigations: ['用途に関わらず Secure / HttpOnly / SameSite を付けておく。'],
          residualRisk: '現時点の構成では該当しませんが、構成変更で条件が変わります。',
          basis: BASIS,
        };
      }

      if (yes(auth) && no(secure) && no(plain)) {
        return {
          level: 'recommended',
          title: 'Secure 属性がありません。平文経路が復活すると即座に露出します',
          reasons: [
            '認証 Cookie に Secure が付いていません。',
            '現在 HTTP で到達できなくても、別ポートの待受や構成変更で平文送信に戻ります。',
            'Secure が無い Cookie は、HTTP のリクエストにそのまま付与されます。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['Set-Cookie に Secure が付いているか。', 'HTTP の待受が別ポート・別ホスト名に残っていないか。'],
          mitigations: ['認証 Cookie に Secure を付ける。', 'HTTP を閉じ、HSTS を設定する。'],
          residualRisk: '平文経路が復活した時点で、Cookie は即座に盗聴可能になります。',
          basis: BASIS,
        };
      }

      if (yes(auth) && yes(secure) && no(httpOnly)) {
        return {
          level: 'recommended',
          title: 'XSS が成立したときに Cookie を読まれる構成です',
          reasons: [
            'Secure はありますが、HttpOnly がありません。',
            'XSS が 1 箇所でも成立すると、JavaScript からセッション ID を読まれます。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['XSS の出力エスケープが全箇所で行われているか。', 'Set-Cookie に HttpOnly が付いているか。'],
          mitigations: ['認証 Cookie に HttpOnly を付ける。', '出力の文脈別エスケープを徹底する。'],
          residualRisk: 'HttpOnly が無い間は、XSS 1 箇所でセッションが奪われます。',
          basis: BASIS,
        };
      }

      if (yes(auth) && yes(secure) && yes(httpOnly) && no(sameSite)) {
        return {
          level: 'recommended',
          title: 'SameSite が無く、クロスサイトのリクエストに Cookie が付きます',
          reasons: [
            'Secure と HttpOnly はありますが、SameSite が None か未設定です。',
            '他サイトからの POST にもセッション Cookie が付与され、CSRF の前提が整います。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: ['Set-Cookie の SameSite 値。', 'クロスサイト送信が必要な機能（埋め込み・SSO 戻り）の有無。'],
          mitigations: ['SameSite=Lax 以上を既定にする。', '状態変更には CSRF トークンも併用する。'],
          residualRisk: 'SameSite だけでは、同一サイト内の XSS や GET 型の操作を防げません。',
          basis: BASIS,
        };
      }

      if (hasUnknown(answers, ids)) {
        return {
          level: 'investigate',
          title: 'Cookie の用途と配信経路の確認が必要です',
          reasons: [
            ...unknownNote(answers, ids, labels),
            '認証 Cookie かどうか、HTTP で到達できるかで結論が変わります。',
          ],
          assumptions: commonAssumptions(answers),
          nextChecks: [
            '実際の Set-Cookie ヘッダーと、HTTP での応答有無を確認する。',
            'HSTS の有無と max-age を確認する。',
          ],
          mitigations: ['確認後、認証 Cookie なら Secure / HttpOnly / SameSite を既定にする。'],
          residualRisk: '未確認の間は、公開範囲を問わず盗聴リスクがある前提で扱ってください。',
          basis: BASIS,
        };
      }

      return {
        level: 'review',
        title: '影響は限定的ですが、属性の確認を推奨します',
        reasons: [
          '認証 Cookie ではない、または平文経路の条件が揃っていません。',
          'ただし Cookie の用途は将来変わり得ます。',
        ],
        assumptions: commonAssumptions(answers),
        nextChecks: ['Cookie の使われ方（認証・同意・トラッキング）を棚卸しする。'],
        mitigations: ['Secure / HttpOnly / SameSite を用途を問わず付与する。'],
        residualRisk: '用途変更時にリスクが上がる可能性があります。',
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
];
