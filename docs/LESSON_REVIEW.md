# 教材の技術・翻訳レビュー（2026-12-14）

対象: `src/lessons/*` の全 39 教材（日本語版と英語版）。
目的: 内容の正確性、日英の意味の一致、用語の揺れ、図解ラベルとコード注記の整合を確認し、確認した範囲と未確認の範囲を残すこと。

## 方法

1. **構造の自動確認**: `src/lessons/consistency.test.ts` で、全教材に英語版があり、slug・カテゴリ・読了目安・概要/条件/被害/限界/図解ステップ/参考資料の件数が日英で一致すること、英語の各テキストが空でないことを検証する。
2. **表記の統一**: 英語本文の英綴り（organisation / behaviour / defence / sanitise / authorisation / labelled / cancelled など）を米国表記に統一し、混在をテストで禁止した。日本語は「クロスサイトスクリプティング」「SQL インジェクション」など既存の表記に合わせた。
3. **規範的な記述の照合**: 数値・標準の挙動・推奨値について、一次資料（RFC・OWASP Cheat Sheet・MDN）と照合した。照合した主張は下の表に残す。
4. **日英の意味の一致**: 各教材の概要・発生条件・被害・限界・図解ステップを日英で読み比べ、英語側に説明の欠落や意味のずれがないかを確認した。
5. **図解・コード注記**: 図解のラベルと `badCode` / `goodCode` の注記が、本文の説明と矛盾しないかを確認した。

「自動テストが通ること」は技術的な正確性の証明ではない。以下の表は、確認した主張と、確認できなかった範囲を分けて記録する。

## 確認した主張と出典

| 教材 | 確認した主張 | 出典 |
| --- | --- | --- |
| http-tls | TLS 1.3 の鍵交換後に EncryptedExtensions / Certificate がハンドシェイク鍵で暗号化される。HSTS は最初の HTTPS 応答後にのみ効き、初回接続の保護には preload が要る。SNI は平文で、秘匿には ECH などが必要 | RFC 8446, RFC 6797, MDN |
| crypto-encryption | RSA-OAEP（2048 ビット、SHA-256）で暗号化できる平文は約 190 バイト。UTF-8 の日本語は 1 文字 3 バイト | RFC 8017 §7.1.2 |
| crypto-signature-hash | パスワード保存の PBKDF2-HMAC-SHA256 は 600,000 回が現行推奨。SHA-256 の単純ハッシュは総当たりに弱い | OWASP Password Storage Cheat Sheet（2026-12-14 確認） |
| cookie-attributes | SameSite=Lax はトップレベル GET のリンク遷移で送信される。未設定時の Lax 扱いは主要ブラウザの既定で、古いクライアントでは保証されない | RFC 6265bis, MDN |
| same-origin-cors | 単純リクエスト以外は preflight が走る。`Access-Control-Allow-Credentials: true` とワイルドカードの Origin は併用できない | Fetch Standard, MDN |
| csp-clickjacking | `frame-ancestors` はクリックジャッキング対策になる。nonce はリクエストごとに作り、使い回さない | CSP Level 3, OWASP Clickjacking Defense |
| xss | 出力文脈（HTML / 属性 / JavaScript / URL）ごとにエンコードが異なる。リッチテキストは許可リスト方式のサニタイズが必要 | OWASP XSS Prevention, OWASP XSS Filter Evasion |
| csrf | SameSite だけに依存せず、トークンと Origin 検証を組み合わせる。GET で状態を変更しない | OWASP CSRF Prevention |
| sql-injection | 値の埋め込みではなくプレースホルダ（パラメータ化）を使う。識別子は許可リストで固定する | OWASP SQL Injection Prevention, OWASP Query Parameterization |
| ssrf | 文字列検査は 10 進表記・IPv6・リダイレクト・DNS リバインディングで回避される。クラウドのメタデータ（169.254.169.254）は代表的な標的 | OWASP SSRF Prevention |
| session-idor | ログイン済みでも認可は別。オブジェクト参照は所有者・権限を毎回確認する | OWASP Access Control, OWASP IDOR Prevention |
| jwt | `alg: none` を拒否し、アルゴリズムを固定する。HS256 と RS256 の取り違え（鍵混同）に注意 | RFC 7519, RFC 8725 |
| oauth-pkce | 公開クライアントは PKCE を使い、リダイレクト URI を完全一致で検証する。`state` で CSRF を防ぐ | RFC 7636, RFC 9700, RFC 8252 |
| open-redirect | リダイレクト先は許可リストか内部パスのみに限定する。ユーザー入力の URL をそのまま返さない | OWASP Unvalidated Redirects and Forwards |
| directory-traversal | 入力の正規化と、許可したディレクトリ配下かの確認を組み合わせる。`..` の文字列除去だけでは不十分 | OWASP Path Traversal |
| command-injection | シェルを介さず引数配列で実行する。入力の許可リスト検証と最小権限を併用する | OWASP OS Command Injection Defense |
| error-information-leak | 利用者には汎用メッセージ、詳細はサーバーログへ。スタックトレースや内部パスを返さない | OWASP Error Handling |
| defense-in-depth | WAF や監視は「原因を断つ対策」ではなく、多層防御の一部。単独でリスクを消さない | OWASP WAF / 本サイトのリスク判定と同じ整理 |
| reverse-proxy-tls | TLS 終端は LB でも、バックエンドまで平文なら内部区間は保護されない。転送ヘッダーは信頼境界で検証する | RFC 8446, OWASP Transport Layer Security |
| dependency-risk | 依存はバージョン固定・ロックファイル・SBOM・更新監視で管理する。脆弱性情報だけで悪用可能性は決まらない | OWASP Vulnerable Dependency Management, SLSA |
| session-fixation | ログイン成功時にセッション ID を再生成する。Cookie の属性（Secure / HttpOnly / SameSite）を合わせて設定する | OWASP Session Management, OWASP Session Fixation |

## 確認して直したこと

- 英語本文の綴りを米国表記に統一した（organisation → organization、behaviour → behavior、defence → defense、sanitising → sanitizing、authorisation → authorization、labelled → labeled、cancelled → canceled）。再発防止として `src/lessons/consistency.test.ts` で検査する。
- 日英で件数がずれている構造（概要・条件・被害・限界・図解ステップ・参考資料）がないことをテストで固定した。
- 英語の図解ラベル・デモ見出し・コード注記が空になっていないことをテストで固定した。
- 事故ケースの「組織を特定しない」という古い説明を、一次資料に基づき組織名と役割を記す現在の実装に合わせて README で修正した（#54）。

## 未確認・限界

- 各教材の参考資料すべてを逐条的に照合したわけではない。上の表は、本文の中心的な主張のうち規範的なものを抜き出して確認したもの。
- 参考文献のリンク切れは、ビルド時の静的な検査では検出していない。URL の到達性は別途の確認が必要。
- 教材の図解・シミュレーションは学習用の簡略化であり、実際の製品・実装の挙動を完全に再現するものではない。この点は各教材の「この教材で説明しきれないこと」に記載している。
- 本レビューは技術的な説明の整理であり、正式な診断・監査・対応免除ではない。

## 2026-12-14 に追加した 2 テーマ（#59）

既存 21 教材（ネットワーク・ブラウザ・暗号・認証・アプリケーションの古典的な攻撃）に対して、実務で繰り返し問い合わせの多い次の 2 テーマを追加した。

| テーマ | 選定理由 | 既存教材との差分 |
| --- | --- | --- |
| 秘密情報の管理（secrets-management） | キーの直書き・公開ビルドへの混入は、どの層の事故でも原因になる。既存教材は「漏れた後の攻撃」が中心で、漏らさない管理を扱っていなかった。 | コード・設定・ビルド成果物のどこから漏れるかを扱う。検査はブラウザ内のパターン検出で、外部送信はしない。 |
| API レート制限（api-rate-limiting） | 総当たり・スクレイピング・枯渇は、認証や WAF の設定だけでは防げない。既存の認証教材は方式の弱点が中心で、試行回数の設計を扱っていなかった。 | 数える単位（IP・アカウント・トークン）と窓（スライディング）を切り替えて 429 までを再現する。 |

いずれも日英の本文・図解・模擬操作・対策前後・限界・一次資料を持ち、`src/lessons/consistency.test.ts` の対象に含まれる。OWASP 対応表では、秘密情報は A02（設定不備）に、レート制限は A07（認証の失敗）に部分対応として紐づけた。
## 2026-12-14 に追加した 3 テーマ（#78-#80）

ネットワーク・Web の外側にある「作る・運用する・設置する」の層を補った。

| テーマ | 選定理由 | 判定の要点 |
| --- | --- | --- |
| DevSecOps・CI/CD（devsecops-ci） | パイプライン自体が攻撃面になり、秘密情報・依存・成果物のどこで事故るかを体系的に扱う教材が無かった。 | Code / Build / Artifact / Deploy / Runtime / Monitor の 6 段階で、どの統制が欠けるとどこで見逃すかを返す。 |
| ログ・監視（logging-monitoring） | 「記録している」と「調査できる」は違う。保持・改ざん防止・通知までを扱う教材が無かった。 | 7 つの前提の欠如を列挙し、調査不能・改ざん・通知漏れを残存リスクとして返す。 |
| 物理セキュリティ（physical-security） | クラウド中心でも端末・バックアップ・回線は物理に存在する。入退室と内部不正を扱う教材が無かった。 | 入退室・共連れ・来訪者・共有コード・失効・保持の欠如を列挙する。 |

いずれも日英の本文・図解・模擬操作・対策前後・限界・一次資料を持ち、`src/lessons/consistency.test.ts` の対象。難易度は DevSecOps とログが standard、物理は intro。
## 2026-12-14 に追加した 3 テーマ（#76/#79/#80）

| テーマ | 選定理由 | 判定の要点 |
| --- | --- | --- |
| ランサムウェアと復旧（ransomware-backup） | 侵入後の被害の大きさは「戻せるか」で決まる。バックアップと復旧演習を扱う教材が無かった。 | 不変・オフラインのコピー、管理画面の保護、分離、失効、検知、演習の欠如を列挙し、復旧時間の見通しを返す。 |
| TOCTOU・競合（toctou-race） | 確認と使用のすき間は、コマンド実行やファイル操作の教材では扱いきれない。 | exists→open の窓、排他的作成、fd 再検証、ロック、同一 FS の一時ファイルを判定する。 |
| 安全でないデシリアライゼーション（unsafe-deserialization） | 任意クラス復元によるガジェット連鎖は、XSS・SSRF とは別の実行経路。 | 信頼できない入力・許可リスト・署名・JSON 固定・サイズ上限・バージョン固定を判定する。 |

いずれも日英の本文・図解・模擬操作・対策前後・限界・一次資料を持ち、`src/lessons/consistency.test.ts` の対象。難易度はすべて standard。

## 2026-12-15 の再検証（#83）

全 43 教材（日英）を対象に、追加した 18 教材を中心に本文・判定ロジック・参考資料を確認した。

### 確認した主張と出典（追加分）

| 教材 | 確認した主張 | 出典 |
| --- | --- | --- |
| email-security | DMARC は SPF または DKIM のどちらかがドメインに整合すれば通る。似たドメイン・表示名・正規アカウント乗っ取りは送信ドメイン認証では防げない | RFC 7208, RFC 6376, RFC 7489 |
| mfa-passkeys | TOTP はフィッシング耐性を持たない。パスキーは RP ID とオリジンに結合され、回復手続きが弱点になる | W3C WebAuthn L2, FIDO Passkeys, NIST SP 800-63B |
| dns-security | DNSSEC は完全性のみを保証し秘匿性はない。DoH/DoT は秘匿性を提供する。ドメイン乗っ取りは DNS の外の話 | RFC 4033, RFC 8484, RFC 7858 |
| zero-trust | ネットワーク位置ではなく主体・端末・リクエストごとに検証し、リソース単位で認可する。継続的評価が必要 | NIST SP 800-207, CISA Zero Trust Maturity Model |
| cloud-iam | 明示的拒否が優先され、暗黙の拒否が既定。条件は許可を保留するだけで拒否にはならない | AWS IAM 評価ロジック, NIST SP 800-207 |
| container-kubernetes-security | non-root と rootless は別。Pod Security Admission・RBAC・NetworkPolicy・Secret を組み合わせる | Kubernetes Pod Security Standards, NIST SP 800-190 |
| agent-sandbox | 隔離は権限設計の代替にならない。コンテナはカーネルを共有し VM より弱い | NIST SP 800-190, OWASP LLM06, Docker Security |
| mcp-tool-security | ツール説明文は入力であり tool poisoning の経路になる。token passthrough と引数経由の外部送信に注意 | MCP Security Best Practices, OWASP LLM01 |
| rag-security | 認可は検索の前に置く。検索後のフィルターは取得自体が起きるため漏えい経路が残る | OWASP LLM01, OWASP LLM08, NIST AI 600-1 |
| ai-data-handling | 生成 AI への入力は送信であり、保存・学習・履歴の対象になり得る。最小化・送り先確認・事後管理の3つ | OWASP LLM02, 個人情報保護委員会, NIST AI RMF |
| devsecops-ci | パイプラインの各段階で検査・署名・最小権限を組み合わせる | NIST SP 800-218, SLSA, OWASP CI/CD Cheat Sheet |
| logging-monitoring | 構造化・主体・結果・保持・不変保存・通知の6点を確認する | NIST SP 800-92, OWASP Logging Cheat Sheet |
| physical-security | 物理アクセスは論理認証を迂回する。入退室・共連れ・来訪者・失効・廃棄を組み合わせる | NIST SP 800-53 PE, IPA |
| ransomware-backup | 接続されたバックアップは先に消される。不変・オフラインのコピーと復旧演習が必要 | CISA #StopRansomware, NIST SP 800-209 |
| software-supply-chain | lockfile・署名・来歴・SBOM・ビルド隔離を組み合わせる。SBOM は安全の証明ではない | SLSA, SPDX, CycloneDX, OWASP SCVS |
| toctou-race | 確認と使用を1つの原子的操作にするか、使用時に再検証する。排他的作成と fd 検証 | CWE-367, open(2) |
| unsafe-deserialization | 任意クラス復元はガジェット連鎖で任意コード実行につながる。許可リスト・署名・固定型で閉じる | CWE-502, OWASP Deserialization Cheat Sheet |
| phishing-human | 緊急性・資格情報要求・似たドメイン・支払い変更を手がかりに、別経路で確認する | IPA 10大脅威2025, NIST SP 800-63B, CISA |

### 修正したこと

- `src/lib/emailAuth.ts`: DMARC の認証判定を `spf && dkim` から `spf || dkim` に修正（DMARC は SPF または DKIM のどちらかがドメインに整合すれば通る）。`src/lib/emailAuth.test.ts` に SPF のみ・DKIM のみの回帰テストを追加。教材本文の「両者の整合」を「SPF または DKIM の整合」に修正。
- `src/lessons/email-security/index.tsx`: デモのチェックボックス・DMARC 選択肢の日本語固定を英語切替に修正。
- `src/lessons/ai-data-handling/index.tsx`: 検出結果の「行目」固定を英語切替に修正し、`scanPersonal` のラベルを英語化。
- `src/lessons/zero-trust/index.tsx`: 英語分岐が日本語のままだった箇所を修正。
- `src/lessons/toctou-race/index.tsx`: 参考資料「OpenSSL — O_EXCL and race conditions」が CWE-367 を指していたため、`open(2)` の man ページに修正。
- 参考資料のリンク切れを修正: mcp-tool-security / rag-security の OWASP LLM01 URL、phishing-human の CISA URL、ssrf の MDN URL、open-redirect の OWASP URL、ai-data-handling の PPC URL、dns-security の ICANN URL。

### 未確認・限界

- 参考資料の URL は 2026-12-15 時点で HTTP 到達性を確認したが、内容の逐条照合は中心的な主張に限る。
- デモの判定は学習用の簡略化であり、実際の製品・実装の挙動を完全に再現しない。