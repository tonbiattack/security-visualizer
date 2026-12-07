import { expect, test } from '@playwright/test';

test.describe('教材一覧', () => {
  test('ヒーローと 21 本のカードを表示する', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('対策は選べる');
    await expect(page.getByText('21 件')).toBeVisible();
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(21);
  });

  test('キーワードで絞り込める', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('searchbox', { name: /キーワード検索/ }).fill('SSRF');
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(1);
    await expect(page.getByText('1 件')).toBeVisible();
  });

  test('カテゴリで絞り込める', async ({ page }) => {
    await page.goto('/');
    const chips = page.getByRole('group', { name: 'カテゴリで絞り込む' });
    await chips.getByRole('button', { name: '認証', exact: true }).click();
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(4);
  });

  test('検索結果が無いときは空の状態を出す', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('searchbox', { name: /キーワード検索/ }).fill('zzzz');
    await expect(page.getByText('該当する教材がありません。')).toBeVisible();
    await page.getByRole('button', { name: '条件をリセット' }).click();
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(21);
  });

  test('テーマを切り替えられる', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'ダーク', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'ライト', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

