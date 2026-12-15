import { expect, test } from '@playwright/test';

test.describe('設計レビューと比較', () => {
  test('設計レビューで条件を変えるとチェック項目が変わる', async ({ page }) => {
    await page.goto('/#/review');
    await expect(page.getByRole('heading', { level: 1, name: '設計レビューチェックリスト' })).toBeVisible();
    await expect(page.getByText(/不明のまま残っている条件/)).toBeVisible();
    const before = await page.getByText(/チェックリスト（\d+ 項目）/).textContent();
    await page.getByLabel('誰から到達できるか').selectOption('local');
    const after = await page.getByText(/チェックリスト（\d+ 項目）/).textContent();
    expect(after).not.toBe(before);
    await expect(page.getByText(/正式な診断や対応免除の代わりではありません/).first()).toHaveCount(1);
  });

  test('Before / After の比較で WAF だけを根本解消にしない', async ({ page }) => {
    await page.goto('/#/compare');
    await expect(page.getByRole('heading', { level: 1, name: 'Before / After 残存リスク比較' })).toBeVisible();
    await page.locator('.defense-option', { hasText: 'アプリ・設定の修正' }).last().locator('input').uncheck();
    await page.locator('.defense-option', { hasText: 'WAF' }).last().locator('input').check();
    const sqlItem = page.locator('.compare-item', { hasText: 'SQL インジェクション' });
    await expect(sqlItem.getByText('検知のみ（原因は残る）')).toBeVisible();
    await expect(page.getByText('根本原因の解消').first()).toBeVisible();
  });

  test('構成図ビルダーで要素を追加し共有 URL を作れる', async ({ page }) => {
    await page.goto('/#/build');
    await expect(page.getByRole('heading', { level: 1, name: '構成図ビルダー' })).toBeVisible();
    await page.getByRole('button', { name: '外部サービス を追加' }).click();
    await expect(page.locator('.flow__label', { hasText: '外部サービス' })).toBeVisible();
    await page.getByRole('button', { name: '共有 URL を作る' }).click();
    await expect(page.getByText(/共有 URL:/)).toBeVisible();
  });
});

test.describe('事故ケースとクイズ', () => {
  test('事故ケースは確認できたことと不明を分けて表示する', async ({ page }) => {
    await page.goto('/#/cases');
    await expect(page.getByRole('heading', { level: 1, name: /事故ケース/ })).toBeVisible();
    await expect(page.getByText(/実在事例/).first()).toBeVisible();
    await expect(page.getByText('不明なこと').first()).toBeVisible();
    await expect(page.getByText('確認できたこと').first()).toBeVisible();
  });

  test('クイズは全問回答まで採点できない', async ({ page }) => {
    await page.goto('/#/quiz');
    await expect(page.getByRole('heading', { level: 1, name: /実務クイズ/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'すべて選ぶと採点できます' })).toBeDisabled();
    await expect(page.getByRole('radio')).toHaveCount(120);
  });

  test('固定クイズは 30 問で、採点後に根拠・誤解の理由・関連教材を示す', async ({ page }) => {
    await page.goto('/#/quiz');
    await expect(page.getByText(/よくある状況を 30 問/)).toBeVisible();
    await expect(page.getByTestId('quiz-item')).toHaveCount(30);
    for (let i = 1; i <= 30; i += 1) {
      await page.locator(`input[name="fixed-q${i}"]`).first().check({ force: true });
    }
    await page.getByRole('button', { name: '採点する' }).click();
    await expect(page.getByRole('status')).toContainText('30 問中');
    await expect(page.locator('.quiz__basis')).toHaveCount(18);
    await expect(page.locator('.quiz__related a')).toHaveCount(30);
    await expect(page.locator('.quiz__meta')).toHaveCount(1);
    await expect(page.locator('.quiz__notes li').first()).toBeVisible();
  });
});

test.describe('表示言語', () => {
  test('英語表示に切り替えるとホーム・教材・実務ページが英語になり、再読み込みでも保つ', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'JP' }).click();
    await expect(page.getByRole('link', { name: 'Practice', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Explore lessons' })).toBeVisible();
    await expect(page.getByText('HTTP and HTTPS — encrypting the wire')).toBeVisible();

    await page.goto('/#/lessons/xss');
    await expect(
      page.getByRole('heading', { level: 1, name: /Cross-site scripting \(XSS\)/ }),
    ).toBeVisible();
    await expect(page.getByText(/XSS is a vulnerability where user input is interpreted as code/)).toBeVisible();
    await expect(page.getByText(/still in Japanese while translation is in progress/)).toHaveCount(0);

    await page.goto('/#/lessons/jwt');
    await expect(
      page.getByRole('heading', { level: 1, name: /JWT — a readable token/ }),
    ).toBeVisible();
    await expect(page.getByText(/The payload is not encrypted; it is only Base64URL-encoded/)).toBeVisible();
    await expect(page.getByText(/still in Japanese while translation is in progress/)).toHaveCount(0);

    await page.reload();
    await page.goto('/#/practice');
    await expect(page.getByRole('link', { name: 'Design review', exact: true })).toBeVisible();
    await expect(page.getByText('Architecture simulator')).toBeVisible();

    await page.goto('/#/review');
    await expect(page.getByRole('heading', { level: 1, name: 'Design review checklist' })).toBeVisible();
    await expect(page.getByText(/Your input stays in the browser and is never sent/)).toBeVisible();
    await expect(page.getByText('Suggested owner').first()).toBeVisible();

    await page.goto('/#/compare');
    await expect(page.getByRole('heading', { level: 1, name: 'Before / after residual risk' })).toBeVisible();
    await expect(page.getByText('The two states to compare')).toBeVisible();
    await expect(page.getByText('Root cause removed').first()).toBeVisible();
  });
});

