import { expect, test } from '@playwright/test';

test.describe('用語集', () => {
  test('ナビから開き、用語を検索して教材へ移動できる', async ({ page }) => {
    await page.goto('./');
    await page.locator('.site-nav').getByRole('link', { name: '用語集' }).click();
    await expect(page.getByRole('heading', { level: 1, name: /教材の言葉を/ })).toBeVisible();
    await expect(page.getByRole('status')).toContainText('語');

    await page.getByRole('searchbox').fill('JWT');
    await expect(page.getByRole('status')).toContainText('1 語');
    await expect(page.getByRole('heading', { level: 2, name: 'JWT' })).toBeVisible();
    await page.locator('.glossary__lesson').first().click();
    await expect(page).toHaveURL(/#\/lessons\/jwt$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('JWT');
  });

  test('英語表示では英語の用語で引ける', async ({ page }) => {
    await page.goto('./en/#/glossary');
    await expect(page.getByRole('heading', { level: 1, name: /Look up the words/ })).toBeVisible();
    await page.getByRole('searchbox').fill('clickjacking');
    await expect(page.getByRole('heading', { level: 2, name: 'Clickjacking' })).toBeVisible();
  });
});