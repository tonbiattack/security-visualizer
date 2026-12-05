import { expect, test } from '@playwright/test';

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 3,
});

test.describe('モバイル表示', () => {
  test('トップページが横にはみ出さない', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(21);
  });

  test('カードから教材を開き、本文が読める', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /クロスサイトスクリプティング/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('クロスサイトスクリプティング');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('目次はモバイルでは隠れ、本文が全幅になる', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    await expect(page.locator('.toc')).toBeHidden();
  });

  test('リスク判定の 12 タブが折り返し、横にはみ出さない', async ({ page }) => {
    await page.goto('/#/risk');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await page.getByRole('tab', { name: 'SQLi' }).tap();
    await expect(page.getByRole('heading', { level: 2 })).toContainText('SQL インジェクション');
  });

  test('タップでデモを操作できる', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    const demo = page.locator('#demo');
    await demo.getByRole('checkbox', { name: /文脈に応じてエスケープする/ }).tap();
    await expect(demo.getByText('安全側の出力', { exact: true })).toBeVisible();
  });
});

