# 教材とリスク判定の技術レビュー（2026-12-05）

Issue #24「実務利用を想定した教材・リスク判定の技術レビュー」の記録です。対象は 21 教材と 12 のリスク判定テーマ、および対応する `src/lib/` の判定ロジックです。

## 方法

- MDN・OWASP Cheat Sheet・RFC を一次資料として、教材の断定（「必ず」「防げる」「既定」）と判定ロジックの分岐を照合しました。
- 読み取り専用のサブエージェント 3 体（暗号・通信 / ブラウザ・Cookie・WAF / Web 脆弱性・認証）に分割してレビューさせ、指摘は本文と一次資料で裏取りしてから修正しました。1 体は応答を返さず終了したため、同じ範囲を別のサブエージェントで再実行し、残りは本文を直接確認しました。
- サブエージェントの出力は鵜呑みにせず、指摘ごとに対象ファイルを読み、必要なら実装（デモの計算）も動かして確認しています。
- 表中の行番号はレビュー日（2026-12-05）時点の目安です。編集で前後することがあります。

## 前提（教材全体に共通）

- ブラウザの挙動はバージョンで変わります。SameSite の既定、Secure の localhost 例外、第三者 Cookie の制限などは「主要ブラウザの現行挙動」として書き、古いクライアントで保証されないことを限界に記しています。
- 判定は簡易評価です。OWASP Risk Rating と CVSS v4.0 の考え方を参考にしていますが、正式なスコアではなく、対応免除を自動決定するものでもありません。
- 教材のデモは固定データとブラウザ内の計算だけで動きます。外部への攻撃・診断・スキャンは行いません。

## 修正した事項

| 対象 | 修正内容 | 根拠 |
| --- | --- | --- |
| `src/lib/tls.ts:73` | 「TLS 1.3 では SNI も秘匿できる」を削除。SNI は平文で、秘匿は ECH など未普及の拡張に限る | RFC 8446 §4.2.11、draft-ietf-tls-esni |
| `src/lessons/http-tls/index.tsx:127` | ClientHello で SNI が平文で送られることを明記 | RFC 8446 §4.2.11 |
| `src/lessons/http-tls/index.tsx:133` | 「ServerHello + 証明書」を TLS 1.3 の実際の順序（EncryptedExtensions / Certificate は暗号化）に合わせて説明 | RFC 8446 §4.3.2, §5 |
| `src/lessons/http-tls/index.tsx:222` | HSTS は初回接続を守らないこと、preload が必要なことを限界に追加 | MDN Strict-Transport-Security |
| `src/lessons/crypto-encryption/index.tsx:210` | 「鍵長も足りない」を「エントロピー不足・ソルト無し」に修正（AES-128 は有効な鍵長） | FIPS 197 |
| `src/lessons/crypto-encryption/index.tsx:231` | scrypt のパラメータを OWASP 推奨（N=2^15, r=8, p=3）に変更 | OWASP Password Storage Cheat Sheet |
| `src/lessons/crypto-signature-hash/index.tsx:68` | PBKDF2 を 120,000 回から 600,000 回へ（OWASP 現行推奨） | OWASP Password Storage Cheat Sheet |
| `src/lessons/crypto-signature-hash/index.tsx:279` | scrypt の p を 1 から 3 へ | 同上 |
| `src/lessons/crypto-encryption/index.tsx:189` | GCM の nonce 再利用の影響を「同一性が分かる」から「鍵ストリーム再利用と認証鍵の回復」に修正 | NIST SP 800-38D |
| `src/lessons/crypto-encryption/index.tsx:115` | RSA-OAEP の平文上限（2048 ビットで約 190 バイト）に合わせ、入力を 60 文字に制限 | RFC 8017 §7.1.1 |
| `src/lessons/reverse-proxy-tls/index.tsx:176` | `X-Forwarded-Proto` に加えて RFC 7239 の `Forwarded` を明記 | RFC 7239 |
| `src/lessons/crypto-signature-hash/index.tsx:304` | ECDSA の参考資料を RFC 8017（RSA）から RFC 5480（ECC 公開鍵）へ | RFC 5480 |
| `src/lessons/cookie-attributes/index.tsx:134` | 「ブラウザ既定（Lax）」を「主要ブラウザでは Lax」に修正し、未設定時の既定は古いクライアントで保証されないと限界に追加 | MDN SameSite cookies |
| `src/data/risk/hsts.ts:87` | HSTS 設定済みでも HTTP 到達可なら初回が平文になる旨を理由に追加 | MDN Strict-Transport-Security |
| `src/lessons/jwt/index.tsx` | 改ざん時に再署名してしまうデモのバグを修正（元の署名を残したまま本文だけ差し替える） | RFC 7519 |
| `src/lib/csrf.ts` | トークン照合の意味を「攻撃者はトークンを読めない」に合わせて修正 | OWASP CSRF Prevention Cheat Sheet |
| `src/lib/xss.ts` | JS 文字列・URL コンテキストからの脱出も危険として検出 | OWASP XSS Prevention Cheat Sheet |

## 教材ごとの確認結果

| 教材 | 結果 |
| --- | --- |
| `http-tls` | 修正済み（SNI・TLS 1.3 の順序・HSTS の初回） |
| `reverse-proxy-tls` | 修正済み（Forwarded の追記）。TLS 終端 3 構成の説明は妥当 |
| `crypto-encryption` | 修正済み（鍵長・scrypt・RSA 上限・GCM nonce） |
| `crypto-signature-hash` | 修正済み（PBKDF2・scrypt・参考資料） |
| `dependency-risk` | 架空 CVE と明記されており妥当。CVSS と到達可能性の整理も妥当 |
| `cookie-attributes` | 修正済み（Lax 既定の表現） |
| `same-origin-cors` | 送信と読み取りの区別、`*` と credentials、Vary: Origin の説明は妥当 |
| `csp-clickjacking` | nonce・unsafe-inline・frame-ancestors の説明は妥当 |
| `defense-in-depth` | WAF をシグネチャ一致の模擬と明記。限界も妥当 |
| `xss` | コンテキスト別エスケープ、dangerouslySetInnerHTML を使わない方針は妥当 |
| `csrf` | SameSite だけに頼らない説明、XSS 前提の注意は妥当 |
| `sql-injection` | プレースホルダは値の位置のみ、識別子は許可リスト、の説明は妥当 |
| `ssrf` | メタデータ・内部レンジ・許可リストの説明は妥当。DNS リバインディングは限界に記載 |
| `session-idor` | 404 による存在秘匿、オブジェクト単位認可の説明は妥当 |
| `jwt` | デモの改ざん処理を修正。alg none の拒否も妥当 |
| `oauth-pkce` | S256・state・redirect_uri 完全一致の説明は妥当 |
| `directory-traversal` | 正規化と基準ディレクトリ、allowlist の説明は妥当 |
| `command-injection` | argv とシェル文字列の区別は妥当 |
| `error-information-leak` | 利用者向けと内部ログの分離、相関 ID の説明は妥当 |
| `session-fixation` | ログイン時の ID 再生成と旧 ID 失効の説明は妥当 |
| `open-redirect` | プレフィックス一致の穴（`//evil.example`）とパース検証の説明は妥当 |

## リスク判定（12 テーマ）

- 未知の回答があるときに `investigate` へ倒すこと、確定した危険条件を未知で隠さないことを回帰テスト（`src/data/riskRegression.test.ts`）で確認しています。
- Cookie は Secure の有無と平文経路、CORS は「任意オリジン」と「Origin の反射」を分け、ワイルドカード + credentials はブラウザが遮断するため `recommended` に留めています。
- WAF・監視は「原因を断つ対策」として扱わず、レベルを下げません（`MITIGATION_PRINCIPLE`）。
- HSTS は HTTP 到達可否を先に確認し、到達できる場合は設定済みでも初回の平文余地を残存リスクに記載します。

## 未確認・今後の確認

- 参考 URL の個別生存確認（OWASP Top 10 のリダイレクトなど）は未実施です。リンク切れがあれば別途更新します。
- ECH の標準化状況は 2026-12 時点のドラフトを前提にしています。標準化されたら記述を見直します。
- 実ブラウザでの RUM 送信（Cloudflare）はヘッドレス環境で `ERR_FAILED` になるため、実データの反映は別途確認が必要です。

## 事故ケースの扱い（2026-12-11 確認）

`/#/cases` に載せる事例は、OWASP など公開資料で一般に説明されている「型」を要約したものです。次の方針で記載しています。

- 出典: OWASP の公開ページ（SQL Injection / Top 10 / SSRF / Unvalidated Redirects / Session Fixation / CORS）。各カードに URL を併記。
- 確認日: 2026-12-11。リンク先の内容は将来変わり得るため、引用時は一次資料を再確認すること。
- 判断範囲: 「確認できたこと」には公開資料で説明されている一般論だけを書き、個別組織の被害数・原因コード・社内事情は「不明」として分離した。
- 特定の組織・個人・時期は断定しない。攻撃の再現手順・ペイロードは扱わない。
- 正式な診断・対応免除ではない。実際の対応では、対象システムの設定・コード・通信ログを確認する。

同じ方針を `docs/CASES.md` には置かず、事例データは `src/data/cases.ts` を正本とする（サイトとテストが同じデータを参照するため）。