import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const csrf: RiskTopic = {
  id: 'csrf',
  title: 'CSRF（クロスサイトリクエストフォージェリ）',
  titleEn: 'CSRF (cross-site request forgery)',
  subtitle: '状態変更操作・Cookie 認証・対策の有無から、他サイトからの操作成立を確認します。',
  subtitleEn:
    'Check whether another site can act as your user, based on state-changing operations, cookie auth and existing defenses.',
  lessonSlug: 'csrf',
  lessonTitle: 'CSRF と対策',
  lessonTitleEn: 'CSRF and defenses',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'stateChanging',
      label: 'Are there operations that change state?',
      hint: 'Posts, deletes, transfers, settings changes: anything whose effect persists.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'cookieAuth',
      label: 'Do you authenticate with cookies?',
      hint: 'Auth the browser does not attach automatically (for example an Authorization header) makes CSRF harder to pull off.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'tokenCheck',
      label: 'Do you verify a CSRF token?',
      hint: 'Issued per session, and checked on every state-changing request.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'samesiteOrOrigin',
      label: 'Do you rely on SameSite or Origin checks?',
      hint: 'SameSite=Lax/Strict, or Origin/Referer validation.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const state = answerOf(answers, 'stateChanging');
    const cookie = answerOf(answers, 'cookieAuth');
    const token = answerOf(answers, 'tokenCheck');
    const samesite = answerOf(answers, 'samesiteOrOrigin');
    const ids = ['stateChanging', 'cookieAuth', 'tokenCheck', 'samesiteOrOrigin'];
    const labels = [
      t('状態変更の有無', 'state-changing operations'),
      t('Cookie 認証か', 'cookie auth'),
      t('トークン検証', 'token check'),
      t('SameSite / Origin', 'SameSite / Origin'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (no(state)) {
      return {
        level: 'likely-na',
        title: t(
          '状態を変える操作がないため、CSRF の成立条件がありません',
          'No state-changing operations, so CSRF has nothing to act on',
        ),
        reasons: [
          t(
            '参照のみの機能では、CSRF で成立する操作がありません。',
            'A read-only feature gives CSRF nothing to perform.',
          ),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('今後、状態変更の API を追加する予定がないか。', 'Whether a state-changing API is planned later.'),
        ],
        mitigations: [
          t(
            '状態変更を追加する時点で、トークンと SameSite を設計に入れる。',
            'When you add state changes, design in a token and SameSite from the start.',
          ),
        ],
        residualRisk: t(
          '機能追加時に条件が変わります。',
          'The conditions change the moment state-changing features are added.',
        ),
        basis,
      };
    }

    if (yes(state) && yes(cookie) && no(token) && no(samesite)) {
      return {
        level: 'fix-now',
        title: t(
          '他サイトから状態変更を成立させられる構成です',
          'Another site can perform state-changing actions as your user',
        ),
        reasons: [
          t(
            '状態を変える操作があり、Cookie 認証が使われています。',
            'State-changing operations exist and they are authenticated with cookies.',
          ),
          t(
            'CSRF トークンの照合がなく、SameSite / Origin の防御もありません。',
            'There is no CSRF token check and no SameSite/Origin defense.',
          ),
          t(
            '攻撃者は自サイトにフォームや fetch を置くだけで、利用者の Cookie を伴うリクエストを送れます。',
            'An attacker only needs a form or fetch on their own site to send a request with the victim\'s cookie.',
          ),
        ],
        assumptions: [
          ...commonAssumptions(answers, lang),
          t(
            '利用者がログイン済みで、攻撃ページを開く状況を想定しています。',
            'Assumes the user is signed in and opens the attacker page.',
          ),
        ],
        nextChecks: [
          t(
            '状態変更のエンドポイントをすべて列挙する（GET で状態変更していないか）。',
            'Enumerate every state-changing endpoint (none should change state on GET).',
          ),
          t(
            'Cookie の SameSite 設定と、クロスサイト送信が必要な機能の有無を確認する。',
            'Check the cookie SameSite setting and whether any feature needs cross-site sends.',
          ),
        ],
        mitigations: [
          t(
            '状態変更リクエストに CSRF トークンを必須にし、サーバーで照合する。',
            'Require a CSRF token on state-changing requests and verify it on the server.',
          ),
          t('セッション Cookie を SameSite=Lax 以上にする。', 'Set the session cookie to SameSite=Lax or stricter.'),
          t(
            'Origin / Referer の検証を追加する（多層防御）。',
            'Add Origin/Referer validation as defense in depth.',
          ),
        ],
        residualRisk: t(
          'トークンが推測可能、または XSS が併存する場合は防御が破られます。',
          'The defense breaks if tokens are guessable or XSS is present.',
        ),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('CSRF の成立条件を確認する必要があります', 'CSRF feasibility needs confirmation'),
        reasons: [
          ...unknownNote(answers, ids, labels),
          t(
            '状態変更・Cookie 認証・対策の組み合わせで結論が変わります。',
            'The conclusion depends on how state changes, cookie auth and defenses combine.',
          ),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t(
            '状態変更 API の認証方式（Cookie か、ヘッダーか）を確認する。',
            'Check how state-changing APIs authenticate (cookie or header).',
          ),
          t('CSRF トークンの発行・照合箇所を確認する。', 'Check where CSRF tokens are issued and verified.'),
        ],
        mitigations: [t('確認後、トークン + SameSite の併用を基本にする。', 'After confirming, combine a token with SameSite.')],
        residualRisk: t(
          '未確認の間は、成立し得る前提で扱ってください。',
          'Until confirmed, assume it can be exploited.',
        ),
        basis,
      };
    }

    return {
      level: yes(token) && yes(samesite) ? 'review' : 'recommended',
      title:
        yes(token) && yes(samesite)
          ? t(
              '主要な対策はありますが、適用範囲を確認してください',
              'The main defenses are present; confirm their coverage',
            )
          : t('CSRF 対策を追加することを推奨します', 'Add CSRF defenses'),
      reasons: [
        yes(token)
          ? t('CSRF トークンの照合があります。', 'A CSRF token is verified.')
          : t('CSRF トークンの照合がありません。', 'No CSRF token is verified.'),
        yes(samesite)
          ? t('SameSite または Origin 検証があります。', 'SameSite or Origin validation is present.')
          : t('SameSite / Origin の防御がありません。', 'No SameSite/Origin defense is present.'),
        t(
          'どちらか一方だけでは、実装の抜けや XSS 併存時に破られ得ます。',
          'Either one alone can fail through implementation gaps or coexisting XSS.',
        ),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t(
          'トークンがセッション単位で発行され、全の状態変更で照合されているか。',
          'Whether tokens are issued per session and checked on every state change.',
        ),
        t('SameSite=None が必要な機能がないか。', 'Whether any feature needs SameSite=None.'),
      ],
      mitigations: [
        t(
          'トークンと SameSite を併用し、状態変更は POST に限定する。',
          'Combine a token with SameSite and limit state changes to POST.',
        ),
      ],
      residualRisk: t(
        'XSS が成立するとトークンを読まれるため、XSS 対策と併用が必要です。',
        'XSS can read the token, so pair this with XSS defenses.',
      ),
      basis,
    };
  },
};
