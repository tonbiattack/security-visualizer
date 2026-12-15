import { expect, test, type Page } from '@playwright/test';

/** 配信ルート（ローカルは / 、GitHub Actions は /security-visualizer/）。 */
async function siteRoot(page: Page): Promise<string> {
  await page.goto('/');
  return new URL(page.url()).pathname;
}

test.describe('習熟度マップ', () => {
  test('ナビから開き、カテゴリと未学習教材・クイズへの導線を表示する', async ({ page }) => {
    await page.goto('./');
    await page.locator('.site-nav').getByRole('link', { name: '習熟度' }).click();
    await expect(page.getByRole('heading', { level: 1, name: '習熟度マップ' })).toBeVisible();
    await expect(page.locator('.mastery-card')).toHaveCount(6);
    await expect(page.getByText(/クイズの履歴がまだありません/)).toBeVisible();
    await expect(page.locator('.mastery-card__unstarted a').first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'クイズを開く' })).toHaveAttribute('href', /\/quiz$/);

    await page.getByRole('button', { name: '教材の進捗をリセット' }).click();
    await expect(page.getByRole('button', { name: 'もう一度押すとリセット' })).toBeVisible();
  });

  test('保存された進捗をカテゴリに反映し、未学習教材へ移動できる', async ({ page }) => {
    const root = await siteRoot(page);
    await page.evaluate(() => {
      localStorage.setItem('sv-progress', JSON.stringify({ xss: 'done' }));
    });
    await page.reload();
    await page.goto(`${root}#/mastery`);
    await expect(page.locator('.roadmap-summary__count strong')).toHaveText('1');
    const appsec = page.locator('.mastery-card').filter({ hasText: 'Web アプリの脆弱性' }).first();
    await expect(appsec.getByText(/完了 1 · /)).toBeVisible();
    await expect(appsec.locator('.mastery-card__unstarted a').first()).toBeVisible();
  });

  test('英語表示では英語の見出しと状態を出す', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}en/#/mastery`);
    await expect(page.getByRole('heading', { level: 1, name: 'Mastery map' })).toBeVisible();
    await expect(page.locator('.mastery-card').first()).toContainText('No quiz answers');
  });
});
