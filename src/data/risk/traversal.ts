import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const traversal: RiskTopic = {
  id: 'traversal',
  title: 'ディレクトリトラバーサル',
  titleEn: 'Directory traversal',
  subtitle: '入力のパス解決と許可範囲から、基準ディレクトリの外を読めるかを確認します。',
  subtitleEn: 'Check whether files outside the base directory can be read, based on path resolution and allowed scope.',
  lessonSlug: 'directory-traversal',
  lessonTitle: 'ディレクトリトラバーサル',
  lessonTitleEn: 'Directory traversal',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'inputToPath',
      label: 'Is user input used as a file path?',
      hint: 'Downloads, image display, template loading and the like.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'normalized',
      label: 'Do you normalize the resolved path and check the base directory?',
      hint: 'Confirm that the result of `path.resolve` stays inside the allowed root.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'allowlist',
      label: 'Do you restrict readable files to an allowlist?',
      hint: 'List the file names themselves, not just extensions.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'leastPrivilege',
      label: 'Does the reading process run with minimal privileges?',
      hint: 'Can the account read anything outside the public directory?',
      kind: 'yes-no-unknown',
    },
    {
      id: 'sensitiveFiles',
      label: 'Are there sensitive files on the same host?',
      hint: 'Config files, credentials, customer data and the like.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'waf',
      label: 'Do you have a WAF or monitoring?',
      hint: 'Helps detect `../` patterns, but encoding can slip past.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const input = answerOf(answers, 'inputToPath');
    const normalized = answerOf(answers, 'normalized');
    const allowlist = answerOf(answers, 'allowlist');
    const least = answerOf(answers, 'leastPrivilege');
    const sensitive = answerOf(answers, 'sensitiveFiles');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = ['inputToPath', 'normalized', 'allowlist', 'leastPrivilege', 'sensitiveFiles'];
    const labels = [
      t('入力の利用', 'input used in paths'),
      t('正規化と範囲確認', 'normalization and scope check'),
      t('許可リスト', 'allowlist'),
      t('最小権限', 'least privilege'),
      t('機密ファイル', 'sensitive files'),
    ];
    const basis = t(BASIS, BASIS_EN);
    const wafNote = waf
      ? t(
          'WAF の `../` 検知は、エンコードや重複した区切り文字で回避され得ます。根本対策の代わりにはなりません。',
          '`../` detection in a WAF is bypassable with encoding or repeated separators. It is no substitute for the real fix.',
        )
      : '';

    if (no(input)) {
      return {
        level: 'likely-na',
        title: t('利用者の入力がファイルパスに使われていません', 'User input is not used as a file path'),
        reasons: [
          t(
            'ダウンロードや読み込みの対象が、固定のファイル名・ID から決まっています。',
            'Downloads and reads resolve from fixed file names or IDs.',
          ),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('将来、ファイル名を入力から受け取る予定がないか。', 'Whether file names will be taken from input later.')],
        mitigations: [t('入力をパスに使う場合は、解決後の範囲確認を設計に入れる。', 'If input becomes a path, design the post-resolution scope check in.')],
        residualRisk: t('機能追加時に条件が変わります。', 'The conditions change when features are added.'),
        basis,
      };
    }

    if (yes(input) && no(normalized) && no(allowlist)) {
      return {
        level: yes(sensitive) ? 'fix-now' : 'recommended',
        title: yes(sensitive)
          ? t('`../` で基準ディレクトリの外の機密ファイルを読める構成です', '`../` can read sensitive files outside the base directory')
          : t('`../` で基準ディレクトリの外を読める構成です', '`../` can read outside the base directory'),
        reasons: [
          t('利用者の入力が、そのままファイルパスとして解決されます。', 'User input is resolved as a file path as-is.'),
          t('正規化後の範囲確認も、ファイル名の許可リストもありません。', 'There is no post-normalization scope check and no file allowlist.'),
          yes(sensitive)
            ? t('同じホストに機密ファイルがあるため、読み取りの影響が大きくなります。', 'Sensitive files on the same host make the read far more damaging.')
            : t('機密ファイルが無くても、内部の構成を知る手がかりになります。', 'Even without sensitive files, it reveals the internal layout.'),
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers, lang),
          t('攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。', 'Assumes an attacker can send hand-built parameters.'),
        ],
        nextChecks: [
          t('ファイルパスを組み立てている箇所を列挙する。', 'Enumerate every place file paths are built.'),
          t('読み込みプロセスの権限と、公開ディレクトリの範囲を確認する。', 'Check the process privileges and the public directory scope.'),
          t('エラー表示からファイルの存在が分からないか。', 'Whether error output reveals file existence.'),
        ],
        mitigations: [
          t('解決後のパスが基準ディレクトリの内側かを確認する。', 'Verify the resolved path stays inside the base directory.'),
          t('ファイル名は許可リストと照合する。', 'Match file names against an allowlist.'),
          t('読み込みプロセスの権限を最小化する。', 'Minimize the reading process privileges.'),
        ],
        residualRisk: t(
          'シンボリックリンクや OS ごとの解釈差が残ります。実体パスの確認も検討します。',
          'Symlinks and OS-specific interpretation remain. Consider checking the real path.',
        ),
        basis,
      };
    }

    if (yes(input) && yes(normalized) && no(allowlist)) {
      return {
        level: 'recommended',
        title: t('範囲確認はありますが、許可リストがありません', 'The scope check exists, but there is no allowlist'),
        reasons: [
          t('正規化後に基準ディレクトリの内側であることを確認しています。', 'After normalization, the path is confirmed to be inside the base directory.'),
          t('内側のファイルであれば、任意の名前を読めます（別利用者のファイルなど）。', 'Any file inside can still be read, including other users\'.'),
          yes(least) ? '' : t('読み込みプロセスの権限が広い場合、別の経路で影響が広がります。', 'Broad process privileges widen the impact through other paths.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [t('基準ディレクトリ内に、利用者ごとのファイルが混在していないか。', 'Whether per-user files share the base directory.')],
        mitigations: [t('ファイル名（または ID）を許可リスト・所有者確認と組み合わせる。', 'Pair the file name (or ID) with an allowlist and ownership check.')],
        residualRisk: t('範囲確認だけでは、内側のアクセス制御までは担保できません。', 'A scope check alone does not cover access control inside.'),
        basis,
      };
    }

    if (yes(input) && yes(normalized) && yes(allowlist)) {
      return {
        level: 'review',
        title: t('範囲確認と許可リストが揃っています。運用を確認してください', 'Scope check and allowlist are in place; check operations'),
        reasons: [
          t('解決後の範囲確認と、ファイル名の許可リストがあります。', 'There is a post-resolution scope check and a file allowlist.'),
          t('許可リストの追加・変更時に、外部入力を受け入れない運用が必要です。', 'Adding or changing allowlist entries must never accept outside input.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('許可リストの更新手順とレビュー体制。', 'The allowlist update process and review.'),
          t('シンボリックリンクの扱い。', 'How symlinks are handled.'),
        ],
        mitigations: [t('現状の実装を維持し、追加時のレビューを徹底する。', 'Keep the current approach and review every addition.')],
        residualRisk: t('許可リストの管理ミスや、別経路のパス組み立てで再発し得ます。', 'Allowlist mistakes or path building elsewhere can reintroduce it.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('パスの解決方法と読み込み範囲を確認してください', 'Confirm path resolution and the readable scope'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('正規化と許可リストの有無で結論が変わります。', 'Normalization and the allowlist change the verdict.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('パスを組み立てるコードを確認する。', 'Review the code that builds paths.'),
          t('読み込みプロセスの権限を確認する。', 'Check the reading process privileges.'),
        ],
        mitigations: [t('確認後、範囲確認と許可リストを併用する。', 'After confirming, combine the scope check with an allowlist.')],
        residualRisk: t('未確認の間は、外を読める前提で扱ってください。', 'Until confirmed, assume outside files are readable.'),
        basis,
      };
    }

    return {
      level: 'investigate',
      title: t('回答の組み合わせを確認してください', 'Check the combination of answers'),
      reasons: [t('回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。', 'This combination does not match any known pattern.')],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [t('パスの組み立て箇所を確認する。', 'Check where paths are built.')],
      mitigations: [t('範囲確認と許可リストを併用する。', 'Combine the scope check with an allowlist.')],
      residualRisk: t('判断できない間は、安全側で扱ってください。', 'While uncertain, assume the worse case.'),
      basis,
    };
  },
};
