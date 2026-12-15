import { expect, test } from '@playwright/test';

test.describe('教材一覧', () => {
  test('ヒーローと 43 本のカードを表示する', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('対策は選べる');
    await expect(page.getByText('43 件')).toBeVisible();
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(43);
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
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(5);
  });

  test('検索結果が無いときは空の状態を出す', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('searchbox', { name: /キーワード検索/ }).fill('zzzz');
    await expect(page.getByText('該当する教材がありません。')).toBeVisible();
    await page.getByRole('button', { name: '条件をリセット' }).click();
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(43);
  });

  test('テーマを切り替えられる', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'ダーク', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'ライト', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});


test.describe('難易度と入門ガイド（#82）', () => {
  test('難易度で絞り込め、URL に残る', async ({ page }) => {
    await page.goto('/');
    const levels = page.getByRole('group', { name: '難易度' });
    await levels.getByRole('button', { name: '入門', exact: true }).click();
    expect(page.url()).toContain('level=intro');
    const cards = page.getByRole('link', { name: /教材を開く/ });
    await expect(cards.first()).toBeVisible();
    // 絞り込みの再描画を待ってから件数を数える（URL は先に変わる）。
    await expect.poll(async () => cards.count()).toBeLessThan(43);
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    await expect(page.getByText(`${count} 件`)).toBeVisible();
  });

  test('入門教材の冒頭に、ひとこと・用語・デモ前後の案内を出す', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    const guide = page.getByRole('complementary', { name: '読み始める前に' });
    await expect(guide).toBeVisible();
    await expect(guide.getByText('ひとことでいうと')).toBeVisible();
    await expect(guide.getByText('エスケープ（エンコード）')).toBeVisible();
    await expect(page.getByText(/まず、同じ入力でも「どこに埋め込むか」で意味が変わる/)).toBeVisible();
    await expect(page.getByText(/出力先ごとに結果を見比べ/)).toBeVisible();
  });

  test('標準教材には入門ガイドを出さない', async ({ page }) => {
    await page.goto('/#/lessons/http-tls');
    await expect(page.getByRole('complementary', { name: '読み始める前に' })).toHaveCount(0);
    await expect(page.locator('.lesson__meta')).toContainText('標準');
  });
});
