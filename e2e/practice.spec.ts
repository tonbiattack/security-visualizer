import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results.violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => ({
      id: violation.id,
      help: violation.help,
      nodes: violation.nodes.map((node) => node.target.join(' ')),
    }));
}

test.describe('実務で使う', () => {
  test('ナビから一覧を開き、各ツールへ移動できる', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '実務で使う', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('実務で使う');
    await expect(page.getByRole('link', { name: /構成シミュレーター/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /OWASP 対応表/ })).toBeVisible();
  });

  test('構成シミュレーターで条件を変えると到達区分が変わる', async ({ page }) => {
    await page.goto('/#/practice/architecture');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('構成シミュレーター');

    const groups = page.getByRole('group');
    await groups.filter({ hasText: 'アプリの配置' }).getByRole('radio', { name: '公開', exact: true }).check();
    await expect(page.getByText(/到達可能|条件付き/).first()).toBeVisible();

    await page.getByRole('group').filter({ hasText: '公開範囲' }).getByRole('radio', { name: '社内のみ', exact: true }).check();
    await expect(page.getByRole('heading', { name: /SSRF/ })).toBeVisible();
  });

  test('防御策の組合せで、原因を断つ対策が無い場合に警告する', async ({ page }) => {
    await page.goto('/#/practice/defenses');
    await page.getByRole('button', { name: '原因を断つ' }).click();
    await expect(page.getByText(/原因を断つ対策: [1-9]/)).toBeVisible();

    await page.getByRole('button', { name: '検知・低減のみ' }).click();
    await expect(page.getByText(/原因を断つ対策: 0 件/)).toBeVisible();
    await expect(page.getByText(/原因を断つ対策が選ばれていません/)).toBeVisible();
  });

  test('指摘の整理は入力が Markdown に反映される', async ({ page }) => {
    await page.goto('/#/practice/triage');
    await page.getByRole('textbox', { name: '記入' }).first().fill('他人の注文が見える');
    await expect(page.getByText('1 / 5 件を記入済み')).toBeVisible();
    await expect(page.locator('.triage-preview')).toContainText('他人の注文が見える');
  });

  test('持ち主の表は教材を切り替えると内容が変わる', async ({ page }) => {
    await page.goto('/#/practice/owners');
    await expect(page.getByText('アプリケーション開発').first()).toBeVisible();
    await page.getByLabel('教材を選ぶ').selectOption('ssrf');
    await expect(page.getByRole('heading', { name: /接続先を許可リストで限定/ })).toBeVisible();
  });

  test('OWASP 対応表は版と対応教材を示す', async ({ page }) => {
    await page.goto('/#/practice/owasp');
    await expect(page.getByText('OWASP Top 10:2025')).toBeVisible();
    await expect(page.getByRole('heading', { name: /アクセス制御の不備/ })).toBeVisible();
    await expect(page.locator('#A01').getByRole('link', { name: /IDOR/ })).toBeVisible();
  });

  test('横断検索は CWE 番号から逆引きへ辿れる', async ({ page }) => {
    await page.goto('/#/practice/search');
    await page.getByRole('searchbox', { name: 'キーワード' }).fill('CWE-79');
    await expect(page.getByRole('link', { name: /クロスサイトスクリプティング/ }).first()).toBeVisible();
    await expect(page.getByText(/件/).first()).toBeVisible();
  });

  test('事故ケースは実在事例と一般化シナリオを分けて表示し、絞り込める', async ({ page }) => {
    await page.goto('/#/cases');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('事故ケース');
    await expect(page.getByText('実在事例 38 件 / 一般化シナリオ 6 件')).toBeVisible();

    await page.getByLabel('種別').selectOption('supply-chain');
    await expect(page.getByRole('heading', { name: 'プレイド（KARTE）' })).toBeVisible();

    await page.getByLabel('種別').selectOption('all');
    await page.getByLabel('組織名・教材・キーワードで検索').fill('1Password');
    await expect(page.getByRole('heading', { name: '1Password' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'プレイド（KARTE）' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '一般化された学習シナリオ' })).toBeVisible();
  });

  test('事故ケースの絞り込みは URL に残り、再読み込みで復元される', async ({ page }) => {
    await page.goto('/#/cases');
    await page.getByLabel('企業・組織').selectOption('1Password');
    await expect(page).toHaveURL(/org=/);
    await expect(page.getByRole('heading', { name: '1Password' })).toBeVisible();

    await page.getByLabel('並び順').selectOption('occurred-asc');
    await expect(page).toHaveURL(/sort=occurred-asc/);

    await page.reload();
    await expect(page.getByLabel('企業・組織')).toHaveValue('1Password');
    await expect(page.getByLabel('並び順')).toHaveValue('occurred-asc');
    await expect(page.getByRole('heading', { name: '1Password' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'プレイド（KARTE）' })).toHaveCount(0);

    await page.getByRole('button', { name: '全期間' }).click();
    await expect(page.getByLabel('開始', { exact: true })).toHaveValue('');
    await page.getByLabel('開始', { exact: true }).fill('2026-09-01');
    await expect(page).toHaveURL(/from=2026-09-01/);
    await page.getByLabel('終了', { exact: true }).fill('2026-09-30');
    await expect(page).toHaveURL(/from=2026-09-01/);
    await expect(page.getByText(/件を表示/)).toBeVisible();
  });

  test('実務ツールの主要画面に重大なアクセシビリティ違反が無い', async ({ page }) => {
    // 19 画面を順に axe で検査するため、既定の 30 秒では CI の低速な環境で
    // タイムアウトすることがある。検査対象は減らさず、このテストだけ猶予を伸ばす。
    test.setTimeout(180_000);
    for (const path of [
      '/#/practice',
      '/#/practice/architecture',
      '/#/practice/defenses',
      '/#/practice/triage',
      '/#/practice/chains',
      '/#/practice/owners',
      '/#/practice/owasp',
      '/#/practice/search',
      '/#/practice/languages',
      '/#/practice/layers',
      '/#/cases',
      '/#/cases?case=plaid-karte',
      '/#/quiz',
      '/#/cases/compare',
      '/#/cases/compare?case=suntory-cloud-files',
      '/#/cases/lessons',
  '/#/cases/timeline',
      '/#/cases/compare-incidents',
      '/#/review/ai',
      '/#/syllabus',
      '/#/sources',
    ]) {
      await page.goto(path);
      expect(await seriousViolations(page), path).toEqual([]);
    }
  });

  test('事故構成図は証拠の状態・出典・テキスト版を持ち、図解のない事例には出ない', async ({ page }) => {
    await page.goto('/#/cases?case=plaid-karte');
    const card = page.locator('#incident-plaid-karte');
    const figure = card.locator('figure.incident-diagram');
    await expect(figure).toBeVisible();
    await expect(figure.getByText('プレイド KARTE の不正アクセス（2026-11）')).toBeVisible();
    await expect(figure.getByText('凡例', { exact: true })).toBeVisible();
    await expect(figure.getByText('組織境界', { exact: true }).first()).toBeVisible();
    await expect(figure.getByRole('link', { name: /出典 1/ }).first()).toHaveAttribute('href', /^https:\/\//);
    await figure.getByText('テキスト版で読む').click();
    await expect(figure.getByText('構成要素', { exact: true })).toBeVisible();

    await page.goto('/#/cases?case=suntory-cloud-files');
    await expect(page.locator('#incident-suntory-cloud-files figure.incident-diagram')).toHaveCount(0);
  });

  test('英語表示の事故構成図は凡例・不明・テキスト版も英語になる', async ({ page }) => {
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/cases?case=1password-github`);
    const figure = page.locator('#incident-1password-github figure.incident-diagram');
    await expect(figure).toBeVisible();
    await expect(figure.getByText('1Password backend incident (November 2026)')).toBeVisible();
    await expect(figure.getByText('Legend', { exact: true })).toBeVisible();
    await expect(figure.getByText('Unknown', { exact: true }).first()).toBeVisible();
    await expect(figure.getByText('Read as text', { exact: true })).toBeVisible();
  });

  test('事故から学ぶ仮想比較は事実・出典・不明・仮想モデルを分けて表示する', async ({ page }) => {
    await page.goto('/#/cases/compare?case=plaid-karte');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('仮想対策の Before / After 比較');
    await expect(page.getByRole('heading', { name: /実事故で公表された事実/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'テーマ別の判定' })).toBeVisible();
    await expect(page.getByText(/仮想モデルの Before \/ After は実際の構成・対策ではなく/)).toBeVisible();
    await expect(page.locator('a[href*="plaid.co.jp/news/"]').first()).toBeVisible();
    await page.getByRole('button', { name: /サントリー/ }).click();
    await expect(page.getByText(/不明の入力: \d+ 件/)).toBeVisible();
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/cases/compare?case=1password-github`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Virtual before / after comparison from real incidents');
    await expect(page.getByRole('heading', { name: /Facts published about the real incident/ })).toBeVisible();
  });

  test('事故の教訓タグから関連事故・教材・レビュー項目・クイズを横断できる', async ({ page }) => {
    await page.goto('/#/cases/lessons');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('事故の教訓タグから横断学習');
    const card = page.locator('#vendor-management');
    await expect(card.getByRole('heading', { name: '委託先管理' })).toBeVisible();
    await expect(card.getByRole('link', { name: '株式会社プレイド（KARTE）' })).toHaveAttribute(
      'href',
      '#/cases?case=plaid-karte',
    );
    await expect(card.getByRole('link', { name: /A03/ })).toHaveAttribute('href', '#/owasp#A03');
    await page.goto('/#/cases?case=plaid-karte');
    await expect(page.locator('#incident-plaid-karte').getByRole('link', { name: '委託先管理' })).toHaveAttribute(
      'href',
      '#/cases/lessons#vendor-management',
    );
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/cases/lessons`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cross-cutting learning from incident lesson tags');
    await expect(page.locator('#vendor-management').getByRole('heading', { name: 'Vendor management' })).toBeVisible();
  });

  test('実在事故の年代別年表は月別に表示し、絞り込みと不明日付の別枠を持つ', async ({ page }) => {
    await page.goto('/#/cases/timeline');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('実在事故の年代別年表');
    await expect(page.getByRole('heading', { name: '2026年11月', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: '2026年10月', exact: true })).toBeVisible();
    await expect(page.getByText('発生日').first()).toBeVisible();
    await expect(page.getByText('発覚日').first()).toBeVisible();
    await expect(page.getByText('公表日').first()).toBeVisible();
    await expect(page.getByText('続報').first()).toBeVisible();
    await page.getByLabel('種別').selectOption('ci-cd');
    await expect(page.getByText('1 件を表示（収録 38 件）')).toBeVisible();
    await expect(page.getByRole('link', { name: '1Password' }).first()).toBeVisible();
    await page.getByRole('button', { name: '条件をクリア' }).click();
    const unknown = page.getByRole('heading', { name: /日付が不明な事故/ }).locator('xpath=ancestor::section');
    await expect(unknown.getByText('発覚日が不明').first()).toBeVisible();
    await expect(unknown.getByRole('link', { name: '日本経済新聞社' })).toBeVisible();
    const groups = page.getByRole('heading', { name: /同一イベントの関連組織/ }).locator('xpath=ancestor::section');
    await expect(groups.getByRole('heading', { name: /KARTE への不正アクセス/ })).toBeVisible();
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/cases/timeline`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chronology of real incidents');
    await expect(page.getByRole('heading', { name: 'November 2026', exact: true })).toBeVisible();
  });

  test('同種の実在事故を企業横断で比較し、同一イベントを重複集計しない', async ({ page }) => {
    await page.goto('/#/cases/compare-incidents');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('同種の実在事故を企業横断で比較する');
    await expect(page.getByText('38 件の事故 / 33 件のイベントを表示（収録 38 件 / 33 件）')).toBeVisible();
    await expect(page.getByRole('heading', { name: /KARTE への不正アクセス/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /横断比較表/ })).toBeVisible();
    await page.getByLabel('種別').selectOption('supply-chain');
    await expect(page.getByText('16 件の事故 / 11 件のイベントを表示（収録 38 件 / 33 件）')).toBeVisible();
    await expect(page.getByRole('link', { name: '株式会社プレイド（KARTE）' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: '日本経済新聞社' }).first()).toBeVisible();
    await page.getByRole('button', { name: '条件をクリア' }).click();
    await expect(page.getByText('38 件の事故 / 33 件のイベントを表示（収録 38 件 / 33 件）')).toBeVisible();
    await page.getByLabel('役割').selectOption('customer');
    await expect(page.getByText('7 件の事故 / 6 件のイベントを表示（収録 38 件 / 33 件）')).toBeVisible();
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/cases/compare-incidents`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Compare similar real incidents across companies');
    await expect(page.getByRole('heading', { name: /Cross-company comparison table/ })).toBeVisible();
  });
  test('支援士試験の対応表は版・確認日・対応教材・未収録を表示する', async ({ page }) => {
    await page.goto('/#/syllabus');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('情報処理安全確保支援士試験と教材の対応');
    await expect(page.getByText('Ver.2.1', { exact: true })).toBeVisible();
    await expect(page.getByText('2026-12-16')).toBeVisible();
    await expect(page.getByRole('heading', { level: 4, name: 'セキュアプログラミング' })).toBeVisible();
    await expect(page.getByRole('link', { name: '学習ロードマップを見る' })).toBeVisible();
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/syllabus`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Information security specialist exam and lesson mapping');
    await expect(page.getByRole('heading', { level: 4, name: 'Secure programming' })).toBeVisible();
  });

  test('更新運用は最終確認日・編集待ち・訂正履歴・収集の流れを表示する', async ({ page }) => {
    await page.goto('/#/sources');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('実在事故・CVE の更新運用');
    await expect(page.getByRole('heading', { name: '事故・CVE の最終確認日' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '訂正履歴' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '収集の流れ' })).toBeVisible();
    await expect(page.getByRole('link', { name: '実在事故のケースを見る' })).toBeVisible();
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/sources`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Update operations for real incidents and CVEs');
    await expect(page.getByRole('heading', { name: 'Correction log' })).toBeVisible();
  });

  test('AI・LLM 設計レビューは条件に応じて確認項目と残存リスクを表示する', async ({ page }) => {
    await page.goto('/#/review/ai');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('AI・LLM システム向け設計レビュー');
    await expect(page.getByRole('heading', { name: /チェックリスト/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /残存リスクの比較/ })).toBeVisible();
    await page.getByLabel('RAG（検索拡張生成）').first().selectOption('yes');
    await expect(page.getByText(/RAG とベクトルDBの信頼境界/).first()).toBeVisible();
    await page.getByLabel('監査ログ').nth(1).selectOption('no');
    await page.getByLabel('監査ログ').first().selectOption('yes');
    await expect(page.getByText(/監査ログが追加されました/).first()).toBeVisible();
    await page.goto('/');
    const root = new URL(page.url()).pathname;
    await page.goto(`${root}en/#/review/ai`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('AI and LLM design review and residual risk comparison');
    await expect(page.getByText(/Model hosting and trust boundary/).first()).toBeVisible();
  });
});

test('CVE 参照は CWE で絞り込め、教材へ移動できる', async ({ page }) => {
  await page.goto('/#/cves');
  await expect(page.getByRole('heading', { level: 1, name: /CVE・CWE — 脆弱性と教材の相互参照/ })).toBeVisible();
  await page.getByLabel('CVE ID・製品・CWE・教材で検索').fill('CWE-89');
  await expect(page.getByRole('heading', { level: 3, name: /CVE-2023-34362/ })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: /CVE-2024-3094/ })).toHaveCount(0);
  expect(await page.locator('.lesson').count()).toBe(0);
  expect(await seriousViolations(page)).toEqual([]);
});

test('事故ケーススタディは開始直後に問題へ進め、回答に根拠が出る', async ({ page }) => {
  await page.goto('/#/cases/quiz');
  await page.getByRole('button', { name: '1 問目から始める' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toContainText('最初に確認するのは');
  await page.getByRole('button', { name: /誰がそのファイルを読める設定/ }).click();
  await expect(page.getByText('正しい', { exact: true })).toBeVisible();
  await expect(page.getByText(/根拠:/)).toBeVisible();
  await page.getByRole('button', { name: '次の問題' }).click();
  await expect(page.getByText('2 / 15 問')).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});
test('言語別セキュア実装例はテーマと言語を切り替え、状態と出典を表示する', async ({ page }) => {
  await page.goto('/#/practice/languages');
  await expect(page.getByRole('heading', { level: 1, name: '言語別セキュア実装例' })).toBeVisible();
  await page.getByRole('radio', { name: /SSRF を防ぐ/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /SSRF を防ぐ/ })).toBeVisible();
  await page.getByRole('radio', { name: 'Python' }).click();
  await expect(page.getByText('実行テスト済み')).toBeVisible();
  await expect(page.getByText(/urlparse/).first()).toBeVisible();
  await page.getByRole('radio', { name: 'Go' }).click();
  await expect(page.getByText('コンパイル確認済み')).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  await page.goto('/');
  const root = new URL(page.url()).pathname;
  await page.goto(`${root}en/#/practice/languages`);
  await expect(page.getByRole('heading', { level: 1, name: 'Secure examples by language' })).toBeVisible();
  await page.getByRole('radio', { name: 'Java' }).click();
  await expect(page.getByText('Not run (excerpt)')).toBeVisible();
});

test('レイヤー別セキュリティ構成は構成を切り替え、層・判断問題・公式資料を表示する', async ({ page }) => {
  await page.goto('/#/practice/layers');
  await expect(page.getByRole('heading', { level: 1, name: 'レイヤー別セキュリティ構成' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Web / API の多層構成' })).toBeVisible();
  await expect(page.locator('#layer-web-browser')).toBeVisible();
  await expect(page.getByText('根本対策').first()).toBeVisible();
  await page.getByRole('radio', { name: 'AI' }).click();
  await expect(page).toHaveURL(/arch=ai/);
  await expect(page.getByRole('heading', { level: 3, name: 'AI エージェントの構成' })).toBeVisible();
  await expect(page.locator('#layer-ai-mcp')).toBeVisible();
  await expect(page.getByText('MCP 実装の混乱した代理人').first()).toBeVisible();
  await page.getByRole('radio', { name: 'クラウド' }).click();
  await expect(page.getByRole('heading', { level: 3, name: 'クラウドのマルチアカウント構成' })).toBeVisible();
  const firstQuestion = page.locator('section[aria-labelledby="layer-quiz"] fieldset').first();
  await firstQuestion.getByRole('radio').first().check();
  await expect(page.getByText(/回答済み 1 \/ /)).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});

