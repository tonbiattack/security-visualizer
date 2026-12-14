import { expect, test } from '@playwright/test';

test.describe('対策前後の比較デモ', () => {
  test('XSS: エスケープの有無で出力の解釈が変わる', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    const demo = page.locator('#demo');
    await demo.locator('#xss-input').fill('<img src=x onerror=alert(1)>');
    await expect(demo.getByText('危険な出力', { exact: true })).toBeVisible();

    await demo.getByRole('checkbox', { name: /文脈に応じてエスケープする/ }).check();
    await expect(demo.getByText('安全側の出力', { exact: true })).toBeVisible();
    await expect(demo.locator('.result-box').last()).toContainText('&lt;img');
  });

  test('JWT: 改ざんすると署名検証に失敗する', async ({ page }) => {
    await page.goto('/#/lessons/jwt');
    const demo = page.locator('#demo');
    await expect(demo.getByText('検証を通った', { exact: true })).toBeVisible({ timeout: 10_000 });

    await demo.getByRole('checkbox', { name: /本文の role を admin に書き換える/ }).check();
    await expect(demo.locator('.verdict--bad')).toBeVisible();
    await expect(demo.getByText(/署名が一致しません/)).toBeVisible();
  });

  test('CSRF: トークン照合で攻撃が成立しなくなる', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    const demo = page.locator('#demo');
    await expect(demo.getByText('攻撃が成立する', { exact: true })).toBeVisible();

    await demo.getByRole('radio', { name: /CSRF トークン/ }).check();
    await expect(demo.getByText('攻撃は成立しない', { exact: true })).toBeVisible();
  });

  test('Cookie: SameSite=None と Secure の組み合わせを判定する', async ({ page }) => {
    await page.goto('/#/lessons/cookie-attributes');
    const demo = page.locator('#demo');
    await demo.getByRole('checkbox', { name: /^Secure/ }).uncheck();
    await demo.getByRole('radio', { name: /^None/ }).check();
    await expect(demo.getByText(/保存されませんでした/)).toBeVisible();
  });

  test('IDOR: 所有者チェックの有無で応答が変わる', async ({ page }) => {
    await page.goto('/#/lessons/session-idor');
    const demo = page.locator('#demo');
    await expect(demo.locator('.verdict--bad')).toBeVisible();
    await demo.getByRole('checkbox', { name: /所有者を確認する/ }).check();
    await expect(demo.locator('.verdict--warn')).toBeVisible();
    await expect(demo.getByText('拒否される', { exact: true })).toBeVisible();
  });

  test('MCP: 出所不明サーバーとトークン転送・外部送信の組み合わせを緊急と判定する', async ({ page }) => {
    await page.goto('/#/lessons/mcp-tool-security');
    const demo = page.locator('#demo');
    await expect(demo.locator('.verdict--bad')).toBeVisible();
    await demo.locator('#mcp-server').selectOption('docs');
    await demo.locator('#mcp-call').selectOption('search');
    await expect(demo.locator('.verdict--ok')).toBeVisible();
    await demo.locator('#mcp-server').selectOption('public');
    await demo.locator('#mcp-call').selectOption('summarize');
    await expect(demo.getByText(/緊急/)).toBeVisible();
  });
  test('Sandbox: ホスト権限の自動実行を危険と判定し、読み取り専用では実行不可と表示する', async ({ page }) => {
    await page.goto('/#/lessons/agent-sandbox');
    const demo = page.locator('#demo');
    await demo.locator('#sandbox-task').selectOption('test');
    await expect(demo.getByText(/承認なし/)).toBeVisible();
    await demo.locator('#sandbox-profile').selectOption('strict');
    await expect(demo.getByText(/実行できません/)).toBeVisible();
    await demo.locator('#sandbox-task').selectOption('summarize');
    await expect(demo.locator('.verdict--ok')).toBeVisible();
  });
});