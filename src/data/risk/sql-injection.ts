import { answerOf, commonAssumptions, hasUnknown, unknownNote } from '../../lib/risk';
import { BASIS, EXPOSURE, no, yes } from './shared';
import type { RiskTopic } from './shared';

export const sqlInjection: RiskTopic = {
  id: 'sql-injection',
  title: 'SQL インジェクション',
  subtitle: '外部入力の到達・プレースホルダ・DB 権限から、読み取りと書き換えの成立を確認します。',
  lessonSlug: 'sql-injection',
  lessonTitle: 'SQL インジェクション',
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
  decide(answers) {
    const reaches = answerOf(answers, 'inputReaches');
    const param = answerOf(answers, 'parameterized');
    const identifier = answerOf(answers, 'identifierInput');
    const privilege = answerOf(answers, 'dbPrivilege');
    const sensitive = answerOf(answers, 'sensitiveData');
    const waf = yes(answerOf(answers, 'waf'));
    const ids = ['inputReaches', 'parameterized', 'identifierInput', 'dbPrivilege', 'sensitiveData'];
    const labels = ['入力の到達', 'プレースホルダ', '識別子の組み立て', 'DB 権限', '機密データ'];
    const wafNote = waf
      ? 'WAF や監視は既知のパターンの検知に役立ちますが、構文のばらつきやエンコードで通過し得ます。優先度は下げません。'
      : '';

    if (no(reaches)) {
      return {
        level: 'likely-na',
        title: 'SQL の組み立てに外部入力が届いていません',
        reasons: [
          '画面や API からの入力が、SQL の文字列に到達しない構成です。',
          '内部のバッチや別システムからの入力は、この回答に含まれていない可能性があります。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['バッチ・管理ツール・別サービス経由の入力が無いか。', '将来、検索条件を追加する予定がないか。'],
        mitigations: ['入力を受け取る時点で、値と構文を分ける設計を維持する。'],
        residualRisk: '入力の経路が増えた時点で条件が変わります。',
        basis: BASIS,
      };
    }

    if (yes(reaches) && no(param)) {
      const severe = yes(identifier) || privilege === 'write' || privilege === 'admin' || yes(sensitive);
      return {
        level: severe ? 'fix-now' : 'recommended',
        title: severe
          ? '入力が SQL の構文として解釈され、読み取り・書き換えが成立し得ます'
          : '入力が SQL の構文として解釈されます',
        reasons: [
          '外部入力が、SQL の文字列にそのまま埋め込まれています。',
          yes(identifier)
            ? 'テーブル名・列名・並び順も入力から組み立てており、引用符の外側に構文を差し込めます。'
            : '値の位置に引用符やコメントを差し込むことで、条件を書き換えられます。',
          privilege === 'admin'
            ? 'DB アカウントが管理権限を持ち、他のスキーマや設定にも影響が及びます。'
            : privilege === 'write'
              ? '更新・削除が可能なため、データの改ざん・削除まで成立します。'
              : privilege === 'read'
                ? '参照のみの権限でも、機密データの読み取りは成立します。'
                : 'DB 権限が不明なため、書き換えまで成立する可能性を否定できません。',
          wafNote,
        ].filter(Boolean),
        assumptions: [
          ...commonAssumptions(answers),
          '攻撃者がパラメータを直接組み立てて送信できる状況を想定しています。',
        ],
        nextChecks: [
          'SQL を組み立てている箇所をすべて列挙する（ORM の生クエリを含む）。',
          'DB アカウントの権限を最小化できるか。',
          'エラー表示から DB の構造が漏れていないか。',
        ],
        mitigations: [
          '値はプレースホルダ（バインド変数）で渡す。',
          '識別子は許可リストと照合する。',
          'DB アカウントの権限を参照・必要最小限に絞る。',
        ],
        residualRisk: 'プレースホルダ以外の箇所（識別子・並び順）に、同様の組み立てが残っていないか確認が必要です。',
        basis: BASIS,
      };
    }

    if (yes(reaches) && yes(param) && yes(identifier)) {
      return {
        level: 'recommended',
        title: '識別子の組み立てに、入力が残っています',
        reasons: [
          '値はプレースホルダで安全に渡しています。',
          'テーブル名・列名・並び順はプレースホルダで扱えないため、入力が構文の一部になっています。',
          '許可リストに無い値を拒否しないと、構文の差し込みが成立します。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['識別子を受け取る画面・API を列挙する。', '許可リストの値が固定されているか。'],
        mitigations: ['識別子は固定の許可リストと完全一致で照合する。'],
        residualRisk: '許可リストの追加時に、外部入力を受け入れないようレビューが必要です。',
        basis: BASIS,
      };
    }

    if (yes(reaches) && yes(param)) {
      return {
        level: 'review',
        title: '値は安全に渡しています。権限と別経路を確認してください',
        reasons: [
          '値の埋め込みにプレースホルダを使っています。',
          '識別子の組み立ては無いとの回答です。',
          'DB 権限が広い、またはエラー表示が詳細な場合は、別の経路で影響が広がります。',
          wafNote,
        ].filter(Boolean),
        assumptions: commonAssumptions(answers),
        nextChecks: ['ORM の生クエリ・管理画面・バッチに、文字列連結が残っていないか。', 'DB 権限が最小化されているか。'],
        mitigations: ['現状の実装を維持し、新規のクエリ追加時にレビューする。'],
        residualRisk: '新しく追加されたクエリで、プレースホルダが漏れる可能性があります。',
        basis: BASIS,
      };
    }

    if (hasUnknown(answers, ids)) {
      return {
        level: 'investigate',
        title: 'SQL の組み立て方と到達経路を確認してください',
        reasons: [...unknownNote(answers, ids, labels), 'プレースホルダの有無で結論が大きく変わります。'],
        assumptions: commonAssumptions(answers),
        nextChecks: ['クエリの組み立て箇所と、入力の出所を突き合わせる。', 'DB アカウントの権限を確認する。'],
        mitigations: ['確認後、値はプレースホルダ・識別子は許可リストを基本とする。'],
        residualRisk: '未確認の間は、成立し得る前提で扱ってください。',
        basis: BASIS,
      };
    }

    return {
      level: 'investigate',
      title: '回答の組み合わせを確認してください',
      reasons: ['回答の組み合わせが、どの既知のパターンにも当てはまりませんでした。'],
      assumptions: commonAssumptions(answers),
      nextChecks: ['クエリの組み立て箇所を確認する。'],
      mitigations: ['値はプレースホルダで渡す。'],
      residualRisk: '判断できない間は、安全側で扱ってください。',
      basis: BASIS,
    };
  },
};

