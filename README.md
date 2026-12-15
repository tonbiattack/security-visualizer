# Security Visualizer

[日本語](README.md) · [English](README.en.md)

Web セキュリティの仕組みを、図解とブラウザ内の模擬操作で確かめる教材サイトです。
「対策前」と「対策後」を同じ条件で切り替え、何が変わるのかを目で追えることを重視しています。

![教材一覧](docs/home.png)

- 公開サイト: <https://tonbiattack.github.io/security-visualizer/>
- 教材数: 43 本 / 6 カテゴリ
- 診断の指摘から引ける逆引き: 25 件（CWE 付き）
- 構成から優先度を整理するリスク判定: 12 テーマ
- 公開情報に基づく実在事故のケース: 6 件（一次資料・確認日つき）
- 教材の操作で外部へ送信するデータはありません（固定データとブラウザ内の計算）。閲覧数の把握にのみ Cloudflare Web Analytics を使用します（[安全上の方針](#安全上の方針)）

## 特徴

- **図解で流れを追う**: 誰が・どこを通って・何が起きるかをステップ実行できます。再生・停止・手動送りに対応。
- **対策前後を比較する**: スイッチやセグメントを切り替えると、判定・HTTP 応答・攻撃の成否がその場で変わります。
- **コードで確認する**: 脆弱な例と修正例を並べ、どこが効いているのかを本文で説明します。
- **診断結果から探せる**: 指摘名・別名・CWE 番号で検索し、対応する教材へ移動できます（[逆引き検索](https://tonbiattack.github.io/security-visualizer/#/findings)）。
- **優先度を整理できる**: 公開範囲・認証方式・既存の対策を答えると、成立条件と残存リスクを示します（[リスク判定](https://tonbiattack.github.io/security-visualizer/#/risk)）。
- **安全に学べる**: XSS のペイロードも実行せず、文字列としてどう解釈されるかだけを表示します。攻撃・診断機能はありません。
- **読みやすさを優先**: 紙の図解マニュアルを意識した配色と組版。ライト／ダーク、モバイル、キーボード操作に対応。

## 教材一覧

| # | 教材 | カテゴリ | 内容 |
| --- | --- | --- | --- |
| 1 | HTTP と HTTPS / TLS | 通信の保護 | 平文通信、証明書検証、TLS 1.3 の鍵交換 |
| 2 | 共通鍵暗号と公開鍵暗号 | 暗号技術 | AES-GCM / RSA-OAEP の鍵の使い分け、鍵配送問題 |
| 3 | 電子署名とハッシュ | 暗号技術 | ECDSA の署名検証、SHA-256、ソルトと PBKDF2 |
| 4 | Cookie の属性 | Cookie と状態 | Secure / HttpOnly / SameSite の効き方 |
| 5 | 同一オリジンポリシーと CORS | ブラウザの防御 | プリフライト、読み取り制限、Credential |
| 6 | CSP とクリックジャッキング | ブラウザの防御 | ヘッダー設計、frame-ancestors、透明オーバーレイ |
| 7 | クロスサイトスクリプティング（XSS） | Web アプリの脆弱性 | 出力文脈ごとのエスケープ |
| 8 | クロスサイトリクエストフォージェリ（CSRF） | Web アプリの脆弱性 | トークン照合と SameSite の違い |
| 9 | SQL インジェクション | Web アプリの脆弱性 | 文字列連結とプレースホルダ |
| 10 | SSRF | Web アプリの脆弱性 | 内部ネットワークへの到達、許可リストと分離 |
| 11 | セッション認証と IDOR | 認証と認可 | オブジェクト単位の認可、404 による秘匿 |
| 12 | JWT の検証 | 認証と認可 | 署名・alg の制限・有効期限 |
| 13 | OAuth 2.0 と PKCE | 認証と認可 | 認可コード横取り、state、コード検証器 |
| 14 | WAF と多層防御 | 通信の保護 | 防御の層、根本対策と緩和策の違い、監視の役割 |
| 15 | リバースプロキシと TLS 終端 | 通信の保護 | LB / API Gateway / BFF の区間ごとの暗号化 |
| 16 | 依存ライブラリの脆弱性 | Web アプリの脆弱性 | CVE / CVSS、到達可能性、修正版の確認 |
| 17 | ディレクトリトラバーサル | Web アプリの脆弱性 | パス正規化、基準ディレクトリ、許可リスト |
| 18 | コマンドインジェクション | Web アプリの脆弱性 | シェル文字列と引数配列、許可リスト |
| 19 | エラーメッセージによる情報漏洩 | Web アプリの脆弱性 | 内部情報の露出、マスキング、相関 ID |
| 20 | セッション固定 | 認証と認可 | ログイン時の ID 再生成と旧 ID の失効 |
| 21 | オープンリダイレクト | 認証と認可 | 遷移先の検証、プレフィックス一致の穴 |
| 22 | 秘密情報の管理 | アプリケーション | API キーの直書き、公開ビルド、ローテーション |
| 23 | API レート制限 | アプリケーション | 総当たり、試行回数、429 と Retry-After |
| 24 | プロンプトインジェクション | アプリケーション（AI） | 直接・間接注入、データと命令の分離、出力の確認 |
| 25 | AI への入力とデータの扱い | アプリケーション（AI） | 入力の最小化、ダミー化、保存・学習利用の設定 |
| 26 | AI エージェントの権限 | アプリケーション（AI） | 過剰な自律性、操作ごとの権限、人の確認 |
| 27 | MCP・外部ツール連携 | アプリケーション（AI） | ツールの説明文、トークン転送、サーバーごとの権限 |
| 28 | AI エージェントのサンドボックス | アプリケーション（AI） | 隔離の境界、読み取り専用、通信制限、承認 |
| 29 | RAG とベクトル DB | アプリケーション（AI） | 検索前の認可、文書 ACL、テナント分離、取り込み文書の指示 |
| 30 | クラウド IAM と最小権限 | アプリケーション | ワイルドカード、明示的拒否、条件、短期資格情報 |
| 31 | Docker・Kubernetes のセキュリティ | アプリケーション | 特権、non-root、capabilities、RBAC、NetworkPolicy、Secret |
| 32 | サプライチェーン攻撃・SBOM・来歴検証 | アプリケーション | ロックファイル、署名、SLSA 来歴、SBOM、ビルド隔離 |
| 33 | ゼロトラストとネットワーク境界 | ネットワーク | 端末検証、MFA、リソース単位の認可、継続評価 |
| 34 | MFA・パスキー・WebAuthn | 認証 | 要素、TOTP、フィッシング耐性、RP ID、回復手続き |

## 教材以外の入口

- **事故から学ぶ** (`/#/cases`): 直近の実在事故 6 件を、一次資料・公表日・確認日・未確認点つきで整理。ケーススタディクイズ (`/#/cases/quiz`) で理解を確認できます。
- **CVE 参照** (`/#/cves`): 教材に関係する CVE 6 件の CVSS・KEV・悪用の状況・修正版を表示。KEV は悪用の確認であり、事故との因果は断定しません。
- **逆引き検索** (`/#/findings`): 診断レポートの指摘名・英語名・別名・CWE 番号から教材を探せます。25 件の指摘を収録し、CWE は脆弱性の分類としてのみ扱います（CVE 番号とは区別）。
- **リスク判定** (`/#/risk`): Cookie / CSRF / CORS / HSTS / CSP / IDOR / SQLi / パス・トラバーサル / コマンド注入 / エラー情報 / セッション固定 / オープンリダイレクトの 12 テーマについて、公開範囲・認証方式・機密性・既存の対策を答えると、成立条件・前提・次に確認すること・推奨対策・残存リスクを返します。WAF や監視は「原因を断つ対策」として扱わず、未知の回答は「要追加調査」として安全側に倒します。

どちらも固定データとブラウザ内の計算だけで動き、回答や検索語は保存・送信しません。

逆引きの各項目からは対応する教材とリスク判定へ、リスク判定のテーマは `/#/risk?topic=cookie-flags` のように直リンクで共有できます。実在事故のケースは `/#/cases` で、一次資料へのリンクと最終確認日を添えています。

| 逆引き検索 | リスク判定 |
| --- | --- |
| ![診断の指摘から教材を探す画面](docs/findings.png) | ![構成から優先度を整理する画面](docs/risk.png) |

多層防御の教材では、WAF とアプリ側の修正を別々に切り替え、どこまで防げるかを比較できます。

![WAF と多層防御のデモ](docs/defense.png)

## 実務で使う

教材の内容を、設計の確認や診断結果の整理に使うための入口です（`/#/practice`）。扱う条件は架空のもので、入力はブラウザ内だけで計算し、保存・送信しません。いずれも正式な診断や対応免除の代わりではありません。

| 入口 | 内容 |
| --- | --- |
| 構成シミュレーター (`/#/practice/architecture`) | 公開範囲・認証・入口の防御・配置・外部通信の分離・外部 URL 取得の有無から、12 テーマ + SSRF の到達しやすさを整理。内部網でも到達する前提を残す。 |
| 防御策の組合せ (`/#/practice/defenses`) | 選んだ対策が「原因を断つ」のか「検知・低減」なのかをテーマごとに評価。原因を断つ対策が無い場合に警告する。 |
| 指摘の整理 (`/#/practice/triage`) | 診断の指摘を影響・原因・対策・残存リスクの順に整理し、Markdown としてコピーまたはダウンロード。 |
| 影響の連鎖 (`/#/practice/chains`) | 弱点が進む条件と、どの防御が遮断・低減するかを並べる。実行手順は扱わない。 |
| 対策の持ち主 (`/#/practice/owners`) | 教材ごとの対策を、役割ベースの主担当・共同・確認先・実施後の確認に分ける。組織名や個人名は扱わない。 |
| OWASP 対応表 (`/#/practice/owasp`) | OWASP Top 10:2025（確認日 2026-12-10）への対応を「直接 / 一部」で示し、扱っていない範囲も明記する。AI 教材は Top 10:2025 に分類が無いため、近い項目への部分対応と OWASP LLM01/02/06 の参照を併記する。 |
| 横断検索 (`/#/practice/search`) | 教材・用語・逆引き・CWE・OWASP 分類をまとめて検索。 |
| 設計レビュー (`/#/review`) | 構成の条件から、確認項目・理由・確認方法・担当候補・教材・出典をまとめる。不明は安全の根拠にせず、件数を表示。 |
| Before / After 比較 (`/#/compare`) | 変更前後の構成と対策を比べ、根本解消・到達低減・被害範囲・検知のみ・悪化を分ける。対策を外した悪化も確認できる。 |
| 構成図ビルダー (`/#/build`) | 要素を並べてリクエストの流れを整理し、確認点と教材リンクを表示。共有 URL と Markdown を持ち出せる。 |
| 事故ケース (`/#/cases`) | 企業・当局の一次資料に基づく実在事例 6 件を、確認できたこと・不明なこと・役割・時系列・出典に分けて整理。一般化シナリオは別枠。 |
| 実務クイズ (`/#/quiz`) | 固定 12 問に加え、条件とシステム構成を seed から自動生成するランダム出題。採点・履歴はブラウザ内のみ。 |
| 学習ロードマップ (`/#/roadmap`) | 5 つのルート（基礎から / 攻撃の流れ / 守る側 / 暗号と認証 / AI）と、教材ごとの未着手・学習中・完了を整理。教材を開くと自動で「学習中」になり、完了は手動で付ける。順番は強制せず、進捗はブラウザ内に保存。 |
| 用語集 (`/#/glossary`) | 教材本文で説明している用語を、1 文の定義と該当教材へのリンクで引ける。検索は用語・読み・別名に対応。 |

### ランダム生成クイズ

`/#/quiz` の「ランダム生成」タブは、条件とシステム構成を seed から組み立てて 10 問を出題します。判定はサイト内の教材と同じロジック（XSS の出力文脈、SQL の組み立て、認可、TLS、構成シミュレーター、防御策の効果）を使うため、教材とクイズで判断基準が食い違いません。

- **再現と共有**: `seed` と生成器のバージョンから問題列が決まります。共有 URL（`/#/quiz?seed=...`）を開くと、同じ問題と回答済みの状態が復元されます。
- **絞り込み**: 6 分類（XSS / SQL インジェクション / 認証・認可 / HTTPS・TLS / 設計レビュー / 脆弱性の識別・対策選択）と難易度で出題範囲を変えられます。
- **回答後**: 正解に加えて、理由・根本的な対策・残るリスク・関連教材・参考資料を表示します。
- **履歴**: 直近 20 セッションを `localStorage`（`sv-quiz-history`）に保存し、未完了セッションの再開・同じ seed のやり直し・削除ができます。
- **苦手分野の復習**: 履歴からカテゴリ別の正答率を集計し、3 問以上答えて正答率 70% 未満の分野を「苦手」として表示します。「苦手分野を復習する」では、その分野を 3/4 程度優先したセッションを始められます。結果画面では、間違えた問題の教材一覧と「間違えた分野を復習する」、前回までの平均との差を表示します（履歴を消すと記録も消えます）。
- **言語**: 日本語と英語で同じ問題・同じ正解 ID を使います。

生成器は `src/lib/quizGen.ts`、履歴は `src/lib/quizHistory.ts`、苦手分析は `src/lib/quizStats.ts`、画面は `src/pages/QuizPage.tsx` です。乱数は seed から決まるため、サーバーや外部 API は使いません。

### 実在事故のケース

![実在事例と学習シナリオを分けた事故ケース画面](docs/cases.png)

`/#/cases` は、企業・ベンダー・当局の一次資料に基づく実在事例 6 件を扱います。組織名は被害・提供元・委託先の役割とともに記し、原因・侵入経路・悪用の有無が公表されていない場合は「不明」と明示します。発生・発覚・公表・最終確認日は区別し、各事例に一次資料の URL と最終確認日を添えています。同じ画面の下部には、特定の企業・時期に結びつかない一般化シナリオを別枠で置いています。

データは `src/data/cases.ts`、表示は `src/pages/CasesPage.tsx` です。実在事例と一般化シナリオは型から分けており、検索・種別・並び順はブラウザ内で処理します。事例は公開情報の要約であり、原因の断定や責任の判断ではありません。

リスク判定の回答は `/#/risk` から Markdown / JSON として持ち出せます（`schemaVersion` 付き、未回答テーマは出力しない）。設計レビューと比較も Markdown / JSON をコピーでき、ブラウザを開かずに同じ判定を再現したい場合は CLI を使えます。

### 機械可読な出力と CLI

入力スキーマは `scripts/design-profile.schema.json`（`DesignProfile`）、判定のルール版は `rulesVersion` に含まれます。サイトと同じ TypeScript のロジックを Vite の SSR ローダーで読み込むため、判定を二重実装しません。

```powershell
node scripts/design-cli.mjs review design.json
node scripts/design-cli.mjs compare before.json after.json --json
```

出力は学習用の整理であり、実際の設定・通信を確認した結果ではありません。

## 表示言語（日本語 / English）

![実務で使う入口](docs/practice.png)

URL は / が日本語、/en/ が英語です。URL の言語が最優先で、次に保存した選択、最後にブラウザの言語（`navigator.language`）に従います。`zh-*` など CJK 圏は日本語、それ以外は英語です。ヘッダーの `JP` / `EN` で手動切り替えができ、選択は `localStorage` に保存されます（`auto` に戻すとブラウザ設定に追随）。

英語表示の範囲:

- 教材本文（セクションの文章・図・シミュレーション・コード例）は全 43 本を英語化しています。英語ページでは本文・図のラベル・シミュレーション・コード例の注記まで英語で表示します（2026-12-13 完了）
- 例: [XSS](https://tonbiattack.github.io/security-visualizer/en/lessons/xss/)、[SQL インジェクション](https://tonbiattack.github.io/security-visualizer/en/lessons/sql-injection/)、[JWT](https://tonbiattack.github.io/security-visualizer/en/lessons/jwt/)。クイズと事故ケースも英語化済みです
- 横断検索の用語（日本語の解説）は英語表示の対象外で、英語モードでは結果から除外します。教材・逆引き・CWE・OWASP は英語の見出しと説明でも一致します

教材本文を翻訳する場合:

1. 教材ファイル内の文字列を `TEXT.ja` / `TEXT.en` に分け、`buildLesson(lang)` のような関数で組み立てる（既存の翻訳済み教材を参照）
2. 教材が `src/lib/*.ts` の判定ロジックを使う場合は、その関数に `lang` 引数を足し、既定を `ja` にして日本語の文言と判定結果を変えない
3. ファイル末尾で `export const lessonJa` と `export const lessonEn` を出し、`export default lessonJa` を維持する（登録は `src/data/lessons.ts` が自動で行う）
4. タイトル・要約の `LESSON_I18N` は不要になるため、該当する slug があれば削除する
5. `npx tsc -b`、`npx vitest run`、`npx playwright test` を通し、英語表示で本文が切り替わることを確認する


## フィードバックと訂正

教材の誤り・リンク切れ・判断への異議は、Issue テンプレートから受け付けます。

- [教材の訂正](https://github.com/tonbiattack/security-visualizer/issues/new?template=lesson_correction.yml): 教材 URL・該当箇所・現在の記述・訂正案・一次資料・確認日を添える
- [不具合](https://github.com/tonbiattack/security-visualizer/issues/new?template=bug_report.yml): 再現手順・期待と実際・ブラウザ/OS/言語
- [感想・題材の希望](https://github.com/tonbiattack/security-visualizer/issues/new?template=feedback.yml)

サイトの About にも同じ導線があります。第三者のサイトへのスキャン・攻撃・診断の依頼は対象外です。
英語圏への公開時の投稿文・確認手順は [docs/OUTREACH.md](docs/OUTREACH.md) にまとめています（投稿は人間が行います）。

## 開発

Node.js 22 以上を想定しています。

```powershell
npm ci
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm test           # Vitest（ユニットテスト）
npm run e2e        # Playwright（E2E・アクセシビリティ・モバイル）
npm run build      # 型チェック + 本番ビルド（教材ごとの静的ページも生成）
npm run preview    # ビルド結果を確認
npm run og         # 教材ごとの OGP 画像を再生成（public/og/）
```

E2E の初回はブラウザを取得してください。

```powershell
npx playwright install chromium
```

## 構成

```text
src/
  lessons/<slug>/index.tsx   教材本体（型 Lesson のデータ + デモ 1 つ）
  lib/                       判定ロジック（Cookie・CORS・CSP・CSRF・XSS・SQL・SSRF・認可・JWT・OAuth・暗号・指摘検索・リスク判定・トラバーサル・コマンド・エラー・セッション固定・リダイレクト）
  components/                図解・コード・デモ枠・入力コントロール
  data/lessons.ts            教材レジストリ（並び順・前後ナビ）
  data/findings.ts           診断の指摘データ（25 件・CWE）
  data/__fixtures__/         リスク判定の分割前ゴールデン（202 ケース）
  data/risk/                 リスク判定のテーマ別ルール（12 テーマ・1 テーマ 1 ファイル）
  data/riskTopics.ts         公開 API の再エクスポート（互換用）
  data/practice/             実務ツールのデータ（OWASP 対応・役割・防御策・連鎖・用語）
  lib/practice.ts            実務ツールの型
  lib/practiceSearch.ts      横断検索の索引と検索
  lib/review.ts              設計レビューの条件・正規化・チェックリスト生成
  lib/compare.ts             Before / After の比較（根本原因・到達・被害範囲・検知）
  lib/i18n.ts                UI シェルの日本語 / 英語テキスト
  data/cases.ts              公開情報の事故ケース（確認できたこと・不明を分離）
  data/quiz.ts               実務クイズ（判断の型）
  lib/riskExport.ts          リスク判定の Markdown / JSON 出力
  pages/                     一覧・教材・逆引き検索・リスク判定・実務ツール・設計レビュー・比較・構成図・事例・クイズ・このサイトについて
  styles/global.css          デザイントークンと全スタイル
e2e/                         Playwright のシナリオ
public/og/                   教材ごとの OGP 画像（npm run og で再生成）
scripts/                     静的ページ・サイトマップ・OGP 画像の生成、設計レビューの CLI と入力スキーマ
```

### 教材を追加する

1. `src/lessons/<slug>/index.tsx` を作り、`Lesson` を default export します。必須セクション（概要・発生条件・被害・図解・デモ・コード・限界・参考資料）が欠けると型エラーになります。
2. デモは固定データだけで組み、外部へ通信しないでください（アクセス解析のビーコンはレイアウト側で、教材デモからは呼びません）。
3. `src/data/lessons.ts` の `LESSONS` に追加します。`src/data/lessons.test.tsx` が必須項目と参考 URL を検査します。
4. 内容を確認した日を `src/data/review.ts` の `LAST_REVIEWED` に記録します。仕様変更で古くなりやすい教材は、同じファイルの `VOLATILE_LESSONS` に理由を添えて登録します。

### 教材を共有する

教材には静的な入口ページ（`/lessons/<slug>/`）があり、ビルド時に `scripts/build-static.mjs` が生成します。
ページは OGP・Twitter Card・`LearningResource` の構造化データを返し、ブラウザでは同じ教材へ転送します。

- 教材タイトル・概要は `src/lessons/<slug>/index.tsx` の `lesson` オブジェクトから読み取ります。
- OGP 画像は `public/og/<slug>.png`（`npm run og` で再生成）。表紙の文言を変えた場合は再生成してください。
- 教材内の「この教材の URL をコピー」は、この静的 URL をクリップボードへ入れます。
- サイトマップと `robots.txt` も同じビルドで出力します。

### リスク判定のテーマを追加する

1. `src/lib/risk.ts` の `RiskTopicId` に ID を追加します。
2. `src/data/risk/<id>.ts` を作り、`RiskTopic`（`id` / `title` / `subtitle` / `lessonSlug` / `lessonTitle` / `questions` / `decide`）を export します。共通の `EXPOSURE` / `yes` / `no` / `BASIS` は `src/data/risk/shared.ts` から読みます。
3. `src/data/risk/index.ts` の `RISK_TOPICS` に、教材の並び順を意識して追加します。
4. `src/data/riskTopics.test.ts` と `src/data/riskRegression.test.ts` に、境界条件（不明・矛盾・WAF のみの緩和策）のテストを足します。
5. `npx vitest run src/data/risk.golden.test.ts` はテーマ分割前の判定結果との一致を見ます。ルールを意図的に変えた場合は、変更理由をコミットメッセージに残したうえでフィクスチャを更新します。

## 安全上の方針

- 外部サイトへの攻撃、スキャン、診断、ペイロード送信は行いません。
- 実際の認証情報・Cookie・データベースには触れません。デモ内の値はすべて架空です。
- XSS の例は文字列として表示し、`innerHTML` 等で実行しません。
- 閲覧数の把握に Cloudflare Web Analytics を使っています（Cookie 不使用）。
  - 送信先: `https://cloudflareinsights.com/cdn-cgi/rum`
  - 目的: ページ閲覧数と表示性能の計測
  - 送信される内容: ページのパス（例 `/security-visualizer/`）、リファラー、ブラウザ種別・画面情報、表示タイミングなどの計測値
  - 送信されない内容: URL のハッシュ（`#/findings?q=...` の検索語、`#/risk` の回答を含む）、教材への入力、フォームの内容。Cookie は発行しません。
- 確認方法と結果（2026-12-05）: Playwright でブラウザの通信を記録し、`#/findings?q=...` と教材の入力操作をしたうえで、`/cdn-cgi/rum` の送信内容を確認しました。`location` はパスのみ（`http://127.0.0.1:4188/`）でハッシュ・クエリは含まれず、`document.cookie` は空でした。外部へのリクエストは `cloudflareinsights.com` の計測のみです。
- 教材は仕組みの理解を目的とし、個別製品の設定手順や完全な防御策を保証するものではありません。

## 公開

`main` への push で GitHub Actions が型チェック・ユニットテスト・E2E・ビルドを実行し、
成功したら GitHub Pages へデプロイします（`.github/workflows/ci.yml`）。
リポジトリ設定の Pages は「GitHub Actions」をソースにしてください。

## デモ動画（GIF）

図解の動きを短い GIF で確認できます。字幕は画面に焼き込み、日英それぞれの UI で録画しています。

![CSRF の図解デモ（日本語字幕: 罠ページから正規サイトへ、利用者の意図しないリクエストが送られる）](docs/media/csrf-flow-ja.gif)

![CSRF 図解デモ（英語字幕）](docs/media/csrf-flow-en.gif)

再生成する手順:

1. `npm run preview`（または `npm run dev`）でサイトを起動する
2. `node scripts/make-demo-gif.mjs http://127.0.0.1:4188 csrf` を実行する（引数は `ベースURL 教材slug`。GIF は `docs/media/` に出力）

字幕の文言は `scripts/make-demo-gif.mjs` の `captions` にあります。GIF は Playwright の録画（WebM）を ffmpeg で変換しており、読み込み待ちの先頭 4.4 秒を切り落としています。
## 技術レビュー

教材とリスク判定は、MDN・OWASP Cheat Sheet・RFC を一次資料として定期的に点検しています。
2026-12-05 のレビュー結果、修正した箇所、未確認の事項は [docs/REVIEW.md](docs/REVIEW.md) にまとめています。
全34教材の技術的な主張・日英の構造と表記は 2026-12-14 に点検し、[docs/LESSON_REVIEW.md](docs/LESSON_REVIEW.md) に記録しています（表記の揺れはテストで固定）。
初学者向けの難易度（入門/標準/上級）と教材冒頭の用語案内は [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) にまとめています。一覧の「難易度」で絞り込めます。
内容の誤りや古くなった記述を見つけた場合は、Issue で知らせてください。

## 参考規格

MDN Web Docs、OWASP Cheat Sheet Series、RFC 6265 / 6749 / 7636 / 8446 / 9110、WHATWG Fetch、W3C CSP Level 3 などを各教材から参照しています。

## ライセンス

[MIT](LICENSE) © 2026 tonbiattack



