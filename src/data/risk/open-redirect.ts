import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const openRedirect: RiskTopic = {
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
};

