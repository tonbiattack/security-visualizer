export interface GlossaryTerm {
  term: string;
  reading?: string;
  summary: string;
  lessonSlug: string;
  aliases?: string[];
}

/** 教材本文で説明している用語だけを掲載する。独立した定義を増やさない。 */
export const GLOSSARY: GlossaryTerm[] = [
  { term: 'クリックジャッキング', reading: 'くりっくじゃっきんぐ', summary: '透明な iframe を重ね、意図しない操作をさせる攻撃。', lessonSlug: 'csp-clickjacking' },
  { term: 'CSP', summary: '読み込む資源とスクリプトの実行元をブラウザに制限させる仕組み。', lessonSlug: 'csp-clickjacking', aliases: ['Content Security Policy'] },
  { term: 'HttpOnly', summary: 'JavaScript から Cookie を読めなくする属性。', lessonSlug: 'cookie-attributes' },
  { term: 'SameSite', summary: 'クロスサイトのリクエストに Cookie を付けるかを制御する属性。', lessonSlug: 'cookie-attributes' },
  { term: 'Secure', summary: 'HTTPS の通信でだけ Cookie を送る属性。', lessonSlug: 'cookie-attributes' },
  { term: 'セッション固定', summary: '攻撃者が用意したセッション ID を利用者に使わせる攻撃。', lessonSlug: 'session-fixation' },
  { term: 'CSRF トークン', summary: '画面ごとに発行し、送信元の正規性を確認する値。', lessonSlug: 'csrf' },
  { term: 'オリジン', summary: 'スキーム・ホスト・ポートの組み合わせ。同一オリジン判定の単位。', lessonSlug: 'same-origin-cors' },
  { term: 'プリフライト', summary: '本リクエスト前にブラウザが送る OPTIONS の確認要求。', lessonSlug: 'same-origin-cors' },
  { term: 'ワイルドカード', summary: '任意の値に一致させる指定。CORS では許可範囲が広がりすぎる。', lessonSlug: 'same-origin-cors' },
  { term: 'HSTS', summary: '以後の通信を HTTPS に限定するようブラウザへ伝える応答ヘッダ。', lessonSlug: 'http-tls', aliases: ['Strict-Transport-Security'] },
  { term: 'preload', summary: 'HSTS の対象サイトをブラウザの初期リストに登録する仕組み。', lessonSlug: 'http-tls' },
  { term: 'IDOR', summary: 'オブジェクト参照の認可漏れ。他人の ID を指定して資源を取得できる。', lessonSlug: 'session-idor', aliases: ['Insecure Direct Object Reference'] },
  { term: 'テナント境界', summary: '顧客ごとに分離されたデータの範囲。', lessonSlug: 'session-idor' },
  { term: 'BOLA', summary: 'API のオブジェクトレベル認可の不備。', lessonSlug: 'session-idor' },
  { term: 'SQL インジェクション', summary: '入力がクエリの構文として解釈され、意図しない操作が行われる問題。', lessonSlug: 'sql-injection', aliases: ['SQLi', 'SQL injection'] },
  { term: 'プレースホルダ', summary: '値をクエリの構文から切り離して渡す仕組み。', lessonSlug: 'sql-injection', aliases: ['パラメータ化クエリ'] },
  { term: 'パスドラバーサル', summary: '`../` などで公開ディレクトリの外を読む攻撃。', lessonSlug: 'directory-traversal', aliases: ['ディレクトリトラバーサル'] },
  { term: '正規化', summary: 'パスや文字列を比較できる形にそろえる処理。', lessonSlug: 'directory-traversal' },
  { term: 'コマンドインジェクション', summary: '入力がシェルコマンドの一部として実行される問題。', lessonSlug: 'command-injection', aliases: ['OS コマンドインジェクション'] },
  { term: 'シェル', summary: 'コマンドを解釈して実行するプログラム。', lessonSlug: 'command-injection' },
  { term: 'SSRF', summary: 'サーバーに任意の URL へ接続させる攻撃。内部到達の踏み台になる。', lessonSlug: 'ssrf', aliases: ['Server-Side Request Forgery'] },
  { term: 'メタデータサービス', summary: 'クラウドのインスタンス情報や一時資格情報を返す内部エンドポイント。', lessonSlug: 'ssrf', aliases: ['IMDS'] },
  { term: '許可リスト', summary: '明示した値だけを許可する方式。', lessonSlug: 'ssrf' },
  { term: 'XSS', summary: '入力したスクリプトが他の利用者のブラウザで実行される問題。', lessonSlug: 'xss', aliases: ['クロスサイトスクリプティング'] },
  { term: 'エスケープ', summary: '特別な意味を持つ文字を無害な表現に置き換える処理。', lessonSlug: 'xss' },
  { term: 'DOM ベース XSS', summary: 'サーバーを経由せず、クライアント側の描画で発生する XSS。', lessonSlug: 'xss' },
  { term: 'JWT', summary: '署名されたクレームを運ぶトークン形式。', lessonSlug: 'jwt', aliases: ['JSON Web Token'] },
  { term: 'alg=none', summary: '署名なしを意味する指定。検証側が受け入れると改ざんできる。', lessonSlug: 'jwt' },
  { term: 'PKCE', summary: '認可コード横取りへの対策。コード交換時に検証子を突き合わせる。', lessonSlug: 'oauth-pkce', aliases: ['Proof Key for Code Exchange'] },
  { term: 'state', summary: '認可要求と戻りの対応を確認する値。CSRF 対策も兼ねる。', lessonSlug: 'oauth-pkce' },
  { term: 'リダイレクト URI', summary: '認可後に戻す先。登録値との照合が必須。', lessonSlug: 'oauth-pkce' },
  { term: 'WAF', summary: '通信の内容から既知の攻撃パターンを検知・遮断する仕組み。', lessonSlug: 'reverse-proxy-tls', aliases: ['Web Application Firewall'] },
  { term: 'シグネチャ', summary: '既知のパターンとの一致で検知する方式。', lessonSlug: 'reverse-proxy-tls' },
  { term: '多層防御', summary: '単一の対策に依存せず、複数の層で影響を減らす考え方。', lessonSlug: 'defense-in-depth', aliases: ['defense in depth'] },
  { term: '最小権限', summary: '必要な範囲だけの権限を与える原則。', lessonSlug: 'defense-in-depth' },
  { term: 'エラーメッセージ', summary: '失敗時に返す情報。内部の構成や値が含まれると攻撃の手がかりになる。', lessonSlug: 'error-information-leak' },
  { term: 'スタックトレース', summary: '例外発生時の呼び出し履歴。内部構造が分かる。', lessonSlug: 'error-information-leak' },
  { term: 'オープンリダイレクト', summary: '外部サイトへ自由に転送させる問題。フィッシングの踏み台になる。', lessonSlug: 'open-redirect' },
  { term: 'CWE', summary: '脆弱性の種類を表す共通の識別子。', lessonSlug: 'xss', aliases: ['Common Weakness Enumeration'] },
];
