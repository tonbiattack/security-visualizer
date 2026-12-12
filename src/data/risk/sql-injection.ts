import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, BASIS_EN, EXPOSURE, EXPOSURE_EN, no, pick, yes } from './shared';
import type { RiskTopic } from './shared';

export const sqlInjection: RiskTopic = {
  id: 'sql-injection',
  title: 'SQL インジェクション',
  titleEn: 'SQL injection',
  subtitle: '外部入力の到達・プレースホルダ・DB 権限から、読み取りと書き換えの成立を確認します。',
  subtitleEn: 'Check whether reads and writes become possible, from input reach, placeholders and database privileges.',
  lessonSlug: 'sql-injection',
  lessonTitle: 'SQL インジェクション',
  lessonTitleEn: 'SQL injection',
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
  questionsEn: [
    EXPOSURE_EN,
    {
      id: 'inputReaches',
      label: 'Does outside input reach the SQL string?',
      hint: 'Search terms, sort keys, IDs: values received from the UI or an API.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'parameterized',
      label: 'Do you use placeholders for values?',
      hint: 'Whether values are passed separately from syntax, as in `WHERE id = ?`.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'identifierInput',
      label: 'Are table names, columns or sort order built from input?',
      hint: 'Placeholders cannot carry identifiers, so an allowlist is required.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'dbPrivilege',
      label: 'What can the application\'s database account do?',
      hint: 'Read-only, writes and deletes, or administrative control.',
      kind: 'choice',
      options: [
        { value: 'read', label: 'Read only' },
        { value: 'write', label: 'Read and write' },
        { value: 'admin', label: 'Administrative' },
        { value: 'unknown', label: 'Unknown' },
      ],
    },
    {
      id: 'sensitiveData',
      label: 'Does the same database hold sensitive data?',
      hint: 'Personal data, credentials, contracts and the like.',
      kind: 'yes-no-unknown',
    },
    {
      id: 'waf',
      label: 'Do you have a WAF or monitoring?',
      hint: 'Useful for detection, but not a substitute for placeholders.',
      kind: 'yes-no-unknown',
    },
  ],
  decide(answers, lang) {
    const t = (ja: string, en: string) => pick(lang, ja, en);
    const reaches = answerOf(answers, 'inputReaches');
    const param = answerOf(answers, 'parameterized');
    const identifier = answerOf(answers, 'identifierInput');
    const privilege = answerOf(answers, 'dbPrivilege');
    const sensitive = answerOf(answers, 'sensitiveData');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = ['inputReaches', 'parameterized', 'identifierInput', 'dbPrivilege', 'sensitiveData'];
    const labels = [
      t('入力の到達', 'input reach'),
      t('プレースホルダ', 'placeholders'),
      t('識別子の組み立て', 'identifier building'),
      t('DB 権限', 'database privilege'),
      t('機密データ', 'sensitive data'),
    ];
    const basis = t(BASIS, BASIS_EN);
    const wafNote = waf
      ? t(
          'WAF や監視は既知のパターンの検知に役立ちますが、構文のばらつきやエンコードで通過し得ます。優先度は下げません。',
          'A WAF or monitoring helps detect known patterns, but variation and encoding can slip through. It does not lower the priority.',
        )
      : '';

    if (no(reaches)) {
      return {
        level: 'likely-na',
        title: t('SQL の組み立てに外部入力が届いていません', 'Outside input does not reach the SQL string'),
        reasons: [
          t('画面や API からの入力が、SQL の文字列に到達しない構成です。', 'Input from the UI or API does not reach the SQL string.'),
          t('内部のバッチや別システムからの入力は、この回答に含まれていない可能性があります。', 'Inputs from internal jobs or other systems may not be covered by this answer.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('バッチ・管理ツール・別サービス経由の入力が無いか。', 'Whether jobs, admin tools or other services supply input.'),
          t('将来、検索条件を追加する予定がないか。', 'Whether search filters are planned later.'),
        ],
        mitigations: [t('入力を受け取る時点で、値と構文を分ける設計を維持する。', 'Keep values separate from syntax wherever input is accepted.')],
        residualRisk: t('入力の経路が増えた時点で条件が変わります。', 'The conditions change as input routes are added.'),
        basis,
      };
    }

    if (yes(reaches) && no(param)) {
      const severe = yes(identifier) || privilege === 'write' || privilege === 'admin' || yes(sensitive);
      return {
        level: severe ? 'fix-now' : 'recommended',
        title: severe
          ? t('入力が SQL の構文として解釈され、読み取り・書き換えが成立し得ます', 'Input is interpreted as SQL syntax, so reads and writes may follow')
          : t('入力が SQL の構文として解釈されます', 'Input is interpreted as SQL syntax'),
        reasons: [
          t('外部入力が、SQL の文字列にそのまま埋め込まれています。', 'Outside input is embedded directly into the SQL string.'),
          yes(identifier)
            ? t('テーブル名・列名・並び順も入力から組み立てており、引用符の外側に構文を差し込めます。', 'Table, column and sort order are built from input, so syntax can be injected outside quotes.')
            : t('値の位置に引用符やコメントを差し込むことで、条件を書き換えられます。', 'Quotes and comments in a value position rewrite the conditions.'),
          privilege === 'admin'
            ? t('DB アカウントが管理権限を持ち、他のスキーマや設定にも影響が及びます。', 'The database account is administrative, so other schemas and settings are exposed.')
            : privilege === 'write'
              ? t('更新・削除が可能なため、データの改ざん・削除まで成立します。', 'Writes and deletes are possible, so data can be altered or destroyed.')
              : privilege === 'read'
                ? t('参照のみの権限でも、機密データの読み取りは成立します。', 'Even read-only privilege allows sensitive data to be read.')
                : t('DB 権限が不明なため、書き換えまで成立する可能性を否定できません。', 'The privilege is unknown, so writes cannot be ruled out.'),
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers, lang),
          t('攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。', 'Assumes an attacker can send hand-built parameters.'),
        ],
        nextChecks: [
          t('SQL を組み立てている箇所をすべて列挙する（ORM の生クエリを含む）。', 'Enumerate every place SQL is built, including raw ORM queries.'),
          t('DB アカウントの権限を最小化できるか。', 'Whether the database privilege can be minimized.'),
          t('エラー表示から DB の構造が漏れていないか。', 'Whether error output leaks the schema.'),
        ],
        mitigations: [
          t('値はプレースホルダ（バインド変数）で渡す。', 'Pass values through placeholders (bind variables).'),
          t('識別子は許可リストと照合する。', 'Validate identifiers against an allowlist.'),
          t('DB アカウントの権限を参照・必要最小限に絞る。', 'Reduce the database account to the minimum required privilege.'),
        ],
        residualRisk: t('プレースホルダ以外の箇所（識別子・並び順）に、同様の組み立てが残っていないか確認が必要です。', 'Check that identifier and sort-order building has no similar flaw.'),
        basis,
      };
    }

    if (yes(reaches) && yes(param) && yes(identifier)) {
      return {
        level: 'recommended',
        title: t('識別子の組み立てに、入力が残っています', 'Input still feeds identifier construction'),
        reasons: [
          t('値はプレースホルダで安全に渡しています。', 'Values are passed safely through placeholders.'),
          t('テーブル名・列名・並び順はプレースホルダで扱えないため、入力が構文の一部になっています。', 'Table, column and sort order cannot use placeholders, so input becomes syntax.'),
          t('許可リストに無い値を拒否しないと、構文の差し込みが成立します。', 'Without rejecting values outside an allowlist, syntax injection works.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('識別子を受け取る画面・API を列挙する。', 'List the screens and APIs that accept identifiers.'),
          t('許可リストの値が固定されているか。', 'Whether the allowlist is fixed.'),
        ],
        mitigations: [t('識別子は固定の許可リストと完全一致で照合する。', 'Match identifiers exactly against a fixed allowlist.')],
        residualRisk: t('許可リストの追加時に、外部入力を受け入れないようレビューが必要です。', 'Review allowlist additions so they never take outside input.'),
        basis,
      };
    }

    if (yes(reaches) && yes(param)) {
      return {
        level: 'review',
        title: t('値は安全に渡しています。権限と別経路を確認してください', 'Values are passed safely; check privileges and other paths'),
        reasons: [
          t('値の埋め込みにプレースホルダを使っています。', 'Placeholders are used for values.'),
          t('識別子の組み立ては無いとの回答です。', 'You reported no identifier building.'),
          t('DB 権限が広い、またはエラー表示が詳細な場合は、別の経路で影響が広がります。', 'Broad privileges or detailed errors widen the impact through other paths.'),
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('ORM の生クエリ・管理画面・バッチに、文字列連結が残っていないか。', 'Whether raw ORM queries, admin screens or jobs still concatenate strings.'),
          t('DB 権限が最小化されているか。', 'Whether the database privilege is minimized.'),
        ],
        mitigations: [t('現状の実装を維持し、新規のクエリ追加時にレビューする。', 'Keep the current approach and review every new query.')],
        residualRisk: t('新しく追加されたクエリで、プレースホルダが漏れる可能性があります。', 'A newly added query may omit placeholders.'),
        basis,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: t('SQL の組み立て方と到達経路を確認してください', 'Confirm how SQL is built and how input reaches it'),
        reasons: [
          ...unknownNote(answers, ids, labels, lang),
          t('プレースホルダの有無で結論が大きく変わります。', 'Placeholders change the conclusion substantially.'),
        ],
        assumptions: commonAssumptions(answers, lang),
        nextChecks: [
          t('クエリの組み立て箇所と、入力の出所を突き合わせる。', 'Match each query construction site to its input source.'),
          t('DB アカウントの権限を確認する。', 'Check the database account privilege.'),
        ],
        mitigations: [t('確認後、値はプレースホルダ・識別子は許可リストを基本とする。', 'After confirming, use placeholders for values and an allowlist for identifiers.')],
        residualRisk: t('未確認の間は、成立し得る前提で扱ってください。', 'Until confirmed, assume it can be exploited.'),
        basis,
      };
    }

    return {
      level: 'investigate',
      title: t('回答の組み合わせを確認してください', 'Check the combination of answers'),
      reasons: [
        t('回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。', 'This combination does not match any known pattern.'),
      ],
      assumptions: commonAssumptions(answers, lang),
      nextChecks: [t('クエリの組み立て箇所を確認する。', 'Check where queries are built.')],
      mitigations: [t('値はプレースホルダで渡す。', 'Pass values through placeholders.')],
      residualRisk: t('判断できない間は、安全側で扱ってください。', 'While uncertain, assume the worse case.'),
      basis,
    };
  },
};
