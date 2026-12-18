# セキュリティ教材の模擬操作を判定モデルとUIに分ける

## はじめに

セキュリティの説明では、対策の名前だけを並べても、どの条件で何が変わるかを想像しにくいことがあります。一方、実際の攻撃や外部サービスを使ったデモは、実行環境や安全性の確認が必要です。

[Security Visualizer](https://github.com/tonbiattack/security-visualizer)は、Webセキュリティの概念を図とブラウザー内の模擬操作で学ぶ教材サイトです。この記事では、判定を画面から分けた例、教材の登録、学習進捗の保存を読みます。模擬結果を実際のブラウザーや本番システムの診断結果と混同しないための境界も整理します。

参照する実装はコミット[`73f10e9a325c108011d0d7eeb36b6f6f62871c33`](https://github.com/tonbiattack/security-visualizer/tree/73f10e9a325c108011d0d7eeb36b6f6f62871c33)です。この時点のREADMEは43教材を記載しています。後の追加や変更によって件数や動作は変わります。

## 画面と判定モデルの役割を分ける

アプリはReact、TypeScript、Viteで実装され、VitestとPlaywrightのテストを用意しています。[依存関係](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/package.json#L8-L41)とビルドスクリプトはリポジトリにあります。技術の採用理由は今回確認した資料だけでは特定できません。

```mermaid
flowchart LR
  Controls[デモの選択肢] --> Model[教材ごとの判定関数]
  Model --> Result[条件ごとの結果と説明]
  Data[教材データ] --> Page[教材ページと図解]
  Result --> Page
  Page --> Progress[学習進捗の保存]
```

例えば[CSRF教材](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lessons/csrf/index.tsx#L1-L28)は対策の選択、クロスサイトかどうか、攻撃者がトークンを知っているかを入力として扱います。判定自体は[別の関数](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lib/csrf.ts#L66-L109)に置き、Cookie送信、トークン照合、操作の成否と説明を返します。

```typescript
const usesToken = defense === 'token' || defense === 'both'
const usesSameSite = defense === 'samesite' || defense === 'both'
const cookieSent = crossSite ? !usesSameSite : true
const tokenChecked = usesToken
const tokenValid = usesToken && attackerKnowsToken
const executed = cookieSent && (!tokenChecked || tokenValid)
```

このモデルでは、SameSiteを使うクロスサイトPOSTでCookieを送らないと仮定し、トークンの値を攻撃者が知っている場合だけ一致させています。正規ページからの送信を選んだ場合も同じ判定を使うため、攻撃者がトークンを知らない設定では正規の送信も拒否されます。実際の正規ページが正しいトークンを送れるケースを再現していない簡略化です。ブラウザーのCookie機能や実サーバーを動かして結果を取得するものではありません。[教材内の制約](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lessons/csrf/index.tsx#L79-L85)にも、実際のCookie送信を再現していないことを明記しています。

そのため、SameSiteの全属性、リクエスト種別、ブラウザー設定を網羅的に判定する関数として使うべきではありません。例えばトップレベル遷移のGETとクロスサイトPOSTでは扱いが異なります。モデルに入力として存在しない条件は結果に反映されないため、何を省いたかを説明とともに表示する必要があります。

## XSSは実行せず文字列として見せる

[XSSのプレビュー](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lib/xss.ts#L143-L170)は、入力や出力先の種類から説明と表示用文字列を返します。危険な文字列を実行して結果を観察するのではなく、タグやイベント名などの限られたパターンと文脈から教材用の判定を作ります。

HTML本文、属性、JavaScript文字列、URLの違いを比べられますが、この判定は一般的なXSS検出器ではありません。パターンに一致しない入力が安全である保証はなく、表示用のエスケープ関数も、あらゆるテンプレートや出力文脈にそのまま転用できるものではありません。[方針の記録](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/docs/SIMULATIONS.md#L6-L13)は、コードを実行せず文字列・図・説明として扱う方針を示しています。暗号教材ではダミーデータに対するWeb Cryptoの実計算を使うため、すべての教材が同じ種類の模擬処理ではありません。

## 教材を登録し、並びと翻訳を管理する

[教材一覧](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/data/lessons.ts#L3-L16)はViteの`import.meta.glob`で教材モジュールを先に読み込み、パスからslugを取り出します。順番は別の`ORDER`配列で決め、配列にある教材モジュールが見つからない場合は例外にします。

```typescript
const modules = import.meta.glob<{ default: Lesson; lessonEn?: Lesson }>(
  '../lessons/*/index.tsx',
  { eager: true },
)
```

教材を個別のファイルに分けながら、一覧や前後ナビゲーションの順番を一か所で管理できます。一方、教材ディレクトリを追加するだけでは一覧に自動表示されず、`ORDER`への追加も必要です。英語版は存在すれば別のMapに登録されます。未翻訳の場合の表示は呼び出し側のフォールバックに依存し、翻訳自体を自動生成するわけではありません。

## 保存できない場合の進捗を分けて扱う

[学習進捗](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lib/progress.ts#L13-L47)は、教材slugをキーとしてブラウザーのlocalStorageへ保存します。読み込みでJSONが壊れている場合などは空の状態に戻し、値が`learning`または`done`の項目だけを残します。書き込みに失敗した場合は、その画面を開いている間のメモリー上の状態を更新し、永続化に失敗したことを記録します。

この動作なら保存できなくても現在の操作は続けられますが、画面を閉じた後の進捗は保証されません。複数タブの保存更新は[storageイベント](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lib/progress.ts#L90-L106)で再読込し、Reactには`useSyncExternalStore`で変更を伝えます。競合する同時編集をマージする機構としては実装されていません。

データの扱いは機能ごとに確認する必要があります。READMEには教材の模擬操作を外部へ送らず、閲覧数の把握にCloudflare Web Analyticsを使うとあります。進捗に加え、[設計レビューの条件](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/pages/ReviewPage.tsx#L110-L124)などもブラウザー内に保存されるため、「何も保存せず、一切通信しないサイト」とは説明できません。構成図の[共有操作](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/pages/BuilderPage.tsx#L151-L195)では、入力した構成をURLとして持ち出すこともできます。[通信確認記録](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/README.md#L292-L302)は特定日時・操作での観察であり、この記事の作成時に全画面の通信を再測定した結果ではありません。

## 条件の組合せをテストし、実環境の確認と分ける

[CSRFのテスト](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/src/lib/csrf.test.ts#L8-L40)は、対策なし、トークン、SameSite、トークン既知などの入力と結果を比較します。教材にある仮定がコード変更で崩れていないかを確かめるテストです。記事作成時にはCSRF、XSS、進捗、教材の整合性に関する4ファイルを実行し、28件が成功しました。

このような単体テストは、実際のブラウザーがCookieをどう送信するかや、実サーバーの認証設定が安全かを証明しません。ブラウザー上の操作は[PlaywrightのE2Eテスト](https://github.com/tonbiattack/security-visualizer/blob/73f10e9a325c108011d0d7eeb36b6f6f62871c33/e2e/demos.spec.ts)でも確認できますが、デモの操作が動くことと現実の攻撃・対策を網羅することは別です。

実際の機能を用意してCookieや認証の動作を検証する方法は、実装・ブラウザーとの違いを発見しやすい一方、サーバーや隔離環境の管理が必要になります。模擬モデルは固定条件の比較と単体テストがしやすい反面、省略した条件を明示しなければ誤解を招きます。性能の比較測定は今回行っていません。

## まとめ

Security Visualizerでは、教材の操作と判定を分け、条件を変えたときの結果を説明します。教材モジュールの登録、進捗の保存、判定関数のテストもそれぞれ別の役割として扱っています。

安全に学ぶためには、模擬結果を実際のセキュリティ診断と区別し、前提・省略した条件・保存や通信の範囲を明示する必要があります。
