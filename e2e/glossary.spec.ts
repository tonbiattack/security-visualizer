import { expect, test, type Page } from '@playwright/test';

/** 配信ルート（ローカルは / 、GitHub Actions は /security-visualizer/）。 */
async function siteRoot(page: Page): Promise<string> {
  await page.goto('/');
  return new URL(page.url()).pathname;
}

test.describe('用語集', () => {
  test('ナビから開き、用語を検索して教材へ移動できる', async ({ page }) => {
    await page.goto('./');
    await page.locator('.site-nav').getByRole('link', { name: '用語集' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /教材の言葉を/ })).toBeVisible();
    await expect(page.getByRole('status')).toContainText('語');

    await page.getByRole('searchbox').fill('JWT');
    await expect(page.getByRole('status')).toContainText('1 語');
    await expect(page.getByRole('heading', { level: 2, name: 'JWT' })).toBeVisible();
    const [lesson] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('.glossary__lesson').first().click(),
    ]);
    await expect(lesson).toHaveURL(/#\/lessons\/jwt$/);
    await expect(lesson.getByRole('heading', { level: 1 })).toContainText('JWT');
  });

  test('英語表示では英語の用語で引ける', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}en/#/glossary`);
    await expect(page.getByRole('heading', { level: 1, name: /Look up the words/ })).toBeVisible();
    await page.getByRole('searchbox').fill('clickjacking');
    await expect(page.getByRole('heading', { level: 2, name: 'Clickjacking' })).toBeVisible();
  });
});