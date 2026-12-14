# 教材の技術・翻訳レビュー（2026-12-14）

対象: `src/lessons/*` の全 21 教材（日本語版と英語版）。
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