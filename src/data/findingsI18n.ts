/**
 * 逆引き（診断の指摘）の英語表示。
 *
 * 日本語の正本は `findings.ts`。ここには表示と検索に使う英語名・説明・別名だけを置く。
 * 指摘 ID は言語に依存させない。
 */
export interface FindingEn {
  title: string;
  summary: string;
  aliases: string[];
}

export const FINDING_EN: Record<string, FindingEn> = {
  'cookie-secure-missing': {
    title: 'Cookie without the Secure attribute',
    summary:
      'A cookie issued over HTTPS without Secure can be sent in cleartext along any path that reaches the same host over HTTP.',
    aliases: ['Secure flag missing', 'Cookie missing Secure', 'Secure attribute absent'],
  },
  'cookie-httponly-missing': {
    title: 'Cookie without the HttpOnly attribute',
    summary:
      'Without HttpOnly a cookie is readable from JavaScript, so a successful XSS can carry the session value away.',
    aliases: ['HttpOnly flag missing', 'Cookie missing HttpOnly', 'Cookie readable from JavaScript'],
  },
  'cookie-samesite-missing': {
    title: 'Cookie with a missing or weak SameSite attribute',
    summary:
      'Without SameSite the browser default (Lax) applies, so cross-site top-level GET navigations still send the cookie. SameSite=None requires Secure; otherwise browsers reject the cookie.',
    aliases: ['SameSite missing', 'SameSite=None without Secure', 'Weak SameSite'],
  },
  'hsts-missing': {
    title: 'Missing Strict-Transport-Security',
    summary:
      'Without HSTS the first request or a link navigation can use HTTP, allowing cleartext traffic before any redirect.',
    aliases: ['HSTS not set', 'Strict-Transport-Security missing', 'No HSTS header'],
  },
  'tls-certificate-validation': {
    title: 'Improper TLS certificate validation',
    summary:
      'Disabling certificate checks or ignoring expiry means the traffic is encrypted but a man-in-the-middle cannot be detected.',
    aliases: ['Certificate validation disabled', 'TLS verification turned off', 'Expired certificate accepted'],
  },
  'cleartext-http': {
    title: 'Sensitive data sent over plain HTTP',
    summary:
      'On HTTP a third party on the path can read and modify the payload, so credentials and personal data must not travel unencrypted.',
    aliases: ['Plain HTTP', 'Cleartext transmission', 'HTTP instead of HTTPS'],
  },
  'csp-missing': {
    title: 'Missing Content-Security-Policy',
    summary:
      'Without CSP there is no layer to limit script execution once XSS succeeds. CSP alone does not prevent XSS.',
    aliases: ['CSP not set', 'No Content-Security-Policy', 'Missing CSP header'],
  },
  clickjacking: {
    title: 'Clickjacking (frame-ancestors / X-Frame-Options missing)',
    summary: 'If the page can be framed, a transparent overlay can steer a click into a different action.',
    aliases: ['Clickjacking', 'Frame embedding allowed', 'Missing X-Frame-Options'],
  },
  'cors-permissive': {
    title: 'Permissive CORS configuration',
    summary:
      "Reflecting any Origin without an allowlist, especially with credentials, lets other sites' scripts read authenticated responses. Browsers block wildcard * together with credentials.",
    aliases: ['CORS misconfiguration', 'Reflected Origin', 'Access-Control-Allow-Origin wildcard'],
  },
  xss: {
    title: 'Cross-site scripting (XSS)',
    summary:
      'User input reaches HTML, attribute, JavaScript or URL context without escaping for that context and is interpreted as code.',
    aliases: ['XSS', 'Cross-site scripting', 'Reflected XSS', 'Stored XSS'],
  },
  csrf: {
    title: 'Cross-site request forgery (CSRF)',
    summary:
      "A request from another site changes state while the browser keeps sending cookie authentication, so actions happen without the user's intent.",
    aliases: ['CSRF', 'Cross-site request forgery', 'Session riding'],
  },
  'sql-injection': {
    title: 'SQL injection',
    summary:
      'Concatenating input into SQL lets an attacker change conditions or read other tables. Keep syntax and data separate with placeholders.',
    aliases: ['SQLi', 'SQL injection', 'Unsanitized SQL'],
  },
  ssrf: {
    title: 'Server-side request forgery (SSRF)',
    summary: 'When the server fetches a user-supplied URL it can reach internal addresses and metadata services.',
    aliases: ['SSRF', 'Server-side request forgery', 'Internal URL fetch'],
  },
  idor: {
    title: 'Broken object-level authorization (IDOR / BOLA)',
    summary:
      "Swapping a resource ID in a URL or API request returns another user's data when ownership is not checked.",
    aliases: ['IDOR', 'BOLA', 'Insecure direct object reference'],
  },
  'jwt-signature-verification': {
    title: 'JWT signature not verified',
    summary:
      'If the signature is not verified, or alg: none is accepted, a token with a modified payload such as role is accepted.',
    aliases: ['JWT signature bypass', 'alg none', 'Unsigned JWT accepted'],
  },
  'oauth-redirect-uri': {
    title: 'OAuth redirect_uri not validated',
    summary:
      "Without exact matching an authorization code can be delivered to an attacker's site and exchanged for tokens. PKCE neutralizes this interception.",
    aliases: ['Open redirect_uri', 'redirect_uri mismatch', 'OAuth code interception'],
  },
  'error-information-leak': {
    title: 'Error messages leak information',
    summary: 'Returning database errors or stack traces exposes table names, SQL syntax and internal paths.',
    aliases: ['Verbose error', 'Stack trace exposed', 'Debug error page'],
  },
  'password-hashing': {
    title: 'Weak password storage',
    summary:
      'Fast hashes or unsalted storage make leaked passwords easy to crack with brute force or rainbow tables. Use a slow algorithm such as Argon2.',
    aliases: ['Weak password hash', 'MD5 password', 'Unsalted password'],
  },
  'directory-traversal': {
    title: 'Path traversal',
    summary:
      'Concatenating ../ into a file name lets an attacker read configuration or customer data outside the public directory. Check the resolved path stays inside the allowed root.',
    aliases: ['Path traversal', 'Directory traversal', '../ traversal'],
  },
  'command-injection': {
    title: 'OS command injection',
    summary:
      'Concatenating input into a shell command lets ; or $() run extra commands. Pass an argument array and validate input against an allowlist.',
    aliases: ['Command injection', 'Shell injection', 'OS command injection'],
  },
  'session-fixation': {
    title: 'Session fixation',
    summary:
      'If the session ID does not change at login, an ID planted by an attacker stays authenticated. Regenerate on success and invalidate the old ID.',
    aliases: ['Session fixation', 'Session ID not rotated'],
  },
  'open-redirect': {
    title: 'Open redirect',
    summary:
      'Taking the return target from the request allows //evil.example to send users to another site. Use a fixed allowlist or URL parsing plus same-origin check.',
    aliases: ['Open redirect', 'Unvalidated redirect', 'Redirect to external site'],
  },
  'vulnerable-dependency': {
    title: 'Reachable vulnerable dependency',
    summary:
      'A CVE alone does not prove impact. Confirm the affected feature is used and reachable from external input, then update if it is.',
    aliases: ['Vulnerable dependency', 'Outdated library', 'Known CVE in dependency'],
  },
  'weak-encryption': {
    title: 'Weak encryption algorithm, mode or randomness',
    summary:
      'If the algorithm, mode or randomness does not match the purpose, encryption does not protect. Define requirements per use and stick to standard constructions.',
    aliases: ['Weak cipher', 'ECB mode', 'Predictable IV'],
  },
  'oauth-pkce-missing': {
    title: 'Authorization code interception not mitigated (PKCE missing)',
    summary:
      'PKCE makes an intercepted authorization code unusable by matching the verifier with the challenge. Treat it as required for public clients.',
    aliases: ['PKCE missing', 'No code_challenge', 'Authorization code interception'],
  },
};
