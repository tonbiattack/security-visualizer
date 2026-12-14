import type { LessonTaxonomy } from '../../lib/practice';

/**
 * 教材の横断検索・担当表示・OWASP 対応表で共有するメタ情報。
 * CWE は確証のあるものだけを載せ、推測で追加しない。
 * OWASP の分類は Top 10:2025（https://top10.owasp.org/2025/）に合わせている。
 */
export const TAXONOMY: LessonTaxonomy[] = [
  {
    slug: 'http-tls',
    aliases: ['HTTPS', 'TLS', '証明書', '中間者攻撃', 'HSTS', '常時SSL'],
    cwes: ['CWE-319'],
    techniques: ['TLS 1.3', '証明書検証', 'HSTS', 'リダイレクト'],
    verify: 'HTTP の待受が閉じているか、証明書の検証を無効化していないかを確認する。',
    owasp: [{ category: 'A04', level: 'direct' }],
  },
  {
    slug: 'crypto-encryption',
    aliases: ['暗号化', 'AES', 'RSA', '共通鍵', '公開鍵', 'ハイブリッド暗号'],
    cwes: ['CWE-327', 'CWE-330'],
    techniques: ['AES-GCM', 'RSA-OAEP', '鍵導出', 'IV', '暗号モード'],
    verify: '鍵導出と IV の生成方法、暗号モードの選択、鍵の保管場所を確認する。',
    owasp: [{ category: 'A04', level: 'direct' }],
  },
  {
    slug: 'crypto-signature-hash',
    aliases: ['ハッシュ', '電子署名', 'SHA-256', 'ECDSA', 'ソルト', 'PBKDF2', 'scrypt'],
    cwes: ['CWE-328', 'CWE-916'],
    techniques: ['SHA-256', 'HMAC', 'ECDSA', '定数時間比較', 'パスワードハッシュ'],
    verify: 'パスワードに salt と低速ハッシュを使っているか、比較が定数時間か確認する。',
    owasp: [
      { category: 'A04', level: 'partial', note: 'ハッシュ・署名の基礎。鍵管理全体は扱わない。' },
      { category: 'A08', level: 'partial', note: '署名検証は整合性の一部。' },
    ],
  },
  {
    slug: 'cookie-attributes',
    aliases: ['Cookie', 'Secure', 'HttpOnly', 'SameSite', '__Host-', 'セッションCookie'],
    cwes: ['CWE-614', 'CWE-1004', 'CWE-1275'],
    techniques: ['Set-Cookie', 'SameSite=Lax', '__Host- 接頭辞', 'セッション管理'],
    verify: '認証 Cookie に Secure / HttpOnly / SameSite が付き、HTTP で送られないことを確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: '属性の設定不備として扱う。' },
      { category: 'A07', level: 'partial', note: 'セッション保護の一部。' },
    ],
  },
  {
    slug: 'same-origin-cors',
    aliases: ['CORS', '同一オリジンポリシー', 'SOP', 'プリフライト', 'Access-Control-Allow-Origin'],
    cwes: ['CWE-942'],
    techniques: ['Origin ヘッダ', 'プリフライト', 'credentials', 'オリジン照合'],
    verify: '許可リストが完全一致か、ワイルドカードと credentials を併用していないかを確認する。',
    owasp: [{ category: 'A02', level: 'partial', note: 'CORS の設定不備に限定した扱い。' }],
  },
  {
    slug: 'csp-clickjacking',
    aliases: ['CSP', 'Content-Security-Policy', 'クリックジャッキング', 'frame-ancestors', 'X-Frame-Options'],
    cwes: ['CWE-1021', 'CWE-693'],
    techniques: ['nonce', 'strict-dynamic', 'frame-ancestors', 'iframe sandbox'],
    verify: 'CSP が実際の応答ヘッダに付いているか、frame-ancestors が効いているかを確認する。',
    owasp: [{ category: 'A02', level: 'partial', note: 'ブラウザ側の防御設定に限定した扱い。' }],
  },
  {
    slug: 'xss',
    aliases: ['XSS', 'クロスサイトスクリプティング', 'エスケープ', 'innerHTML', '出力エンコード'],
    cwes: ['CWE-79'],
    techniques: ['文脈別エスケープ', 'textContent', 'CSP', 'サニタイズ'],
    verify: '入力ではなく出力の文脈でエスケープしているか、危険な挿入 API が残っていないか確認する。',
    owasp: [{ category: 'A05', level: 'direct' }],
  },
  {
    slug: 'csrf',
    aliases: ['CSRF', 'クロスサイトリクエストフォージェリ', 'CSRFトークン', 'Origin検証'],
    cwes: ['CWE-352'],
    techniques: ['同期トークン', 'SameSite', 'Origin / Sec-Fetch-Site', '状態変更の POST 化'],
    verify: '状態変更のエンドポイントでトークンと Origin を検証しているかを確認する。',
    owasp: [
      {
        category: 'A06',
        level: 'partial',
        note: 'Top 10:2025 に独立したカテゴリはない。設計と実装の両面で扱う。',
      },
    ],
  },
  {
    slug: 'sql-injection',
    aliases: ['SQLインジェクション', 'SQLi', 'プレースホルダ', 'プリペアドステートメント', 'UNION'],
    cwes: ['CWE-89'],
    techniques: ['プレースホルダ', 'ORM', '最小権限', 'エラー非表示'],
    verify: 'クエリの組み立てに文字列連結が残っていないか、DB ユーザーの権限を確認する。',
    owasp: [{ category: 'A05', level: 'direct' }],
  },
  {
    slug: 'ssrf',
    aliases: ['SSRF', 'サーバーサイドリクエストフォージェリ', 'メタデータ', '内部ネットワーク'],
    cwes: ['CWE-918'],
    techniques: ['許可リスト', 'URL 検証', 'IMDS', 'ネットワーク分離', 'egress'],
    verify: '接続先の許可リストと、内部アドレスへの到達可否（egress）を確認する。',
    owasp: [
      {
        category: 'A01',
        level: 'partial',
        note: 'Top 10:2025 に独立カテゴリはない。到達先の制御として A01 に関連付ける。',
      },
    ],
  },
  {
    slug: 'session-idor',
    aliases: ['IDOR', 'BOLA', 'オブジェクト参照', '認可', 'アクセス制御', '所有権確認'],
    cwes: ['CWE-639'],
    techniques: ['オブジェクト単位の認可', '所有者確認', 'テナント分離'],
    verify: '資源ごとに「誰が読めるか」をサーバー側で判定しているか確認する。',
    owasp: [{ category: 'A01', level: 'direct' }],
  },
  {
    slug: 'jwt',
    aliases: ['JWT', 'JSON Web Token', 'HS256', 'alg none', 'クレーム検証'],
    cwes: ['CWE-347', 'CWE-345'],
    techniques: ['署名検証', 'alg 固定', 'aud / iss 検証', '有効期限'],
    verify: 'アルゴリズムを固定し、署名とクレームを検証しているか確認する。',
    owasp: [
      { category: 'A07', level: 'partial', note: 'トークン検証の一部。' },
      { category: 'A04', level: 'partial', note: '署名の扱いを含む。' },
    ],
  },
  {
    slug: 'oauth-pkce',
    aliases: ['OAuth', 'PKCE', '認可コード', 'state', 'redirect_uri', 'OIDC'],
    cwes: ['CWE-601', 'CWE-287'],
    techniques: ['PKCE', 'state', 'redirect_uri 完全一致', '認可コードの一回使用'],
    verify: 'redirect_uri の完全一致、state と PKCE の検証、コードの再利用防止を確認する。',
    owasp: [{ category: 'A07', level: 'direct' }],
  },
  {
    slug: 'defense-in-depth',
    aliases: ['多層防御', 'WAF', 'API Gateway', '設計', '防御層'],
    cwes: ['CWE-693'],
    techniques: ['WAF', 'レート制限', '認証', '監視', '設計レビュー'],
    verify: 'アプリ側の根本対策があるか、WAF を原因除去と誤認していないか確認する。',
    owasp: [
      { category: 'A06', level: 'partial', note: '設計の考え方として扱う。' },
      { category: 'A02', level: 'partial', note: '防御層の配置として扱う。' },
    ],
  },
  {
    slug: 'reverse-proxy-tls',
    aliases: ['リバースプロキシ', 'TLS終端', 'X-Forwarded-Proto', 'ロードバランサ'],
    cwes: ['CWE-319'],
    techniques: ['TLS 終端', 'Forwarded ヘッダ', '信頼するプロキシ', 'HTTP → HTTPS'],
    verify: '信頼するプロキシを限定しているか、X-Forwarded-Proto を無条件に信じていないか確認する。',
    owasp: [
      { category: 'A04', level: 'partial', note: '終端位置と暗号化範囲に限定した扱い。' },
      { category: 'A02', level: 'partial', note: 'プロキシ設定の不備として扱う。' },
    ],
  },
  {
    slug: 'dependency-risk',
    aliases: ['依存関係', 'サプライチェーン', 'CVE', 'CVSS', 'SBOM', 'ライブラリ更新'],
    cwes: ['CWE-1104', 'CWE-1395'],
    techniques: ['SCA', 'SBOM', '到達可能性', 'バージョン固定', 'ロックファイル'],
    verify: '脆弱な版の利用箇所と到達経路を確認し、更新後に再現手順で再確認する。',
    owasp: [
      { category: 'A03', level: 'direct' },
      { category: 'A08', level: 'partial', note: '供給元の整合性は一部のみ。' },
    ],
  },
  {
    slug: 'directory-traversal',
    aliases: ['ディレクトリトラバーサル', 'パストラバーサル', '../', 'path traversal', 'CWE-22'],
    cwes: ['CWE-22'],
    techniques: ['パス正規化', 'realpath', '許可ディレクトリ', 'ファイル名の許可リスト'],
    verify: '解決後のパスが許可ディレクトリ内かを確認し、エンコード変形も試す。',
    owasp: [
      { category: 'A01', level: 'partial', note: 'パス操作によるアクセス制御の回避として扱う。' },
    ],
  },
  {
    slug: 'command-injection',
    aliases: ['コマンドインジェクション', 'シェル', 'OSコマンド', 'CWE-78'],
    cwes: ['CWE-78'],
    techniques: ['引数配列', 'execFile', 'シェル無効化', '許可リスト'],
    verify: 'シェルを介さず引数配列で渡しているか、許可リストで引数を検証しているか確認する。',
    owasp: [{ category: 'A05', level: 'direct' }],
  },
  {
    slug: 'error-information-leak',
    aliases: ['エラー情報', 'スタックトレース', '情報漏洩', 'CWE-209', '詳細エラー'],
    cwes: ['CWE-209'],
    techniques: ['例外ハンドリング', '相関 ID', '内部ログ', 'エラーコード'],
    verify: '利用者向け応答に内部情報が含まれないか、ログに相関 ID で追えるか確認する。',
    owasp: [
      { category: 'A10', level: 'partial', note: '例外条件の扱いの一部。ログ基盤全体は扱わない。' },
      { category: 'A02', level: 'partial', note: 'エラー応答の設定不備として扱う。' },
    ],
  },
  {
    slug: 'session-fixation',
    aliases: ['セッション固定', 'セッションID', 'ログイン後のID再生成', 'CWE-384'],
    cwes: ['CWE-384'],
    techniques: ['セッション ID 再生成', '旧 ID の失効', 'Cookie 属性'],
    verify: 'ログイン成功時に ID を再生成し、旧 ID が使えないことを確認する。',
    owasp: [{ category: 'A07', level: 'direct' }],
  },
  {
    slug: 'open-redirect',
    aliases: ['オープンリダイレクト', 'リダイレクト', 'returnUrl', 'CWE-601', 'フィッシング'],
    cwes: ['CWE-601'],
    techniques: ['許可リスト', '相対パス限定', 'URL パース'],
    verify: '遷移先が固定パスか許可リストに一致するかを確認し、外部 URL を拒否する。',
    owasp: [
      { category: 'A01', level: 'partial', note: '誘導による認可回避として扱う。' },
    ],
  },
  {
    slug: 'secrets-management',
    aliases: ['秘密情報', 'シークレット', 'API キー', 'ハードコード', 'CWE-798'],
    cwes: [],
    techniques: ['シークレットストア', '実行時注入', 'ローテーション', '公開ビルドの確認'],
    verify: 'コード・設定・ビルド成果物に秘密が含まれないこと、公開接頭辞の変数にサーバー秘密がないことを確認する。',
    owasp: [
      { category: 'A02', level: 'direct', note: '直書きの認証情報は設定不備として扱う。' },
      { category: 'A07', level: 'partial', note: '認証情報の保護の一部。認証方式そのものは扱わない。' },
    ],
  },
  {
    slug: 'api-rate-limiting',
    aliases: ['レート制限', 'スロットリング', '総当たり', 'ブルートフォース', 'CWE-307'],
    cwes: [],
    techniques: ['スライディング窓', 'キー設計', '429 と Retry-After', '共有ストア'],
    verify: 'ログイン・検索・再発行に上限があり、単位（IP・アカウント・トークン）と窓が決まっていることを確認する。',
    owasp: [
      { category: 'A07', level: 'partial', note: 'ログイン試行の制限として扱う。認証全体は扱わない。' },
    ],
  },
  {
    slug: 'prompt-injection',
    aliases: ['プロンプトインジェクション', '間接注入', 'LLM01', 'AI エージェント', '指示の混入'],
    cwes: [],
    techniques: ['システム指示とデータの区切り', '出力の確認', 'ツール権限の分離'],
    verify: '参照した文書の文字列を命令として扱っていないか、出力を確認なしで外部操作に使っていないかを確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: 'AI への入力・権限の設計不備として現れる。OWASP LLM01（プロンプトインジェクション）が直接の分類。' },
    ],
  },
  {
    slug: 'ai-data-handling',
    aliases: ['AI 機密情報', '個人情報', 'LLM02', '学習利用', '入力の最小化'],
    cwes: [],
    techniques: ['入力の最小化', 'ダミー化', '保存・学習の設定確認'],
    verify: '外部 AI に渡す前に個人情報・秘密を除いているか、契約と保存設定を確認しているかを確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: 'データの取り扱いの不備として A02 にも通じる。OWASP LLM02（機密情報の開示）が直接の分類。' },
    ],
  },
  {
    slug: 'ai-agency',
    aliases: ['AI 権限', '過剰な自律性', 'LLM06', '最小権限', 'ツール実行'],
    cwes: [],
    techniques: ['操作ごとの権限', '人の確認', '監査ログ', '取り消し手段'],
    verify: '取り消せない操作（送信・削除・権限変更）に確認が入っているか、権限が操作単位に絞られているかを確認する。',
    owasp: [
      { category: 'A01', level: 'partial', note: '権限の設計として A01 にも通じる。OWASP LLM06（過剰な自律性）が直接の分類。' },
    ],
  },
  {
    slug: 'mcp-tool-security',
    aliases: ['MCP', '外部ツール', 'ツールポイズニング', 'LLM01', 'token passthrough', '過剰な権限'],
    cwes: [],
    techniques: ['サーバーの許可リスト', 'スコープ分離', 'トークン転送の禁止', '説明文の検証', '監査ログ'],
    verify: 'MCP サーバーごとに権限が分かれているか、クライアントのトークンを転送していないか、ツール呼び出しが記録されるかを確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: '外部ツールの許可と権限の設計不備として A02 にも通じる。OWASP LLM01（プロンプトインジェクション）と LLM03（サプライチェーン）が直接の分類。' },
    ],
  },
  {
    slug: 'agent-sandbox',
    aliases: ['サンドボックス', '隔離', 'コンテナ', 'VM', 'エージェント実行', '過剰な権限'],
    cwes: [],
    techniques: ['読み取り専用から開始', '許可パスの限定', '通信先の許可リスト', '人の承認', '短命トークン', 'コンテナとVMの使い分け'],
    verify: 'エージェントの書き込み範囲・通信先・実行ユーザー・秘密の渡し方が、要求された操作に必要な分だけかを確認する。',
    owasp: [
      { category: 'A01', level: 'partial', note: '権限の設計として A01 にも通じる。OWASP LLM06（過剰な自律性）と LLM08（過剰な権限）が直接の分類。' },
    ],
  },
  {
    slug: 'rag-security',
    aliases: ['RAG', 'ベクトルDB', '検索拡張生成', '文書ACL', 'テナント分離', 'LLM08'],
    cwes: [],
    techniques: ['検索前の認可', '文書ACL', 'テナント分離', '出典表示', '再索引'],
    verify: '検索クエリにテナントと ACL の条件が入っているか、取り込んだ文書の指示を命令として扱っていないかを確認する。',
    owasp: [
      { category: 'A01', level: 'partial', note: 'テナント・文書の認可として A01 にも通じる。OWASP LLM08（ベクトルと埋め込みの弱点）が直接の分類。' },
      { category: 'A02', level: 'partial', note: '索引と ACL の設定不備として扱う。' },
    ],
  },
  {
    slug: 'cloud-iam',
    aliases: ['IAM', '最小権限', 'ロール', 'ポリシー', '条件', 'サービスアカウント', '過大な権限'],
    cwes: [],
    techniques: ['ワイルドカードの排除', '明示的な拒否', '条件（MFA）', '短期資格情報', 'ロール分離'],
    verify: '許可が操作とリソースに限定されているか、明示的な拒否があるか、長期キーを使っていないかを確認する。',
    owasp: [
      { category: 'A01', level: 'direct' },
      { category: 'A02', level: 'partial', note: 'クラウド設定の不備として扱う。' },
    ],
  },
  {
    slug: 'container-kubernetes-security',
    aliases: ['Docker', 'Kubernetes', 'コンテナ', 'Pod Security', 'RBAC', 'NetworkPolicy', '特権コンテナ'],
    cwes: [],
    techniques: ['非root', 'capabilities の削除', '読み取り専用FS', 'Pod Security Standards', 'NetworkPolicy', 'Secret のマウント'],
    verify: '特権・hostPath・cluster-admin が無く、non-root・読み取り専用・通信制限・Secret の扱いが設定されているかを確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: 'コンテナとクラスタの設定不備として扱う。' },
      { category: 'A01', level: 'partial', note: 'RBAC の過大な権限として A01 にも通じる。' },
    ],
  },
  {
    slug: 'software-supply-chain',
    aliases: ['サプライチェーン', 'SBOM', 'SLSA', 'CycloneDX', 'SPDX', '依存', '来歴'],
    cwes: [],
    techniques: ['ロックファイル', '来歴の検証', 'SBOM の生成', '署名の検証', 'ビルドの隔離'],
    verify: '依存の版が固定され、署名・来歴・SBOM が CI で確認され、ビルドが隔離されているかを確認する。',
    owasp: [
      { category: 'A06', level: 'partial', note: '古い・未検証の部品として扱う。' },
      { category: 'A02', level: 'partial', note: 'レジストリと公開設定の不備として扱う。' },
    ],
  },
  {
    slug: 'zero-trust',
    aliases: ['ゼロトラスト', 'Zero Trust', 'VPN', '境界', 'NIST SP 800-207'],
    cwes: [],
    techniques: ['端末の検証', '多要素認証', 'リソース単位の認可', '継続的評価', '分離'],
    verify: 'ネットワーク位置ではなく、主体・端末・リソースごとに検証と認可が行われているかを確認する。',
    owasp: [
      { category: 'A01', level: 'direct', note: '資源へのアクセス制御そのもの。' },
      { category: 'A07', level: 'partial', note: '認証と継続的な検証として扱う。' },
    ],
  },
  {
    slug: 'mfa-passkeys',
    aliases: ['MFA', 'パスキー', 'WebAuthn', 'FIDO2', 'TOTP', '二要素認証'],
    cwes: [],
    techniques: ['フィッシング耐性', 'RP ID とオリジン', 'チャレンジ', '公開鍵認証', '回復手続き'],
    verify: 'フィッシング耐性のある方式か、オリジンとチャレンジが正しく検証され、回復手続きも同じ強さかを確認する。',
    owasp: [
      { category: 'A07', level: 'direct', note: '認証の強さと回復手続き。' },
      { category: 'A04', level: 'partial', note: '回復フローの設計不備として扱う。' },
    ],
  },
  {
    slug: 'dns-security',
    aliases: ['DNS', 'DNSSEC', 'DoH', 'DoT', 'キャッシュポイズニング', 'ドメイン乗っ取り'],
    cwes: ['CWE-345', 'CWE-319'],
    techniques: ['DNSSEC', 'DoH', 'DoT', 'キャッシュの TTL', 'ドメイン管理の MFA'],
    verify: '再帰リゾルバの DNSSEC 検証、端末の暗号化転送、レジストラの MFA と委任設定を確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: '名前解決の設定不備として扱う。' },
      { category: 'A07', level: 'partial', note: 'ドメイン管理アカウントの認証。' },
    ],
  },
  {
    slug: 'email-security',
    aliases: ['メール', 'SPF', 'DKIM', 'DMARC', 'なりすまし', 'フィッシングメール'],
    cwes: [],
    techniques: ['SPF', 'DKIM', 'DMARC', '表示名の偽装', '転送'],
    verify: 'SPF・DKIM・DMARC の設定と、似たドメイン・表示名・転送への運用を確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: 'メール認証の設定不備として扱う。' },
      { category: 'A07', level: 'partial', note: 'なりすましと認証の失敗に関係する。' },
    ],
  },
  {
    slug: 'phishing-human',
    aliases: ['フィッシング', 'ソーシャルエンジニアリング', 'SMS', '電話', 'QR'],
    cwes: [],
    techniques: ['緊急性', '権威', '似たドメイン', '別経路での確認', '報告'],
    verify: '報告経路・別経路での確認・パスキーの有無を確認する。',
    owasp: [
      { category: 'A07', level: 'partial', note: '認証情報の窃取となりすましに関係する。' },
    ],
  },
  {
    slug: 'devsecops-ci',
    aliases: ['devsecops-ci'],
    cwes: ['CWE-1104'],
    techniques: ['秘密情報スキャン', 'SBOM', '成果物の署名', '最小権限のデプロイ', '実行時の検知'],
    verify: '運用と設定の実態を確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: 'パイプラインの設定不備として扱う。' },
      { category: 'A08', level: 'partial', note: '成果物の完全性と検証。' },
    ],
  },
  {
    slug: 'logging-monitoring',
    aliases: ['logging-monitoring'],
    cwes: [],
    techniques: ['構造化ログ', 'リクエスト ID', '保持期間', '改ざん防止', '通知'],
    verify: '運用と設定の実態を確認する。',
    owasp: [
      { category: 'A09', level: 'direct', note: '記録と監視の不足。' },
      { category: 'A02', level: 'partial', note: '保存と保持の設定不備。' },
    ],
  },
  {
    slug: 'physical-security',
    aliases: ['physical-security'],
    cwes: [],
    techniques: ['入退室', '共連れ', '来訪者', 'カード失効', '廃棄'],
    verify: '運用と設定の実態を確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: '拠点と運用の設定不備として扱う。' },
    ],
  },
  {
    slug: 'ransomware-backup',
    aliases: ['ransomware-backup'],
    cwes: [],
    techniques: ['不変バックアップ', 'オフラインコピー', '復旧演習', '分離', '検知'],
    verify: '設定と実装の実態を確認する。',
    owasp: [
      { category: 'A02', level: 'partial', note: 'バックアップ設定の不備として扱う。' },
    ],
  },
  {
    slug: 'toctou-race',
    aliases: ['toctou-race'],
    cwes: [],
    techniques: ['TOCTOU', '排他的作成', '原子的 rename', '再検証', 'ロック'],
    verify: '設定と実装の実態を確認する。',
    owasp: [
      { category: 'A01', level: 'partial', note: 'アクセス制御の競合として扱う。' },
    ],
  },
  {
    slug: 'unsafe-deserialization',
    aliases: ['unsafe-deserialization'],
    cwes: [],
    techniques: ['許可リスト', '署名検証', 'JSON 固定', 'サイズ上限', '依存更新'],
    verify: '設定と実装の実態を確認する。',
    owasp: [
      { category: 'A08', level: 'direct', note: 'データ完全性の失敗。' },
      { category: 'A03', level: 'partial', note: '任意コード実行につながる。' },
    ],
  },
];

export const TAXONOMY_MAP = new Map(TAXONOMY.map((item) => [item.slug, item]));
