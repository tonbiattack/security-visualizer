import { expect, test, type Page } from '@playwright/test';

/** 配信ルート（ローカルは / 、GitHub Actions は /security-visualizer/）。 */
async function siteRoot(page: Page): Promise<string> {
  await page.goto('/');
  return new URL(page.url()).pathname;
}

test.describe('教材の関連図', () => {
  test('ナビから開き、教材を選んで近傍と推奨順序を見て教材へ移動できる', async ({ page }) => {
    await page.goto('./');
    await page.locator('.site-nav').getByRole('link', { name: '関連図' }).click();
    await expect(page.getByRole('heading', { level: 1, name: '教材の関連図' })).toBeVisible();
    expect(await page.locator('.graph-overview__item').count()).toBeGreaterThan(0);

    await page.getByRole('combobox', { name: '表示する教材' }).selectOption('jwt');
    await expect(page.getByRole('heading', { level: 2, name: /JWT.*のつながり/ })).toBeVisible();
    await expect(page.locator('.graph-focus__open')).toHaveAttribute('href', /\/lessons\/jwt$/);

    const order = page.locator('.graph-order');
    await expect(order.locator('li').last()).toHaveClass(/is-current/);
    await expect(order.locator('a').first()).toHaveAttribute('href', /\/lessons\/http-tls$/);

    const [lesson] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('.graph-focus__open').click(),
    ]);
    await expect(lesson).toHaveURL(/#\/lessons\/jwt$/);
    await expect(lesson.getByRole('heading', { level: 1 })).toContainText('JWT');
  });

  test('カテゴリで絞り込み、URL のクエリから同じ状態を復元できる', async ({ page }) => {
    await page.goto('./#/graph');
    const chips = page.getByRole('group', { name: 'カテゴリで絞り込み' });
    await chips.getByRole('button', { name: '認証と認可' }).click();
    const select = page.getByRole('combobox', { name: '表示する教材' });
    await expect.poll(async () => (await select.locator('option').allTextContents()).length).toBeLessThan(43);
    const options = await select.locator('option').allTextContents();
    expect(options.length).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: '認証と認可' })).toHaveAttribute('aria-pressed', 'true');

    await select.selectOption('jwt');
    await page.reload();
    await expect(page.getByRole('combobox', { name: '表示する教材' })).toHaveValue('jwt');
    await expect(page.getByRole('heading', { level: 2, name: /JWT.*のつながり/ })).toBeVisible();

    // 一覧の代替導線（キーボードでフォーカスできる教材リンク）から別の教材を選べる
    const other = page.locator('.graph-neighbors__group a').first();
    await other.focus();
    await expect(other).toBeFocused();
    const [lesson] = await Promise.all([page.waitForEvent('popup'), page.keyboard.press('Enter')]);
    await expect(lesson).toHaveURL(/#\/lessons\//);
  });

  test('英語表示では英語のラベルと教材名で表示される', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}en/#/graph?lesson=jwt`);
    await expect(page.getByRole('heading', { level: 1, name: 'Lesson graph' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Lesson to show' })).toHaveValue('jwt');
    await expect(page.getByRole('heading', { level: 2, name: /^Connections of/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Open the lesson/ })).toHaveAttribute('href', /\/lessons\/jwt$/);
    await expect(page.getByRole('heading', { level: 3, name: 'Suggested order' })).toBeVisible();
  });
});
