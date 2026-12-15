import type { Finding } from '../lib/findings';

/**
 * 診断レポートで見かける指摘名と教材の対応表。
 * CWE は確証のあるものだけを載せる。CVE 番号との対応は扱わない。
 */
export const FINDINGS: Finding[] = [
  {
    id: 'cookie-secure-missing',
    title: 'Secure 属性のない Cookie',
    english: 'Sensitive Cookie in HTTPS Session Without Secure Attribute',
    aliases: ['Secure 未設定', 'Cookie に Secure がない', 'Secure flag missing', 'Cookie without Secure'],
    cwes: [{ id: 'CWE-614', name: "Sensitive Cookie in HTTPS Session Without 'Secure' Attribute" }],
    lessonSlug: 'cookie-attributes',
    riskTopic: 'cookie-flags',
    summary:
      'HTTPS で発行した Cookie に Secure が無いと、同じホストへ HTTP で到達できる経路から平文で送信され得ます。',
    keywords: ['Cookie', 'Secure', 'セキュアクッキー', '平文送信', '盗聴'],
    references: [
      {
        title: 'Set-Cookie: Secure',
        url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Set-Cookie',
        source: 'MDN',
      },
      {
        title: 'CWE-614: Sensitive Cookie in HTTPS Session Without Secure Attribute',
        url: 'https://cwe.mitre.org/data/definitions/614.html',
        source: 'その他',
      },
      {
        title: 'OWASP Session Management Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
        source: 'OWASP',
      },
    ],
  },
  {
    id: 'cookie-httponly-missing',
    title: 'HttpOnly 属性のない Cookie',
    english: "Sensitive Cookie Without 'HttpOnly' Flag",
    aliases: ['HttpOnly 未設定', 'Cookie に HttpOnly がない', 'HttpOnly flag missing'],
    cwes: [{ id: 'CWE-1004', name: "Sensitive Cookie Without 'HttpOnly' Flag" }],
    lessonSlug: 'cookie-attributes',
    riskTopic: 'cookie-flags',
    summary:
      'HttpOnly が無い Cookie は JavaScript から読めるため、XSS が成立した時点でセッション値が持ち出されます。',
    keywords: ['Cookie', 'HttpOnly', 'XSS', 'document.cookie', 'セッション窃取'],
    references: [
      {
        title: 'OWASP Session Management Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-1004: Sensitive Cookie Without HttpOnly Flag',
        url: 'https://cwe.mitre.org/data/definitions/1004.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'cookie-samesite-missing',
    title: 'SameSite 属性が未設定・不適切な Cookie',
    english: 'Sensitive Cookie with Improper SameSite Attribute',
    aliases: ['SameSite 未設定', 'SameSite=None で Secure なし', 'Cookie の SameSite がない'],
    cwes: [{ id: 'CWE-1275', name: 'Sensitive Cookie with Improper SameSite Attribute' }],
    lessonSlug: 'cookie-attributes',
    riskTopic: 'cookie-flags',
    summary:
      'SameSite が未設定だとブラウザの既定（Lax）で扱われ、トップレベル遷移の GET などではクロスサイト送信されます。SameSite=None は Secure が必須で、満たさない Cookie はブラウザに拒否されます。',
    keywords: ['Cookie', 'SameSite', 'クロスサイト', 'CSRF', 'Lax', 'Strict', 'None'],
    references: [
      {
        title: 'SameSite cookies',
        url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Set-Cookie/SameSite',
        source: 'MDN',
      },
      {
        title: 'CWE-1275: Sensitive Cookie with Improper SameSite Attribute',
        url: 'https://cwe.mitre.org/data/definitions/1275.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'hsts-missing',
    title: 'HSTS（Strict-Transport-Security）が未設定',
    english: 'Missing Strict-Transport-Security Header',
    aliases: ['HSTS 未設定', 'Strict-Transport-Security ヘッダーなし', 'HSTS header missing'],
    cwes: [{ id: 'CWE-319', name: 'Cleartext Transmission of Sensitive Information' }],
    lessonSlug: 'http-tls',
    riskTopic: 'hsts',
    summary:
      'HSTS が無いと、最初のアクセスやリンク遷移が HTTP になり、リダイレクト前の平文通信を許します。',
    keywords: ['HSTS', 'HTTP', 'HTTPS', 'リダイレクト', 'SSL ストリッピング', '平文'],
    references: [
      {
        title: 'Strict-Transport-Security',
        url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/Headers/Strict-Transport-Security',
        source: 'MDN',
      },
      {
        title: 'OWASP HTTP Strict Transport Security Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'RFC 6797: HTTP Strict Transport Security',
        url: 'https://datatracker.ietf.org/doc/html/rfc6797',
        source: 'RFC',
      },
    ],
  },
  {
    id: 'tls-certificate-validation',
    title: 'TLS 証明書の検証不備',
    english: 'Improper Certificate Validation',
    aliases: ['証明書検証の無効化', '証明書エラーの無視', 'Insecure TLS', 'verify=False'],
    cwes: [{ id: 'CWE-295', name: 'Improper Certificate Validation' }],
    lessonSlug: 'http-tls',
    summary:
      '証明書検証を切る・期限切れを無視する実装は、通信は暗号化されても中間者を検出できません。',
    keywords: ['TLS', '証明書', '中間者攻撃', 'MITM', 'verify', 'オレオレ証明書'],
    references: [
      {
        title: 'OWASP Transport Layer Security Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-295: Improper Certificate Validation',
        url: 'https://cwe.mitre.org/data/definitions/295.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'cleartext-http',
    title: '平文 HTTP での配信',
    english: 'Cleartext Transmission of Sensitive Information',
    aliases: ['HTTP 配信', 'TLS 未使用', 'HTTPS 化されていない', 'Non-HTTPS'],
    cwes: [{ id: 'CWE-319', name: 'Cleartext Transmission of Sensitive Information' }],
    lessonSlug: 'http-tls',
    summary:
      'HTTP では経路上の第三者が内容を読める・書き換えられるため、認証情報や個人情報をそのまま流せません。',
    keywords: ['HTTP', 'HTTPS', '平文', '盗聴', '改ざん', '暗号化'],
    references: [
      {
        title: 'OWASP Transport Layer Security Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-319: Cleartext Transmission of Sensitive Information',
        url: 'https://cwe.mitre.org/data/definitions/319.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'csp-missing',
    title: 'CSP（Content-Security-Policy）が未設定',
    english: 'Missing Content-Security-Policy Header',
    aliases: ['CSP 未設定', 'Content-Security-Policy なし', 'CSP header missing'],
    cwes: [{ id: 'CWE-693', name: 'Protection Mechanism Failure' }],
    lessonSlug: 'csp-clickjacking',
    riskTopic: 'csp',
    summary:
      'CSP が無いと、XSS が成立したときのスクリプト実行を緩和する層がありません。CSP 単体では XSS を防げません。',
    keywords: ['CSP', 'Content-Security-Policy', 'XSS', 'インラインスクリプト', 'nonce'],
    references: [
      {
        title: 'Content Security Policy (CSP)',
        url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/CSP',
        source: 'MDN',
      },
      {
        title: 'OWASP Content Security Policy Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-693: Protection Mechanism Failure',
        url: 'https://cwe.mitre.org/data/definitions/693.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'clickjacking',
    title: 'クリックジャッキング（frame-ancestors / X-Frame-Options 未設定）',
    english: 'Improper Restriction of Rendered UI Layers or Frames',
    aliases: ['X-Frame-Options 未設定', 'frame-ancestors 未設定', 'Clickjacking'],
    cwes: [{ id: 'CWE-1021', name: 'Improper Restriction of Rendered UI Layers or Frames' }],
    lessonSlug: 'csp-clickjacking',
    riskTopic: 'csp',
    summary:
      'ページを iframe で埋め込める状態だと、透明なオーバーレイで利用者のクリックを別操作へ誘導できます。',
    keywords: ['クリックジャッキング', 'iframe', 'X-Frame-Options', 'frame-ancestors', 'CSP'],
    references: [
      {
        title: 'OWASP Clickjacking Defense Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-1021: Improper Restriction of Rendered UI Layers or Frames',
        url: 'https://cwe.mitre.org/data/definitions/1021.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'cors-permissive',
    title: 'CORS の設定不備（任意オリジン許可）',
    english: 'Permissive Cross-domain Policy with Untrusted Domains',
    aliases: ['Access-Control-Allow-Origin: *', 'CORS ワイルドカード', 'CORS 設定ミス', 'CORS misconfiguration'],
    cwes: [{ id: 'CWE-942', name: 'Permissive Cross-domain Policy with Untrusted Domains' }],
    lessonSlug: 'same-origin-cors',
    riskTopic: 'cors',
    summary:
      '許可リストに照らさず任意の Origin を反射し、認証情報も許可すると、他サイトのスクリプトが認証済みの応答を読めます。ワイルドカード * と認証情報の併用は、ブラウザが応答を遮断します。',
    keywords: ['CORS', 'Access-Control-Allow-Origin', 'クロスオリジン', 'Same-Origin Policy', 'Credentials'],
    references: [
      {
        title: 'Cross-Origin Resource Sharing (CORS)',
        url: 'https://developer.mozilla.org/ja/docs/Web/HTTP/CORS',
        source: 'MDN',
      },
      {
        title: 'CWE-942: Permissive Cross-domain Policy with Untrusted Domains',
        url: 'https://cwe.mitre.org/data/definitions/942.html',
        source: 'その他',
      },
      {
        title: 'OWASP HTML5 Security Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html',
        source: 'OWASP',
      },
    ],
  },
  {
    id: 'xss',
    title: 'クロスサイトスクリプティング（XSS）',
    english: 'Improper Neutralization of Input During Web Page Generation',
    aliases: ['XSS', 'Reflected XSS', 'Stored XSS', 'DOM-based XSS', 'スクリプトインジェクション'],
    cwes: [{ id: 'CWE-79', name: "Improper Neutralization of Input During Web Page Generation ('Cross-site Scripting')" }],
    lessonSlug: 'xss',
    summary:
      '利用者の入力が HTML・属性・JavaScript・URL の文脈に応じてエスケープされず、コードとして解釈されます。',
    keywords: ['XSS', 'エスケープ', 'innerHTML', '出力エンコード', 'サニタイズ'],
    references: [
      {
        title: 'OWASP Cross Site Scripting Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-79: Cross-site Scripting',
        url: 'https://cwe.mitre.org/data/definitions/79.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'csrf',
    title: 'クロスサイトリクエストフォージェリ（CSRF）',
    english: 'Cross-Site Request Forgery',
    aliases: ['CSRF', 'XSRF', 'ワンクリック攻撃', 'リクエスト強要'],
    cwes: [{ id: 'CWE-352', name: 'Cross-Site Request Forgery (CSRF)' }],
    lessonSlug: 'csrf',
    riskTopic: 'csrf',
    summary:
      'Cookie 認証のまま、他サイトから状態を変えるリクエストを送られ、利用者の意図しない操作が成立します。',
    keywords: ['CSRF', 'トークン', 'SameSite', 'Origin ヘッダー', '状態変更'],
    references: [
      {
        title: 'OWASP Cross-Site Request Forgery Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-352: Cross-Site Request Forgery',
        url: 'https://cwe.mitre.org/data/definitions/352.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'sql-injection',
    title: 'SQL インジェクション',
    english: 'Improper Neutralization of Special Elements used in an SQL Command',
    aliases: ['SQLi', 'SQL インジェクション', 'SQL Injection'],
    cwes: [{ id: 'CWE-89', name: "Improper Neutralization of Special Elements used in an SQL Command ('SQL Injection')" }],
    lessonSlug: 'sql-injection',
    riskTopic: 'sql-injection',
    summary:
      '入力を SQL 文へ文字列連結すると、条件の改変や他テーブルの読み出しが成立します。プレースホルダで構文を分離します。',
    keywords: ['SQL', 'プレースホルダ', 'プリペアドステートメント', 'UNION', '認証回避'],
    references: [
      {
        title: 'OWASP SQL Injection Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-89: SQL Injection',
        url: 'https://cwe.mitre.org/data/definitions/89.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'ssrf',
    title: 'サーバーサイドリクエストフォージェリ（SSRF）',
    english: 'Server-Side Request Forgery',
    aliases: ['SSRF', 'サーバー側リクエスト偽装', '内部ネットワークアクセス'],
    cwes: [{ id: 'CWE-918', name: 'Server-Side Request Forgery (SSRF)' }],
    lessonSlug: 'ssrf',
    summary:
      '利用者が指定した URL をサーバーが取得すると、内部向けアドレスやメタデータサービスへ到達し得ます。',
    keywords: ['SSRF', 'URL 取得', 'メタデータ', '169.254.169.254', '許可リスト'],
    references: [
      {
        title: 'OWASP Server-Side Request Forgery Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-918: Server-Side Request Forgery',
        url: 'https://cwe.mitre.org/data/definitions/918.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'idor',
    title: 'オブジェクト参照の不備（IDOR / BOLA）',
    english: 'Authorization Bypass Through User-Controlled Key',
    aliases: ['IDOR', 'BOLA', '他人のデータが見える', '水平権限昇格', 'Insecure Direct Object Reference'],
    cwes: [{ id: 'CWE-639', name: 'Authorization Bypass Through User-Controlled Key' }],
    lessonSlug: 'session-idor',
    riskTopic: 'idor',
    summary:
      'URL や API の資源 ID を差し替えるだけで、所有者確認なしに他人のデータを取得できてしまいます。',
    keywords: ['IDOR', '認可', '所有者確認', 'BOLA', 'API', '権限'],
    references: [
      {
        title: 'OWASP Insecure Direct Object Reference Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-639: Authorization Bypass Through User-Controlled Key',
        url: 'https://cwe.mitre.org/data/definitions/639.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'jwt-signature-verification',
    title: 'JWT の署名検証不備',
    english: 'Improper Verification of Cryptographic Signature',
    aliases: ['JWT 署名未検証', 'alg none 許容', 'JWT 改ざん可能', 'verify しない JWT'],
    cwes: [
      { id: 'CWE-347', name: 'Improper Verification of Cryptographic Signature' },
      { id: 'CWE-345', name: 'Insufficient Verification of Data Authenticity' },
    ],
    lessonSlug: 'jwt',
    summary:
      '署名を検証しない、または alg: none を受け入れる実装では、本文の role などを書き換えたトークンが通ります。',
    keywords: ['JWT', '署名', 'alg none', 'HS256', 'トークン改ざん', 'claims'],
    references: [
      {
        title: 'RFC 8725: JSON Web Token Best Current Practices',
        url: 'https://datatracker.ietf.org/doc/html/rfc8725',
        source: 'RFC',
      },
      {
        title: 'CWE-347: Improper Verification of Cryptographic Signature',
        url: 'https://cwe.mitre.org/data/definitions/347.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'oauth-redirect-uri',
    title: 'OAuth の redirect_uri 検証不備',
    english: 'URL Redirection to Untrusted Site',
    aliases: ['redirect_uri 未検証', 'オープンリダイレクト', 'OAuth リダイレクト先の検証なし'],
    cwes: [{ id: 'CWE-601', name: 'URL Redirection to Untrusted Site' }],
    lessonSlug: 'oauth-pkce',
    summary:
      'redirect_uri を完全一致で検証しないと、認可コードが攻撃者のサイトへ渡り、トークン交換に使われます。PKCE はこの横取りを無効化します。',
    keywords: ['OAuth', 'redirect_uri', 'PKCE', '認可コード', 'オープンリダイレクト', 'state'],
    references: [
      {
        title: 'RFC 9700: Best Current Practice for OAuth 2.0 Security',
        url: 'https://datatracker.ietf.org/doc/html/rfc9700',
        source: 'RFC',
      },
      {
        title: 'RFC 7636: Proof Key for Code Exchange (PKCE)',
        url: 'https://datatracker.ietf.org/doc/html/rfc7636',
        source: 'RFC',
      },
      {
        title: 'CWE-601: URL Redirection to Untrusted Site',
        url: 'https://cwe.mitre.org/data/definitions/601.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'error-information-leak',
    title: 'エラーメッセージによる情報漏洩',
    english: 'Generation of Error Message Containing Sensitive Information',
    aliases: ['エラー詳細の露出', 'スタックトレース表示', 'SQL エラーの表示', 'Verbose error'],
    cwes: [{ id: 'CWE-209', name: 'Generation of Error Message Containing Sensitive Information' }],
    lessonSlug: 'sql-injection',
    riskTopic: 'error-leak',
    summary:
      'DB エラーやスタックトレースをそのまま返すと、テーブル名・SQL 構文・内部パスが攻撃者の手がかりになります。',
    keywords: ['エラー', 'スタックトレース', '情報漏洩', 'SQL エラー', 'ログ'],
    references: [
      {
        title: 'OWASP Error Handling Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: "CWE-209: Generation of Error Message Containing Sensitive Information",
        url: 'https://cwe.mitre.org/data/definitions/209.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'password-hashing',
    title: 'パスワードの保存方式が弱い',
    english: 'Use of Password Hash With Insufficient Computational Effort',
    aliases: ['平文パスワード保存', 'MD5/SHA-1 で保存', 'ソルトなしハッシュ', 'Weak password hashing'],
    cwes: [
      { id: 'CWE-916', name: 'Use of Password Hash With Insufficient Computational Effort' },
      { id: 'CWE-328', name: 'Use of Weak Hash' },
    ],
    lessonSlug: 'crypto-signature-hash',
    summary:
      '高速なハッシュやソルト無しの保存は、漏洩時に総当たり・レインボーテーブルで破られやすくなります。Argon2 等の低速な方式を使います。',
    keywords: ['パスワード', 'ハッシュ', 'ソルト', 'PBKDF2', 'Argon2', 'bcrypt'],
    references: [
      {
        title: 'OWASP Password Storage Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-916: Use of Password Hash With Insufficient Computational Effort',
        url: 'https://cwe.mitre.org/data/definitions/916.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'directory-traversal',
    title: '入力したパスが基準ディレクトリの外に出る',
    english: 'Improper Limitation of a Pathname to a Restricted Directory',
    aliases: ['パストラバーサル', 'ディレクトリトラバーサル', 'Path traversal', 'Directory traversal'],
    cwes: [{ id: 'CWE-22', name: 'Improper Limitation of a Pathname to a Restricted Directory' }],
    lessonSlug: 'directory-traversal',
    riskTopic: 'traversal',
    summary:
      'ファイル名に `../` を連結すると、公開ディレクトリの外にある設定ファイルや顧客データを読めます。解決後のパスが許可範囲の内側かを確認します。',
    keywords: ['パス', 'ファイル読み込み', 'ダウンロード', '../', 'realpath'],
    references: [
      {
        title: 'Path Traversal',
        url: 'https://owasp.org/www-community/attacks/Path_Traversal',
        source: 'OWASP',
      },
      {
        title: 'CWE-22: Improper Limitation of a Pathname to a Restricted Directory',
        url: 'https://cwe.mitre.org/data/definitions/22.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'command-injection',
    title: '入力がシェルのコマンドとして実行される',
    english: 'Improper Neutralization of Special Elements used in an OS Command',
    aliases: ['OS コマンドインジェクション', 'シェルインジェクション', 'Command injection', 'Shell injection'],
    cwes: [{ id: 'CWE-78', name: 'Improper Neutralization of Special Elements used in an OS Command' }],
    lessonSlug: 'command-injection',
    riskTopic: 'command',
    summary:
      'ファイル名などをシェルコマンドに連結すると、`;` や `$()` で追加のコマンドを実行されます。引数配列で渡し、入力を許可リストで確認します。',
    keywords: ['コマンド', 'シェル', 'exec', 'execFile', '引数配列', ';', '$()'],
    references: [
      {
        title: 'OS Command Injection',
        url: 'https://owasp.org/www-community/attacks/Command_Injection',
        source: 'OWASP',
      },
      {
        title: 'CWE-78: Improper Neutralization of Special Elements used in an OS Command',
        url: 'https://cwe.mitre.org/data/definitions/78.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'session-fixation',
    title: 'ログインしてもセッション ID が変わらない',
    english: 'Session Fixation',
    aliases: ['セッション固定', 'セッション固定攻撃', 'Session fixation', 'Session ID 再生成なし'],
    cwes: [{ id: 'CWE-384', name: 'Session Fixation' }],
    lessonSlug: 'session-fixation',
    riskTopic: 'session-fixation',
    summary:
      'ログイン前後でセッション ID を変えないと、攻撃者が配布した ID のまま認証されます。認証成功時に再生成し、旧 ID を失効させます。',
    keywords: ['セッション', 'ログイン', '再生成', 'regenerate', 'Cookie', 'なりすまし'],
    references: [
      {
        title: 'Session Fixation',
        url: 'https://owasp.org/www-community/attacks/Session_fixation',
        source: 'OWASP',
      },
      {
        title: 'CWE-384: Session Fixation',
        url: 'https://cwe.mitre.org/data/definitions/384.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'open-redirect',
    title: '遷移先の指定で外部サイトへ飛ばされる',
    english: 'URL Redirection to Untrusted Site',
    aliases: ['オープンリダイレクト', 'Open redirect', 'Unvalidated redirect', 'リダイレクト先の検証なし'],
    cwes: [{ id: 'CWE-601', name: 'URL Redirection to Untrusted Site' }],
    lessonSlug: 'open-redirect',
    riskTopic: 'open-redirect',
    summary:
      '戻り先をリクエストから受け取ると、`//evil.example` などで外部サイトへ遷移します。固定の許可リストか、URL 解析 + 同一オリジン確認を使います。',
    keywords: ['リダイレクト', 'next', 'returnUrl', 'Location', '//', 'フィッシング'],
    references: [
      {
        title: 'Unvalidated Redirects and Forwards',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html',
        source: 'OWASP',
      },
      {
        title: 'CWE-601: URL Redirection to Untrusted Site',
        url: 'https://cwe.mitre.org/data/definitions/601.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'vulnerable-dependency',
    title: '依存ライブラリの脆弱性が到達可能',
    english: 'Use of Unmaintained Third Party Components',
    aliases: ['脆弱な依存', 'CVE 未対応', 'サプライチェーン', 'Vulnerable dependency', 'Outdated component'],
    cwes: [
      { id: 'CWE-1104', name: 'Use of Unmaintained Third Party Components' },
      { id: 'CWE-1395', name: 'Dependency on Vulnerable Third-Party Component' },
    ],
    lessonSlug: 'dependency-risk',
    summary:
      'CVE があるだけで影響を受けるとは限りません。該当機能の利用と外部入力の到達を確認し、到達する場合は修正版へ更新します。',
    keywords: ['依存', 'CVE', 'CVSS', 'ライブラリ', 'npm', 'サプライチェーン', '到達可能性'],
    references: [
      {
        title: 'A06:2021 – Vulnerable and Outdated Components',
        url: 'https://owasp.org/Top10/A06_2021-Vulnerable_and_Outdated_Components/',
        source: 'OWASP',
      },
      {
        title: 'CWE-1104: Use of Unmaintained Third Party Components',
        url: 'https://cwe.mitre.org/data/definitions/1104.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'weak-encryption',
    title: '暗号化の方式・モード・乱数が不適切',
    english: 'Use of a Broken or Risky Cryptographic Algorithm',
    aliases: ['危険な暗号方式', 'ECB モード', '独自暗号', '弱い乱数', 'Weak cipher', 'Insecure mode'],
    cwes: [
      { id: 'CWE-327', name: 'Use of a Broken or Risky Cryptographic Algorithm' },
      { id: 'CWE-330', name: 'Use of Insufficiently Random Values' },
    ],
    lessonSlug: 'crypto-encryption',
    riskTopic: 'cookie-flags',
    summary:
      '方式・モード・乱数の選択が目的に合っていないと、暗号化しても守れません。用途ごとに要件を決め、標準的な構成から外れていないかを確認します。',
    keywords: ['暗号', 'ECB', 'AES-GCM', 'nonce', '乱数', '暗号モード', '鍵', '方式選定'],
    references: [
      {
        title: 'CWE-327: Use of a Broken or Risky Cryptographic Algorithm',
        url: 'https://cwe.mitre.org/data/definitions/327.html',
        source: 'その他',
      },
      {
        title: 'CWE-330: Use of Insufficiently Random Values',
        url: 'https://cwe.mitre.org/data/definitions/330.html',
        source: 'その他',
      },
    ],
  },
  {
    id: 'oauth-pkce-missing',
    title: 'OAuth の認可コード横取りへの対策不足（PKCE 未使用）',
    english: 'Missing PKCE in Authorization Code Flow',
    aliases: ['PKCE 未実装', '認可コード横取り', 'code interception', 'OAuth code flow'],
    cwes: [{ id: 'CWE-287', name: 'Improper Authentication' }],
    lessonSlug: 'oauth-pkce',
    summary:
      '認可コードを横取りされても交換できないよう、PKCE の検証子とチャレンジを一致させます。公開クライアントでは必須として扱います。',
    keywords: ['OAuth', 'PKCE', '認可コード', 'code_verifier', 'public client', '認証'],
    references: [
      {
        title: 'RFC 7636: Proof Key for Code Exchange',
        url: 'https://datatracker.ietf.org/doc/html/rfc7636',
        source: 'RFC',
      },
      {
        title: 'CWE-287: Improper Authentication',
        url: 'https://cwe.mitre.org/data/definitions/287.html',
        source: 'その他',
      },
    ],
  },
];