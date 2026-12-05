import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const traversal: RiskTopic = {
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
};

