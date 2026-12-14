# 初学者向けの教材案内（#82）

教材一覧・教材ページで「どこから読めばよいか」「何の話か」「先に知っておく用語は何か」を示すための仕組みと、残り教材への横展開手順。

## 1. 難易度

`src/data/lessonLevels.ts` の `LESSON_LEVELS` が唯一の対応表。

| 難易度 | 意味 | 現在の教材数 |
| --- | --- | --- |
| 入門（intro） | 前提知識なしで読める。初出用語は本文中で説明する | 8 |
| 標準（standard） | HTTP・Cookie・オリジンなど Web の基本を知っている前提 | 12 |
| 上級（advanced） | 暗号・認証・クラウドなど、別教材の知識を前提にする | 6 |

- 教材オブジェクトに `difficulty` を書けば対応表より優先される（例外扱い）。
- 一覧の `?level=intro|standard|advanced` と、教材ページの見出し下バッジで同じ値を使う。
- 教材を追加したら `LESSON_LEVELS` に必ず1行足す。`src/data/lessonLevels.test.ts` が全教材の登録を検査する。

## 2. 入門ガイド

入門教材のヘッダー直後に出す案内。`src/data/beginner.ts` の `BEGINNER_GUIDE` に slug ごとの文面を持つ。

| 要素 | 内容 | 制約 |
| --- | --- | --- |
| 難易度 | 「入門」バッジ + 「前提知識なしで読めます」 | 入門以外では枠ごと非表示 |
| ひとことでいうと | 結論を1文。本文を読まなくても何の話か分かる | 40〜80 字程度。比喩より具体 |
| この教材で出てくる用語 | 2〜4 語。`term` と 1〜2 文の `note` | 本文の初出より前に置く。外部リンクは張らない（用語集ページは未作成） |
| デモの前後 | 模擬デモの直前に「何に注目するか」、直後に「何を比べるか」 | デモの操作を先に説明しない |

文面は日英を同じエントリに並べて持つ（`{ ja, en }`）。教材本体の `lessonJa` / `lessonEn` とは別ファイルなのは、対訳を1か所で見比べて保守するため。

### 用語を書くときの基準

- その教材を読むのに本当に必要な語だけ。一般常識語（ブラウザ、URL など）は入れない。
- 説明は「何か」だけでなく「この教材で何に使うか」まで書く。
- 略語は初出で展開する（例: DOM = ブラウザが HTML を扱える形にしたもの）。
- 断定できない仕様（ブラウザ既定値など）は、本文と同じ確度で書く。

## 3. 横展開の手順

1. `LESSON_LEVELS` で対象教材が `intro` か確認する（違えば難易度から見直す）。
2. `BEGINNER_GUIDE` にエントリを追加する。`oneLiner` / `terms`（2語以上）/ `demo.before` / `demo.after` を日英で書く。
3. `npx vitest run src/data/lessonLevels.test.ts` — 日英の欠落・日本語混入・用語数を検査。
4. `npx vitest run src/pages/LessonPage.test.tsx` — 表示位置と英語切替を確認。
5. ブラウザで 390px / 1280px、日英を確認（`scripts/` の一時スクリプトはコミットしない）。
6. `npx playwright test e2e/catalog.spec.ts` — 絞り込み・ガイド表示・標準教材での非表示。

### 現在の状態と残り

- ガイド記入済み: xss, csrf, sql-injection, cookie-attributes, directory-traversal, open-redirect, error-information-leak。
- 入門だが未記入: secrets-management（現状は「上から順に読めば大丈夫です」の定型文を表示）。
- 入門以外でも、本文が前提知識を要求する場合は難易度を上げるか、用語の初出説明を足す。
- 教材を追加する Issue では、`LESSON_LEVELS` の追加と、入門ならガイド記入までを完了条件に含める。
