import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const csp: RiskTopic = {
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
};

