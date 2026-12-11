/**
 * 教材の英語メタデータ（タイトル・一覧用の要約・タグ）。
 *
 * 本文の英訳は段階的に進める。ここにあるのは一覧と教材ページ冒頭で使う要約で、
 * 本文セクションは日本語のまま（教材ページにその旨を表示する）。
 */
export interface LessonEn {
  title: string;
  summary: string;
  tags: string[];
}

export const LESSON_EN: Record<string, LessonEn> = {
  'http-tls': {
    title: 'HTTP and HTTPS — encrypting the wire',
    summary:
      'Switch between plain HTTP and TLS-protected HTTPS and see what an on-path attacker observes, plus what certificate validation actually guarantees.',
    tags: ['TLS', 'HTTPS', 'certificates', 'MITM', 'HSTS'],
  },
  'crypto-encryption': {
    title: 'Symmetric and public-key encryption — the key distribution problem',
    summary:
      'Run symmetric encryption and public-key encryption side by side to see why sharing a secret key is the hard part.',
    tags: ['AES-GCM', 'RSA-OAEP', 'key exchange', 'hybrid encryption'],
  },
  'crypto-signature-hash': {
    title: 'Hashes and signatures — detecting tampering',
    summary:
      'Exercise one-way hashing and public-key signatures to see how tampering is detected and how password storage should be designed.',
    tags: ['SHA-256', 'ECDSA', 'signatures', 'salt', 'PBKDF2'],
  },
  'cookie-attributes': {
    title: 'Cookie attributes — when, where, and who can read them',
    summary:
      'Toggle Secure, HttpOnly and SameSite to compare when a cookie is stored, when it is sent, and whether JavaScript can read it.',
    tags: ['Cookie', 'SameSite', 'HttpOnly', 'CSRF', 'session'],
  },
  'same-origin-cors': {
    title: 'Same-origin policy and CORS — unreadable but reachable',
    summary:
      'Change origins, simple requests, preflights and credentials to see exactly what CORS controls and what it does not.',
    tags: ['SOP', 'CORS', 'preflight', 'origin', 'Fetch'],
  },
  'csp-clickjacking': {
    title: 'CSP and clickjacking — restricting execution and embedding',
    summary:
      'Switch allowlists, nonces and frame-ancestors to see how CSP limits XSS damage and how embedding is blocked.',
    tags: ['CSP', 'nonce', 'clickjacking', 'frame-ancestors', 'X-Frame-Options'],
  },
  xss: {
    title: 'Cross-site scripting (XSS) — getting the output context wrong',
    summary:
      'Place the same input in HTML, attributes, JavaScript and URLs to see when it becomes markup or script, and which escaping is required.',
    tags: ['XSS', 'escaping', 'innerHTML', 'CSP', 'output encoding'],
  },
  csrf: {
    title: "Cross-site request forgery (CSRF) — when the victim's cookie helps the attacker",
    summary:
      'Reproduce a cross-site request that rides on the victim session, then compare tokens and SameSite to see where the chain breaks.',
    tags: ['CSRF', 'SameSite', 'CSRF token', 'Origin check', 'session'],
  },
  'sql-injection': {
    title: 'SQL injection — when input turns from value into syntax',
    summary:
      'Compare string-concatenated SQL with placeholders, and see condition bypass, UNION reads and stacked statements.',
    tags: ['SQL injection', 'placeholders', 'UNION', 'authorization', 'input validation'],
  },
  ssrf: {
    title: 'SSRF — using the server as a stepping stone into the internal network',
    summary:
      'With a URL-fetch feature, compare public and internal targets, and see how allowlists and network isolation change reachability.',
    tags: ['SSRF', 'allowlist', 'metadata', 'network isolation', 'URL validation'],
  },
  'session-idor': {
    title: 'Session auth and IDOR — logged in is not authorized',
    summary:
      'Change an ID in the URL to read another user document, and see the difference between function-level and object-level authorization.',
    tags: ['IDOR', 'BOLA', 'authorization', 'session', 'access control'],
  },
  jwt: {
    title: 'JWT — a readable token and detectable tampering',
    summary:
      'Issue an HMAC-signed JWT, then try payload edits, expiry and alg none to see what signature and claim validation each cover.',
    tags: ['JWT', 'HS256', 'signature', 'claims', 'alg none'],
  },
  'oauth-pkce': {
    title: 'OAuth 2.0 and PKCE — invalidating a stolen authorization code',
    summary:
      'Assume the authorization code is stolen in the code flow, and see how PKCE, state and redirect_uri validation stop the exchange.',
    tags: ['OAuth 2.0', 'PKCE', 'authorization code', 'state', 'redirect'],
  },
  'defense-in-depth': {
    title: 'WAF and defense in depth — separating the layers',
    summary:
      'See which layer stops what, and why a WAF or monitoring alone is not a substitute for fixing the cause.',
    tags: ['WAF', 'defense in depth', 'API gateway', 'design'],
  },
  'reverse-proxy-tls': {
    title: 'Reverse proxy and TLS termination — where encryption ends',
    summary:
      'Follow a request through a reverse proxy to see which hop is encrypted and which headers you must not trust.',
    tags: ['TLS', 'reverse proxy', 'defense in depth', 'X-Forwarded-Proto'],
  },
  'dependency-risk': {
    title: 'Vulnerable dependencies — checking reachability',
    summary:
      'A CVE in a dependency is not automatically exploitable here. Compare version ranges and reachable code paths.',
    tags: ['dependencies', 'CVE', 'CVSS', 'supply chain'],
  },
  'directory-traversal': {
    title: 'Directory traversal — when a path escapes its base',
    summary:
      'Follow a file path built from user input and see how normalization and base-directory checks stop escapes.',
    tags: ['path handling', 'file read', 'input validation', 'CWE-22'],
  },
  'command-injection': {
    title: 'Command injection — when input becomes shell syntax',
    summary:
      'Compare shell string building with argument arrays, and see which characters change the command that actually runs.',
    tags: ['shell', 'command execution', 'argument array', 'CWE-78'],
  },
  'error-information-leak': {
    title: 'Error messages that leak — when failures explain internals',
    summary:
      'Compare detailed errors with generic responses and see what stack traces, SQL errors and debug pages expose.',
    tags: ['error handling', 'information leak', 'logging', 'CWE-209'],
  },
  'session-fixation': {
    title: 'Session fixation — logging in with a pre-set ID',
    summary:
      'See how an attacker-chosen session ID survives login, and why rotating the ID on authentication closes the gap.',
    tags: ['session management', 'Cookie', 'authentication', 'CWE-384'],
  },
  'open-redirect': {
    title: 'Open redirect — when the return target points outside',
    summary:
      'Compare a redirect that trusts any URL with allowlist and relative-path checks, and see how it enables phishing.',
    tags: ['redirect', 'URL validation', 'phishing', 'CWE-601'],
  },
};

export function lessonEn(slug: string): LessonEn | undefined {
  return LESSON_EN[slug];
}
