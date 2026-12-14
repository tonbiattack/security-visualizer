# 海外向けの公開とフィードバック導線

対象 Issue: [#57](https://github.com/tonbiattack/security-visualizer/issues/57)

この文書は、英語圏の学習者に届けるための**投稿文の下書き**と、**投稿前に確認する手順**をまとめたものです。
実際に Reddit / Hacker News へ投稿するかは人間が決めます（自動投稿はしません）。投稿後に指摘を受けた内容は、教材の訂正として Issue と一次資料に反映します。

## 1. 何を届けるか（30 秒で伝えること）

- ブラウザだけで動く、Web セキュリティの**判断**を練習する教材（21 テーマ、日英）。
- 構成図・攻撃の流れを動かして確認でき、**危険条件と未知条件を分けて**判定する。
- 設計レビュー、影響の連鎖、対策の持ち主、OWASP 対応表など、実務の整理に使う入口がある。
- 外部サイトへの診断・攻撃機能はない。入力はブラウザ内で計算し、送信しない（アクセス解析のみ）。

## 2. 投稿文の下書き

### 短い紹介（英語・約 90 語）

> I built Security Visualizer, a free bilingual (Japanese/English) learning site for web security judgement.
> Instead of quizzes that end at "the answer is XSS", each lesson separates confirmed dangerous conditions from
> unknown ones, shows what a control does *not* cover, and keeps the residual risk visible. There are 21 lessons,
> a decision quiz, and tools for design reviews and impact chains. Everything runs in the browser on dummy data:
> there is no scanner and no external requests. Feedback and corrections are welcome via GitHub issues.

### Show HN のタイトル候補

- `Show HN: Security Visualizer – interactive web security lessons that separate known and unknown risk`
- `Show HN: A bilingual web security course you can run and judge in the browser`

Show HN の作法（投稿者が本人であること、触って試せること、タイトルは `Show HN:` で始める）は
<https://news.ycombinator.com/showhn.html> を投稿前に確認する。

### Reddit 向けタイトル候補

- `Interactive web security lessons that separate confirmed risk from unknown risk (browser-only, bilingual)`
- `I made a free course for practising security judgement, not just terminology`

r/netsec は**自作コンテンツの投稿規則**（開示・低品質な宣伝の禁止・モデレーション）がある。
投稿前に <https://www.reddit.com/r/netsec/wiki/rules> と、各サブレディットの投稿規則を読む。
宣伝色の強い投稿は削除されることがあるため、まずは「何を学べるか」を具体的に書く。

## 3. よくある質問への回答（コメント返信の下書き）

| 質問 | 回答 |
| --- | --- |
| Is this a scanner? | No. It only explains and simulates; there are no requests to third-party sites. |
| Where is my input sent? | Nowhere. Inputs and quiz answers are processed in the browser; only page views are measured (Cloudflare Web Analytics, no cookies). |
| Is it a certification or compliance tool? | No. It is learning material, not an assessment or a compliance certificate. |
| Are the incidents real? | Lesson examples are fictional; where real incidents are cited, they are labelled and linked to primary sources. |
| Why Japanese and English? | The lessons were written in Japanese first; the English text is held to the same section structure so both can be reviewed together. |

## 4. 投稿前チェックリスト

1. `npx tsc -b`、`npx vitest run`、`npx playwright test`、`npm run build` が成功している。
2. 公開 URL で、トップ → 教材 → クイズ → 設計レビュー の導線が動く。
3. 英語表示（`/en/` またはヘッダーの EN）で、トップ・教材・クイズ・About が読める。
4. スクリーンショット（docs/）が最新の UI と一致している。
5. 投稿文に**作者であること**と、**診断・攻撃機能がないこと**を明記している。
6. 投稿後に返信できる時間を確保している（批判的な指摘にも一次資料で答える）。

## 5. 言語別の表示確認手順

新しく計測タグを増やさずに、次の順で確認する。

| 確認 | 方法 |
| --- | --- |
| 英語の入口 | `https://tonbiattack.github.io/security-visualizer/en/` を開き、トップが英語で表示される |
| 日本語の入口 | `https://tonbiattack.github.io/security-visualizer/` を開き、日本語で表示される |
| 言語切替 | ヘッダーの `JP` / `EN` を押し、URL が `/en/` と `/` で切り替わる |
| 教材の言語 | `/lessons/xss/` と `/en/lessons/xss/` で、見出し・本文・図解のラベルが揃う |
| クイズ | `/#/quiz` と `/en/#/quiz` で、同じ seed の問題文と正解 ID が一致する |
| 計測 | ブラウザの開発者ツールで、教材操作時に Cloudflare 以外への通信が出ないこと |

## 6. フィードバックの受け皿

- Issue テンプレート: 教材の訂正 / 不具合 / 感想（`.github/ISSUE_TEMPLATE/`）。
- サイト内: About の「フィードバックと訂正」から Issue 作成画面へ。
- 訂正は「教材 URL・該当箇所・現在の記述・訂正案・一次資料・確認日」を必須にしている。
- 第三者のサイトへのスキャン・攻撃の依頼は、方針として対象外と明記する。
