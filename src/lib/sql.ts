import type { Lang } from './i18n'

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

/** 英語版の本文用データ。ID と所有者は日本語版と同じ。 */
export const DOCUMENTS_EN: DocRow[] = [
  { id: 1, owner: 'alice', title: 'Quarterly sales memo', visibility: 'private' },
  { id: 2, owner: 'alice', title: 'New product proposal', visibility: 'private' },
  { id: 3, owner: 'bob', title: 'Public company profile', visibility: 'public' },
  { id: 4, owner: 'bob', title: 'Performance review draft', visibility: 'private' },
];

const TEXT = {
  ja: {
    param: [
      '入力はプレースホルダに値として渡され、SQL の構文としては解釈されません。',
      '該当する行はありません。',
    ],
    comment: '-- 以降はコメントとして無視されます。',
    alwaysTrue: 'WHERE 句が常に真になり、条件が消えました。',
    union: 'UNION SELECT で別の表の行を混ぜられます（ここでは users 表を模擬）。',
    unionRow: 'admin@example.com / パスワードハッシュ',
    unionRow2: 'API キー',
    multi: '複文は、ドライバが許可していれば追加の文として実行されます（ここでは実行しません）。',
  },
  en: {
    param: [
      'The input is bound as a value in a placeholder and never parsed as SQL syntax.',
      'No rows match.',
    ],
    comment: 'Everything after -- is ignored as a comment.',
    alwaysTrue: 'The WHERE clause is always true, so the condition disappeared.',
    union: 'UNION SELECT mixes rows from another table (the users table is simulated here).',
    unionRow: 'admin@example.com / password hash',
    unionRow2: 'API key',
    multi: 'With a driver that allows it, the second statement runs as an additional query (not executed here).',
  },
} as const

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
export function runQuery(mode: 'concat' | 'param', input: string, lang: Lang = 'ja'): QueryOutcome {
  const t = TEXT[lang];
  const documents = lang === 'en' ? DOCUMENTS_EN : DOCUMENTS;
  const sql = buildSql(mode, input);
  const notes: string[] = [];

  if (mode === 'param') {
    const literal = input.trim();
    const asNumber = Number(literal);
    const rows = Number.isInteger(asNumber)
      ? documents.filter((row) => row.id === asNumber)
      : [];
    notes.push(t.param[0]);
    if (rows.length === 0) notes.push(t.param[1]);
    return { sql, rows, leaked: false, notes, statementCount: 1 };
  }

  let effective = input;
  if (effective.includes('--')) {
    effective = effective.slice(0, effective.indexOf('--'));
    notes.push(t.comment);
  }

  const alwaysTrue = /or\s+1\s*=\s*1/i.test(effective) || /'\s*or\s*'/i.test(effective);
  const union = /union\s+select/i.test(effective);

  if (alwaysTrue) {
    notes.push(t.alwaysTrue);
    return { sql, rows: documents, leaked: true, notes, statementCount: 1 };
  }

  if (union) {
    notes.push(t.union);
    const fake: DocRow[] = [
      { id: 900, owner: 'admin', title: t.unionRow, visibility: 'private' },
      { id: 901, owner: 'admin', title: t.unionRow2, visibility: 'private' },
    ];
    return { sql, rows: [...documents.slice(0, 1), ...fake], leaked: true, notes, statementCount: 1 };
  }

  const quoted = effective.trim().replace(/^'|'$/g, '');
  const asNumber = Number(quoted);
  const rows = Number.isInteger(asNumber)
    ? documents.filter((row) => row.id === asNumber)
    : [];
  if (effective.includes(';')) {
    notes.push(t.multi);
  }
  return { sql, rows, leaked: rows.some((row) => row.visibility === 'private'), notes, statementCount: 1 };
}
