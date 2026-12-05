# Security Visualizer

Web セキュリティの仕組みを、図解とブラウザ内の模擬操作で確かめる教材サイトです。
「対策前」と「対策後」を同じ条件で切り替え、何が変わるのかを目で追えることを重視しています。

![教材一覧](docs/home.png)

- 公開サイト: <https://tonbiattack.github.io/security-visualizer/>
- 教材数: 13 本 / 6 カテゴリ
- 診断の指摘から引ける逆引き: 18 件（CWE 付き）
- 構成から優先度を整理するリスク判定: 6 テーマ
- 外部通信・実サーバー・実データベースへの接続はありません（すべて固定データと模擬処理）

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

## 教材以外の入口

- **逆引き検索** (`/#/findings`): 診断レポートの指摘名・英語名・別名・CWE 番号から教材を探せます。18 件の指摘を収録し、CWE は脆弱性の分類としてのみ扱います（CVE 番号とは区別）。
- **リスク判定** (`/#/risk`): Cookie / CSRF / CORS / HSTS / CSP / IDOR の 6 テーマについて、公開範囲・認証方式・機密性・既存の対策を答えると、成立条件・前提・次に確認すること・推奨対策・残存リスクを返します。未知の回答は「要追加調査」として安全側に倒し、対応の免除は自動判定しません。

どちらも固定データとブラウザ内の計算だけで動き、回答や検索語は保存・送信しません。

| 逆引き検索 | リスク判定 |
| --- | --- |
| ![診断の指摘から教材を探す画面](docs/findings.png) | ![構成から優先度を整理する画面](docs/risk.png) |

## 開発

Node.js 22 以上を想定しています。

```powershell
npm ci
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm test           # Vitest（ユニットテスト）
npm run e2e        # Playwright（E2E・アクセシビリティ・モバイル）
npm run build      # 型チェック + 本番ビルド
npm run preview    # ビルド結果を確認
```

E2E の初回はブラウザを取得してください。

```powershell
npx playwright install chromium
```

## 構成

```text
src/
  lessons/<slug>/index.tsx   教材本体（型 Lesson のデータ + デモ 1 つ）
  lib/                       判定ロジック（Cookie・CORS・CSP・CSRF・XSS・SQL・SSRF・認可・JWT・OAuth・暗号・指摘検索・リスク判定）
  components/                図解・コード・デモ枠・入力コントロール
  data/lessons.ts            教材レジストリ（並び順・前後ナビ）
  data/findings.ts           診断の指摘データ（18 件・CWE）
  data/riskTopics.ts         リスク判定の質問とルール（6 テーマ）
  pages/                     一覧・教材・逆引き検索・リスク判定・このサイトについて
  styles/global.css          デザイントークンと全スタイル
e2e/                         Playwright のシナリオ
```

### 教材を追加する

1. `src/lessons/<slug>/index.tsx` を作り、`Lesson` を default export します。必須セクション（概要・発生条件・被害・図解・デモ・コード・限界・参考資料）が欠けると型エラーになります。
2. デモは固定データだけで組み、外部へ通信しないでください。
3. `src/data/lessons.ts` の `LESSONS` に追加します。`src/data/lessons.test.tsx` が必須項目と参考 URL を検査します。

## 安全上の方針

- 外部サイトへの攻撃、スキャン、診断、ペイロード送信は行いません。
- 実際の認証情報・Cookie・データベースには触れません。デモ内の値はすべて架空です。
- XSS の例は文字列として表示し、`innerHTML` 等で実行しません。
- 教材は仕組みの理解を目的とし、個別製品の設定手順や完全な防御策を保証するものではありません。

## 公開

`main` への push で GitHub Actions が型チェック・ユニットテスト・E2E・ビルドを実行し、
成功したら GitHub Pages へデプロイします（`.github/workflows/ci.yml`）。
リポジトリ設定の Pages は「GitHub Actions」をソースにしてください。

## 参考規格

MDN Web Docs、OWASP Cheat Sheet Series、RFC 6265 / 6749 / 7636 / 8446 / 9110、WHATWG Fetch、W3C CSP Level 3 などを各教材から参照しています。

## ライセンス

[MIT](LICENSE) © 2026 tonbiattack
