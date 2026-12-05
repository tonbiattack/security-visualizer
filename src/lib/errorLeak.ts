export type ErrorStyle = 'verbose' | 'generic' | 'generic-with-id';

export interface ErrorLeakResult {
  status: number;
  body: string;
  leaked: string[];
  safe: boolean;
  summary: string;
}

const STACK = `Error: connect ECONNREFUSED 10.0.3.12:5432
    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1595:16)
    at Protocol._enqueue (/srv/app/node_modules/pg/lib/connection.js:136:16)`;
const SQL = `error: relation "orders_archive" does not exist
  query: SELECT * FROM orders_archive WHERE user_id = $1`;
const PATH = '/srv/app/src/repositories/orderRepository.ts:88';
const SECRET = 'postgres://app:S3cr3t-demo@10.0.3.12:5432/orders';

export function evaluateErrorResponse(style: ErrorStyle, maskSecrets: boolean): ErrorLeakResult {
  const leaked: string[] = [];

  if (style === 'verbose') {
    leaked.push('内部ホストとポート（10.0.3.12:5432）', 'スタックトレースとソースパス', 'SQL 文とテーブル名');
    if (!maskSecrets) leaked.push('接続文字列（パスワードを含む）');
    const lines = ['Internal Server Error', STACK, SQL, PATH];
    if (!maskSecrets) lines.push(`config: ${SECRET}`);
    return {
      status: 500,
      body: lines.join('\n'),
      leaked,
      safe: false,
      summary: '利用者向けの応答に、内部構成と実装の詳細がそのまま含まれています。',
    };
  }

  const body =
    style === 'generic'
      ? '処理を完了できませんでした。時間をおいて再度お試しください。'
      : '処理を完了できませんでした。時間をおいて再度お試しください。\n問い合わせ ID: req-8f3c21';

  return {
    status: 500,
    body,
    leaked: style === 'generic-with-id' ? [] : [],
    safe: true,
    summary:
      style === 'generic-with-id'
        ? '利用者には一般的なメッセージと相関 ID だけを返しています。詳細は内部ログに記録し、ID で突き合わせます。'
        : '利用者には一般的なメッセージだけを返しています。詳細は内部ログに記録します。',
  };
}
