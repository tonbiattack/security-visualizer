export interface DocRow {
  id: number;
  owner: string;
  title: string;
  visibility: 'private' | 'public';
}

/** 教材用の固定データ。実データベースには接続しない。 */
export const DOCUMENTS: DocRow[] = [
  { id: 1, owner: 'alice', title: '四半期の売上メモ', visibility: 'private' },
  { id: 2, owner: 'alice', title: '新製品の企画書', visibility: 'private' },
  { id: 3, owner: 'bob', title: '公開用の会社紹介', visibility: 'public' },
  { id: 4, owner: 'bob', title: '人事評価の下書き', visibility: 'private' },
];

export interface QueryOutcome {
  sql: string;
  rows: DocRow[];
  /** 本来見えてはいけない行が返ったか。 */
  leaked: boolean;
  notes: string[];
  statementCount: number;
}

/**
 * 文字列連結で組み立てた SQL。実際には実行せず、教材用の簡易評価だけを行う。
 */
export function buildSql(mode: 'concat' | 'param', input: string): string {
  if (mode === 'concat') {
    return `SELECT id, owner, title, visibility FROM documents WHERE id = '${input}'`;
  }
  return "SELECT id, owner, title, visibility FROM documents WHERE id = ?";
}

/** 教材用の簡易クエリ評価。SQL エンジンではない。 */
export function runQuery(mode: 'concat' | 'param', input: string): QueryOutcome {
  const sql = buildSql(mode, input);
  const notes: string[] = [];

  if (mode === 'param') {
    const literal = input.trim();
    const asNumber = Number(literal);
    const rows = Number.isInteger(asNumber)
      ? DOCUMENTS.filter((row) => row.id === asNumber)
      : [];
    notes.push('入力はプレースホルダに値として渡され、SQL の構文としては解釈されません。');
    if (rows.length === 0) notes.push('該当する行はありません。');
    return { sql, rows, leaked: false, notes, statementCount: 1 };
  }

  let effective = input;
  if (effective.includes('--')) {
    effective = effective.slice(0, effective.indexOf('--'));
    notes.push('-- 以降はコメントとして無視されます。');
  }

  const alwaysTrue = /or\s+1\s*=\s*1/i.test(effective) || /'\s*or\s*'/i.test(effective);
  const union = /union\s+select/i.test(effective);

  if (alwaysTrue) {
    notes.push('WHERE 句が常に真になり、条件が消えました。');
    return { sql, rows: DOCUMENTS, leaked: true, notes, statementCount: 1 };
  }

  if (union) {
    notes.push('UNION SELECT で別の表の行を混ぜられます（ここでは users 表を模擬）。');
    const fake: DocRow[] = [
      { id: 900, owner: 'admin', title: 'admin@example.com / パスワードハッシュ', visibility: 'private' },
      { id: 901, owner: 'admin', title: 'API キー', visibility: 'private' },
    ];
    return { sql, rows: [...DOCUMENTS.slice(0, 1), ...fake], leaked: true, notes, statementCount: 1 };
  }

  const quoted = effective.trim().replace(/^'|'$/g, '');
  const asNumber = Number(quoted);
  const rows = Number.isInteger(asNumber)
    ? DOCUMENTS.filter((row) => row.id === asNumber)
    : [];
  if (effective.includes(';')) {
    notes.push('複文は、ドライバが許可していれば追加の文として実行されます（ここでは実行しません）。');
  }
  return { sql, rows, leaked: rows.some((row) => row.visibility === 'private'), notes, statementCount: 1 };
}
