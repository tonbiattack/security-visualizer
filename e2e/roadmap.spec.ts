import { expect, test } from '@playwright/test';

test.describe('learning roadmap', () => {
  test('opens from the header and keeps progress across reloads', async ({ page }) => {
    await page.goto('./');
    await page.locator('.site-nav').getByRole('link', { name: 'ロードマップ' }).click();
    await expect(page.getByRole('heading', { level: 1, name: '学習ロードマップ' })).toBeVisible();

    const first = page.locator('.roadmap-item').first();
    const group = first.getByRole('group');
    await group.getByRole('button', { name: '完了' }).click();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');

    await page.reload();
    await expect(page.locator('.roadmap-item').first().getByRole('group').getByRole('button', { name: '完了' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  });

  test('switches routes with the chips and records the route in the URL', async ({ page }) => {
    await page.goto('./#/roadmap');
    const chips = page.getByRole('group', { name: 'ルート' });
    await chips.getByRole('button').nth(1).click();
    await expect(page).toHaveURL(/route=/);
    const active = chips.locator('.chip.is-active');
    await expect(active).toHaveAttribute('aria-pressed', 'true');
    await expect(active).toHaveText('攻撃の流れで');
    await expect(page.locator('.roadmap-route__head h2')).toHaveText(await active.innerText());
  });

  test('resets progress only after the second click', async ({ page }) => {
    await page.goto('./#/roadmap');
    const first = page.locator('.roadmap-item').first();
    await first.getByRole('group').getByRole('button', { name: '学習中' }).click();
    await page.getByRole('button', { name: '進捗をリセット' }).click();
    await page.getByRole('button', { name: 'もう一度押すとリセット' }).click();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    await expect(first.getByRole('group').getByRole('button', { name: '未着手' })).toHaveAttribute('aria-pressed', 'true');
  });
});

  test('教材を開いただけで学習中になり、ロードマップに反映される', async ({ page }) => {
    await page.goto('./#/lessons/xss');
    await expect(page.getByRole('button', { name: '学習中' })).toHaveAttribute('aria-pressed', 'true');

    await page.goto('./#/roadmap');
    const item = page.locator('.roadmap-item').filter({ hasText: 'クロスサイトスクリプティング' }).first();
    await expect(item.getByRole('group').getByRole('button', { name: '学習中' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(/学習中 1/)).toBeVisible();
  });
