import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const cors: RiskTopic = {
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
};

