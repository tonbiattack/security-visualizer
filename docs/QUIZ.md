# 実務クイズの追加と判定の記録

2026-12-15 に、新規 17 教材（MCP・エージェント隔離・RAG・クラウド IAM・コンテナ・サプライチェーン・ゼロトラスト・MFA/パスキー・DNS・メール・フィッシング・物理・ログ監視・DevSecOps CI・ランサムウェア対策・TOCTOU・安全でないデシリアライズ）向けに 18 問（`q13`〜`q30`）を追加した。既存 12 問は維持し、固定クイズは全 30 問になった。

## 方針

- 状況・選択肢・解説の三部構成。正解は 1 つだが、採点後に「選んだ選択肢（不正解なら正解も）」の理由、根拠、関連教材を表示する。
- 日英で選択肢数と正解位置を揃え、判定基準を一致させる。`src/data/quiz.ts` の型に `basis` / `choiceNotes` / `infoInsufficient` を追加（`en` 側にも同じ項目）。
- 不明な条件を安全側に決めつけない問題を入れる。`q30`（クラウド IAM）は「実装と到達条件が未確認」を正解とし、`infoInsufficient` を付けて情報不足であることを画面にも示す。
- 実際の攻撃手順は書かず、防御側の判断を問う。事例は架空の状況のみ。

## 追加した問題と根拠

| 問題 | 教材 | 判断の型（skill） | 主な根拠 |
| --- | --- | --- | --- |
| q13 | mcp-tool-security | 説明文は指示ではない | MCP Security Best Practices / OWASP LLM01:2025 |
| q14 | agent-sandbox | 隔離は権限を置き換えない | NIST SP 800-190 / OWASP LLM06:2025 |
| q15 | rag-security | 検索の境界が回答の境界になる | OWASP LLM08:2025 |
| q16 | cloud-iam | 許可の範囲を確認する | AWS IAM Policy evaluation logic / NIST SP 800-207 |
| q17 | container-kubernetes-security | 侵害時の影響範囲で判断する | Kubernetes Pod Security Standards |
| q18 | software-supply-chain | 依存の出所を確認する | SLSA / OWASP SCVS |
| q19 | zero-trust | 信頼の根拠を確認する | NIST SP 800-207 |
| q20 | mfa-passkeys | 対策の理由を言う | W3C WebAuthn Level 2 / FIDO Passkeys |
| q21 | dns-security | 対策の守備範囲を言う | RFC 4033 |
| q22 | email-security | 対策の適用範囲を限定する | RFC 7208 / 6376 / 7489 |
| q23 | phishing-human | 確認経路を変える | CISA Phishing Guidance / IPA 情報セキュリティ10大脅威 2025 |
| q24 | physical-security | 対策の組み合わせで考える | NIST SP 800-53 PE / IPA 物理セキュリティ |
| q25 | logging-monitoring | 目的から項目を決める | NIST SP 800-92 / OWASP Logging Cheat Sheet |
| q26 | devsecops-ci | どこで止めるかを決める | NIST SP 800-218 (SSDF) / OWASP CI/CD Cheat Sheet |
| q27 | ransomware-backup | 戻せる状態を疑う | CISA #StopRansomware Guide / NIST SP 800-209 |
| q28 | toctou-race | 確認と使用の間を閉じる | CWE-367 |
| q29 | unsafe-deserialization | 復元の対象を制限する | CWE-502 / OWASP Deserialization Cheat Sheet |
| q30 | cloud-iam | 不明を不明として扱う | OWASP ASVS 4.1 / NIST SP 800-207（情報不足） |

資料は各教材の参照資料と同じく一次資料・公式文書を優先した。教材本文の点検記録（`docs/LESSON_REVIEW.md`）とは別に、クイズは問題ごとに根拠を問題文データへ持たせている。

## 実装とテスト

- 追加問題は `src/data/quizNew.ts`、基本 12 問と結合して `QUIZ_QUESTIONS` を公開（`src/data/quiz.ts`）。`scoreQuiz` は全問を対象にする。
- `src/pages/QuizPage.tsx` の固定問題に、根拠・誤解の理由・情報不足の注記・関連教材リンクを追加。
- `src/data/quiz.test.ts` で ID 一意・教材スラッグ実在・日英の選択肢数と正解位置・全 17 教材に 1 問以上・`choiceNotes` の件数・`infoInsufficient` の日英一致を検証。
- 単体テストと E2E（固定クイズ 30 問、全問回答の制約、採点後の根拠と関連教材）を更新。CI の typecheck / test / E2E / build で確認する。
