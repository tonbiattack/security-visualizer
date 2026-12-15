# 参考情報の収集と確認の流れ

教材に入れる事故・CVE は、公開情報をそのまま貼るのではなく、**一次資料で確認してから**追加する。自動化するのは「候補を集める」ところまでで、公開データの更新は人の確認を挟む（Issue #61）。

## 1. 候補を集める

- GitHub Actions の「参考情報の収集（人が確認する下調べ）」（`.github/workflows/collect-sources.yml`）が毎週月曜 03:00 UTC に走る。手動なら Actions タブから `Run workflow`。
- ローカルで試す場合:
  ```powershell
  node scripts/collect-security-sources.mjs > candidates.json
  ```
  `COLLECT_DAYS`（既定 30）、`COLLECT_MIN_CVSS`（既定 7）、`COLLECT_MAX`（既定 50）で範囲を変えられる。
- 出力は NVD の CVE（CVSS・CWE・参照 URL）と CISA KEV の該当状況。**候補であり、教材に載せる事実ではない。**

## 2. 人が選ぶ

優先して見るもの:

1. CISA KEV に載っている（悪用が確認されている）。
2. CVSS が高い、または認証なしで到達できる。
3. 教材のテーマ（TLS、CORS、SQLi、AI など）に直接関係する。
4. 日本語話者・企業にとって身近な製品、または広く使われる OSS。

除外するもの: 攻撃コードの公開が主目的の情報、出典が二次まとめしかないもの、被害や原因が未確認のもの。

## 3. 一次資料で確認する

- **事故**: ベンダーの advisory / 公式ブログ / 当局の注意喚起を開き、日付・影響・原因・対策を確認する。報道だけの場合は「報道ベース」と明記する。
- **CVE**: NVD のページと、ベンダーの advisory を突き合わせる。CVSS は NVD の値を「参考値」として扱い、KEV は「悪用の確認」として扱う。**事故との因果は断定しない。**
- **AI 関連**: ベンダーの公式ドキュメント、NIST AI 100-2 / AI RMF、OWASP LLM Top 10 など。プロンプトの例は教材用に作り、実在の攻撃文字列は載せない。

## 4. データに反映する

- CVE: `src/data/cves.ts` の `CVES` に追加（`lastChecked` を更新）。CWE 名は `CWE_INFO` に無ければ追加。
- 事故: `src/data/cases.ts` の `CASES` に追加。`sources` に一次資料の URL、`facts` に確認できた事実と未確認点を分けて書く。
- 教材本文の主張を変える場合は `docs/LESSON_REVIEW.md` に理由を残す。
- 追加後は `npm run typecheck && npm test && npm run build` を通し、日英の表示を確認する。

## 5. 記録する

- 追加・修正した Issue に、確認した一次資料の URL、確認日、判断（採用・保留・除外）をコメントする。
- 四半期ごとに、リンク切れと数値の古さを点検する（`lastChecked` を更新）。
- 自動収集の結果は 30 日で消える Artifact に置き、リポジトリにはコミットしない。

## 2026-12-14 の確認結果

NVD API（`services.nvd.nist.gov`）で、教材の CVE の CVSS と公開日を再確認した。ベンダー勧告は Atlassian の CVE-2023-22515 ページ（HTTP 200、タイトル「Broken Access Control Vulnerability in Confluence Data Center and Server」）を確認。

| CVE | NVD の CVSS | 公開日 | 教材データとの一致 |
| --- | --- | --- | --- |
| CVE-2021-44228（Log4Shell） | 10.0 CRITICAL | 2021-12-10 | 一致 |
| CVE-2017-5638（Struts2） | 9.8 CRITICAL | 2017-03-11 | 一致 |
| CVE-2023-22515（Confluence） | 9.8 CRITICAL | 2023-10-04 | 事故データの公表日 2023-10-10（Atlassian の勧告日）と NVD の登録日が異なるため、事故側は「Atlassian の勧告日」と明記済み |
| CVE-2023-36884（Windows Search） | 7.5 HIGH | 2023-07-11 | 一致 |

CISA KEV は取得時点で 1,826 件。KEV は「悪用が確認された」ことを示すもので、事故との因果は断定しない方針を維持する。収集スクリプトの動作も確認（7 日・CVSS 7 以上で候補 3 件）。

## 2026-12-15 のリンク確認（#83）

追加した 18 教材の参考資料 URL を HTTP で確認し、リンク切れを修正した。

- 修正: `mcp-tool-security` / `rag-security` の OWASP LLM01 URL（`llm012025-prompt-injection` → `llm01-prompt-injection`）、`phishing-human` の CISA URL、`ssrf` の MDN URL、`open-redirect` の OWASP URL、`ai-data-handling` の PPC URL、`dns-security` の ICANN URL、`toctou-race` の参考資料（CWE-367 を指していた OpenSSL 表記を `open(2)` に修正）。
- 到達性は 2026-12-15 時点の確認。内容の逐条照合は `docs/LESSON_REVIEW.md` の表に残した中心的な主張に限る。