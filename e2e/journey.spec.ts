import { expect, test } from '@playwright/test';

// 実務の想定: 診断指摘を検索 → 教材で理解 → リスク判定で優先度を確認する。
// 架空の指摘だけを使い、実在の報告書や機密情報は扱わない。

test('診断指摘から教材、リスク判定へ進める', async ({ page }) => {
  await page.goto('/#/findings?q=CWE-614');
  await expect(page.getByRole('status')).toHaveText('1 件 「CWE-614」');
  await expect(page.getByRole('heading', { name: 'Secure 属性のない Cookie' })).toBeVisible();

  const [lesson] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: /原因と対策を確認する/ }).click(),
  ]);
  await expect(lesson).toHaveURL(/#\/lessons\/cookie-attributes$/);
  await expect(lesson.getByRole('heading', { level: 1 })).toContainText('Cookie の属性');
  await lesson.close();

  await expect(page.getByRole('status')).toHaveText('1 件 「CWE-614」');

  const [risk] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: /リスク判定で確認する/ }).click(),
  ]);
  await expect(risk).toHaveURL(/#\/risk\?topic=cookie-flags$/);
  await expect(risk.getByRole('tab', { name: 'Cookie' })).toHaveAttribute('aria-selected', 'true');
  await expect(risk.getByText(/要追加調査/)).toBeVisible();
});

test('直リンクと戻る操作でテーマと検索語が保たれる', async ({ page }) => {
  await page.goto('/#/risk?topic=sql-injection');
  await expect(page.getByRole('tab', { name: 'SQLi' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { level: 2 })).toContainText('SQL');

  await page.goto('/#/findings?q=CWE-89');
  const [risk] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: /リスク判定で確認する/ }).click(),
  ]);
  await expect(risk.getByRole('tab', { name: 'SQLi' })).toHaveAttribute('aria-selected', 'true');
  await risk.close();
  await expect(page.getByRole('status')).toHaveText('1 件 「CWE-89」');
});

test('キーボードだけで検索して教材を開ける', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: /キーワード検索/ });
  await expect(search).toBeVisible();
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await page.keyboard.type('トラバーサル');
  await expect(search).toHaveValue('トラバーサル');

  const link = page.getByRole('link', { name: /ディレクトリトラバーサル/ }).first();
  await expect(link).toHaveAttribute('href', '#/lessons/directory-traversal');
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/lessons\/directory-traversal$/);
});

test('モバイルとダークモードでも一連の導線が使える', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/findings?q=CWE-22');
  await expect(page.getByRole('status')).toHaveText('1 件 「CWE-22」');

  await page.getByRole('button', { name: 'ダーク' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const [lesson] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: /原因と対策を確認する/ }).click(),
  ]);
  await expect(lesson.getByRole('heading', { level: 1 })).toContainText('ディレクトリトラバーサル');
  await lesson.close();

  const [risk] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: /リスク判定で確認する/ }).click(),
  ]);
  await expect(risk.getByRole('tab', { name: 'パス' })).toHaveAttribute('aria-selected', 'true');
  await risk.close();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('未収録の教材は案内を表示する', async ({ page }) => {
  await page.goto('/#/lessons/not-a-lesson');
  await expect(page.getByText('教材が見つかりません')).toBeVisible();
  await expect(page.getByRole('link', { name: '教材一覧へ戻る' })).toBeVisible();
});

