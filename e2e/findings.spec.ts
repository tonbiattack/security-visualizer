import { expect, test } from '@playwright/test';

test.describe('診断の指摘からの逆引き', () => {
  test('トップから逆引きページへ移動できる', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /診断の指摘から探す/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('診断の指摘から');
    await expect(page.getByRole('status')).toContainText('25 件');
  });

  test('CWE 番号で検索し、教材へ遷移できる', async ({ page }) => {
    await page.goto('/#/findings');
    await page.getByRole('searchbox', { name: /指摘名・別名・CWE/ }).fill('CWE-79');
    await expect(page.getByRole('status')).toContainText('1 件');
    await expect(page.getByRole('heading', { name: /クロスサイトスクリプティング/ })).toBeVisible();
    const [lesson] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: /原因と対策を確認する/ }).click(),
    ]);
    await expect(lesson).toHaveURL(/#\/lessons\/xss/);
    await expect(lesson.getByRole('heading', { level: 1 })).toContainText('XSS');
  });

  test('新しい指摘（CWE-22）からトラバーサル教材へ遷移できる', async ({ page }) => {
    await page.goto('/#/findings');
    await page.getByRole('searchbox', { name: /指摘名・別名・CWE/ }).fill('CWE-22');
    await expect(page.getByRole('status')).toContainText('1 件');
    const [lesson] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name: /原因と対策を確認する/ }).click(),
    ]);
    await expect(lesson).toHaveURL(/#\/lessons\/directory-traversal/);
  });

  test('該当が無いときは一覧への導線を出す', async ({ page }) => {
    await page.goto('/#/findings');
    await page.getByRole('searchbox', { name: /指摘名・別名・CWE/ }).fill('zzzz-not-a-finding');
    await expect(page.getByText('該当する指摘が見つかりません。')).toBeVisible();
    await page.getByRole('link', { name: '教材一覧へ' }).click();
    await expect(page.getByRole('link', { name: /教材を開く/ })).toHaveCount(43);
  });
});


