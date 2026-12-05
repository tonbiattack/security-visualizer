import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const csrf: RiskTopic = {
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
};

