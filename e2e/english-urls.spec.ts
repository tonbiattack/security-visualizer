import { expect, test, type Page } from '@playwright/test';

/** 配信ルート（ローカルは / 、GitHub Actions は /security-visualizer/）。 */
async function siteRoot(page: Page): Promise<string> {
  await page.goto('/');
  return new URL(page.url()).pathname;
}

test.describe('言語別 URL', () => {
  test('英語の入口は html lang とパスが英語になり、切り替えると同じ画面のまま日本語に戻る', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}en/`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: /Understand the mechanism/ })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(`${root}en/`);

    await page.locator('.lang-switch').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('仕組みが分かると');
    expect(new URL(page.url()).pathname).toBe(root);
  });

  test('英語の教材 URL は直接開けて、再読み込みしても英語のまま', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}en/#/lessons/http-tls`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('HTTP and HTTPS');
    await expect(page.getByText(/plain ?text/i).first()).toBeVisible();

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('HTTP and HTTPS');
  });

  test('言語を切り替えても同じ教材にとどまる', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}#/lessons/csrf`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await page.locator('.lang-switch').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Cross-site request forgery');
    expect(new URL(page.url()).pathname).toBe(`${root}en/`);
    expect(new URL(page.url()).hash).toBe('#/lessons/csrf');
  });
});
