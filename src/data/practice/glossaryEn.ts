/**
 * 用語集の英語表示。キーは glossary.ts の term（日本語表記）と一致させる。
 * 定義は教材本文の説明を 1 文にまとめたもので、独立した定義を増やさない。
 */
export interface GlossaryTermEn {
  term: string;
  summary: string;
}

export const GLOSSARY_EN: Record<string, GlossaryTermEn> = {
  クリックジャッキング: {
    term: 'Clickjacking',
    summary: 'Overlaying a transparent iframe so the user triggers an action they did not intend.',
  },
  CSP: {
    term: 'CSP',
    summary: 'Lets the browser restrict which sources may load resources and run scripts.',
  },
  HttpOnly: {
    term: 'HttpOnly',
    summary: 'A cookie attribute that hides the cookie from JavaScript.',
  },
  SameSite: {
    term: 'SameSite',
    summary: 'A cookie attribute that controls whether the cookie is sent with cross-site requests.',
  },
  Secure: {
    term: 'Secure',
    summary: 'A cookie attribute that sends the cookie only over HTTPS.',
  },
  セッション固定: {
    term: 'Session fixation',
    summary: 'An attack that makes a user adopt a session ID the attacker chose.',
  },
  'CSRF トークン': {
    term: 'CSRF token',
    summary: 'A per-form value that proves the request came from the site’s own page.',
  },
  オリジン: {
    term: 'Origin',
    summary: 'Scheme, host and port together; the unit browsers use for same-origin checks.',
  },
  プリフライト: {
    term: 'Preflight request',
    summary: 'The OPTIONS check the browser sends before a cross-origin request.',
  },
  ワイルドカード: {
    term: 'Wildcard',
    summary: 'A pattern that matches any value; in CORS it widens access too far.',
  },
  HSTS: {
    term: 'HSTS',
    summary: 'A response header that tells the browser to use HTTPS for this site from now on.',
  },
  preload: {
    term: 'HSTS preload',
    summary: 'Registers a site in the browser’s built-in HSTS list.',
  },
  IDOR: {
    term: 'IDOR',
    summary: 'Missing authorization on an object reference, so another user’s ID returns their data.',
  },
  テナント境界: {
    term: 'Tenant boundary',
    summary: 'The data boundary that separates one customer from another.',
  },
  BOLA: {
    term: 'BOLA',
    summary: 'Broken object-level authorization in an API.',
  },
  'SQL インジェクション': {
    term: 'SQL injection',
    summary: 'Input interpreted as query syntax, so unintended operations run.',
  },
  プレースホルダ: {
    term: 'Placeholder (parameterized query)',
    summary: 'Passes values separately from the query syntax.',
  },
  パスドラバーサル: {
    term: 'Path traversal',
    summary: 'Reading outside the public directory with ../ and similar sequences.',
  },
  正規化: {
    term: 'Normalization',
    summary: 'Rewriting paths or strings into a comparable form.',
  },
  コマンドインジェクション: {
    term: 'Command injection',
    summary: 'Input that becomes part of a shell command.',
  },
  シェル: {
    term: 'Shell',
    summary: 'A program that interprets and runs commands.',
  },
  SSRF: {
    term: 'SSRF',
    summary: 'Makes the server connect to an arbitrary URL, often as a step into the internal network.',
  },
  メタデータサービス: {
    term: 'Metadata service',
    summary: 'An internal endpoint that returns instance details or temporary credentials.',
  },
  許可リスト: {
    term: 'Allowlist',
    summary: 'Accepting only explicitly listed values.',
  },
  XSS: {
    term: 'XSS',
    summary: 'Input interpreted as code and executed in another user’s browser.',
  },
  エスケープ: {
    term: 'Escaping',
    summary: 'Replacing characters with harmless representations that keep their meaning.',
  },
  'DOM ベース XSS': {
    term: 'DOM-based XSS',
    summary: 'XSS that happens in client-side rendering without passing through the server.',
  },
  JWT: {
    term: 'JWT',
    summary: 'A token format that carries signed claims.',
  },
  'alg=none': {
    term: 'alg=none',
    summary: 'The “unsigned” token header; if verifiers accept it, tokens can be forged.',
  },
  PKCE: {
    term: 'PKCE',
    summary: 'Binds the authorization code exchange to a verifier, blocking code interception.',
  },
  state: {
    term: 'OAuth state',
    summary: 'A value that matches a callback to its authorization request, also acting as CSRF protection.',
  },
  'リダイレクト URI': {
    term: 'Redirect URI',
    summary: 'Where the authorization server returns the user; it must be matched against registered values.',
  },
  WAF: {
    term: 'WAF',
    summary: 'Inspects traffic for known attack patterns and blocks them.',
  },
  シグネチャ: {
    term: 'Signature',
    summary: 'Detection by matching known patterns.',
  },
  多層防御: {
    term: 'Defense in depth',
    summary: 'Reducing impact with several independent layers instead of one control.',
  },
  最小権限: {
    term: 'Least privilege',
    summary: 'Granting only the access needed for the task.',
  },
  エラーメッセージ: {
    term: 'Error message',
    summary: 'The response on failure; internal details in it guide attackers.',
  },
  スタックトレース: {
    term: 'Stack trace',
    summary: 'The call history at the point of an exception, which reveals internals.',
  },
  オープンリダイレクト: {
    term: 'Open redirect',
    summary: 'Sending users to any external site, often as a phishing step.',
  },
  CWE: {
    term: 'CWE',
    summary: 'A shared identifier for weakness types.',
  },
};
