import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const csp: RiskTopic = {
  id: 'csp',
  title: 'CSP（Content Security Policy）',
  titleEn: 'CSP (Content Security Policy)',
  subtitle: '入力の反映とインラインスクリプトの有無から、XSS 時の実行緩和を確認します。',
  subtitleEn: 'Check how much CSP limits execution when XSS succeeds, based on rendered input and inline scripts.',
  lessonSlug: 'csp-clickjacking',
  lessonTitle: 'CSP とクリックジャッキング',
  lessonTitleEn: 'CSP and clickjacking',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'userInputRendered',
      label: 'Do you render user input in the page?',
      hint: 'Comments, search terms, profiles: anywhere input ends up in HTML.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'inlineScripts',
      label: 'Do you use inline scripts or unsafe-inline?',
      hint: 'onclick attributes, inline <script> blocks, eval and the like.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'cspPresent',
      label: 'Do you send a CSP header?',
      hint: 'Whether Content-Security-Policy (or Report-Only) is present.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'nonceOrHash',
      label: 'Do you restrict scripts with a nonce or hash?',
      hint: 'Whether unsafe-inline is gone and scripts are allowed by nonce, hash or strict-dynamic.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const input = answerOf(answers, 'userInputRendered');
    const inline = answerOf(answers, 'inlineScripts');
    const csp = answerOf(answers, 'cspPresent');
    const nonce = answerOf(answers, 'nonceOrHash');
    const ids = ['userInputRendered', 'inlineScripts', 'cspPresent', 'nonceOrHash'];
    const labels = [
      t('入力の表示', 'rendered input'),
      t('インラインスクリプト', 'inline scripts'),
      t('CSP の有無', 'CSP present'),
      t('nonce / hash', 'nonce / hash'),
    ];
    const basis = t(BASIS, BASIS_EN);

    if (no(csp) && yes(inline) && yes(input)) {
      return {
        level: 'recommended',
        title: t('XSS が成立したときに実行を止める層がありません', 'Nothing stops execution once XSS succeeds'),
        reasons: [
          t('利用者の入力が画面に反映されています。', 'User input is rendered in the page.'),
          t('インラインスクリプトを許す実装があり、CSP による制限もありません。', 'Inline scripts are allowed and CSP does not restrict them.'),
          t('エスケープ漏れが 1 箇所でもあれば、そのままスクリプトが実行されます。', 'A single missing escape runs attacker script as-is.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('出力箇所ごとのエスケープ（HTML・属性・JS・URL）を確認する。', 'Check escaping per output context (HTML, attribute, JS, URL).'),
          t('CSP を導入する場合の既存スクリプトの棚卸し。', 'Inventory existing scripts before introducing CSP.'),
        ],
        mitigations: [
          t('出力時の文脈別エスケープを最優先で修正する。', 'Fix context-aware output escaping first.'),
          t('CSP を nonce / hash ベースで導入し、unsafe-inline を外す。', 'Adopt a nonce/hash-based CSP and drop unsafe-inline.'),
        ],
        residualRisk: t('CSP は XSS の緩和であり、エスケープ漏れ自体は別途修正が必要です。', 'CSP mitigates XSS; the escaping flaw itself still needs fixing.'),
        basis,
      };
    }

    if (no(csp)) {
      return {
        level: 'recommended',
        title: t('CSP が無く、XSS 時の緩和層がありません', 'No CSP, so nothing mitigates XSS'),
        reasons: [
          t('CSP ヘッダーが返っていません。', 'No CSP header is returned.'),
          yes(input)
            ? t('入力の反映箇所があるため、XSS が成立した場合の影響を抑える層が必要です。', 'Input is rendered, so a layer is needed to limit the impact if XSS succeeds.')
            : t('現時点で入力の反映が無くても、将来の変更や第三者スクリプトの侵害に備えられます。', 'Even with no rendered input today, it guards against future changes and third-party script compromise.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('既存のインラインスクリプトと外部スクリプトの一覧。', 'List existing inline and external scripts.'),
          t('Report-Only で違反を観測できるか。', 'Whether Report-Only can observe violations.'),
        ],
        mitigations: [t('Report-Only から始め、nonce / hash ベースの CSP へ移行する。', 'Start with Report-Only and move to a nonce/hash CSP.')],
        residualRisk: t('CSP が無い間は、XSS 成立時の被害が大きくなります。', 'Without CSP, XSS causes more damage.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('CSP と入力の扱いを確認する必要があります', 'CSP and input handling need confirmation'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('CSP の有無だけでなく、入力の反映とインラインの有無で評価が変わります。', 'Rendered input and inline scripts change the verdict, not only CSP.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('応答ヘッダーの CSP を確認する。', 'Check the CSP on response headers.'),
          t('入力の反映箇所とインラインスクリプトを棚卸しする。', 'Inventory rendered input and inline scripts.'),
        ],
        mitigations: [t('確認後、nonce / hash ベースの CSP を設計する。', 'After confirming, design a nonce/hash-based CSP.')],
        residualRisk: t('未確認の間は、XSS が成立し得る前提で扱ってください。', 'Until confirmed, assume XSS can succeed.'),
        basis,
      };
    }

    if (yes(csp) && yes(inline) && no(nonce)) {
      return {
        level: 'recommended',
        title: t('CSP はありますが、インライン許可が残っています', 'CSP is present but inline scripts are still allowed'),
        reasons: [
          t('CSP ヘッダーがあります。', 'A CSP header is present.'),
          t('インラインスクリプトを許す指定があり、XSS 時の緩和効果が弱まっています。', 'A directive still allows inline scripts, weakening the mitigation.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('unsafe-inline が残っているディレクティブ。', 'Which directives still carry unsafe-inline.'),
          t('nonce / hash へ移行できるか。', 'Whether a nonce/hash migration is feasible.'),
        ],
        mitigations: [t('unsafe-inline を外し、nonce か hash で許可する。', 'Drop unsafe-inline and allow scripts by nonce or hash.')],
        residualRisk: t('インライン許可が残る限り、CSP の防御効果は限定的です。', 'As long as inline is allowed, CSP protection is limited.'),
        basis,
      };
    }

    return {
      level: 'review',
      title: t('CSP の適用範囲を確認してください', 'Confirm how far the CSP applies'),
      reasons: [
        t('CSP ヘッダーがあり、大きな抜けは見当たりません。', 'A CSP header is present with no obvious gaps.'),
        t('frame-ancestors や object-src など、目的に合ったディレクティブか確認が必要です。', 'Check that directives such as frame-ancestors and object-src fit the purpose.'),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [
        t('frame-ancestors の設定（クリックジャッキング対策）。', 'The frame-ancestors setting (clickjacking defense).'),
        t('Report-Only での違反観測。', 'Observing violations in Report-Only.'),
      ],
      mitigations: [t('frame-ancestors を none か self にし、違反レポートを監視する。', 'Set frame-ancestors to none or self and monitor reports.')],
      residualRisk: t('CSP は多層防御の一層であり、単体で XSS を防ぐものではありません。', 'CSP is one layer of defense, not a standalone XSS fix.'),
      basis,
    };
  },
};
