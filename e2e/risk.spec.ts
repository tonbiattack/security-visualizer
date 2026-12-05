import { expect, test } from '@playwright/test';

test.describe('リスク判定', () => {
  test('トップからリスク判定へ移動できる', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /構成から優先度を整理する/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('まず何を直すか');
    await expect(page.getByText(/要追加調査/)).toBeVisible();
  });

  test('CSRF の回答に応じて優先度が変わる', async ({ page }) => {
    await page.goto('/#/risk');
    await page.getByRole('tab', { name: 'CSRF' }).click();

    const how = (group: string) => page.getByRole('group', { name: group });
    await how('状態を変える操作がありますか').getByRole('radio', { name: 'はい' }).check();
    await how('Cookie で認証していますか').getByRole('radio', { name: 'はい' }).check();
    await how('CSRF トークンを検証していますか').getByRole('radio', { name: 'いいえ' }).check();
    await how('SameSite か Origin 検証の対策がありますか').getByRole('radio', { name: 'いいえ' }).check();

    await expect(page.getByText(/優先的に修正 — 他サイトから状態変更/)).toBeVisible();
    await expect(page.getByRole('link', { name: /CSRF と対策/ })).toBeVisible();
  });

  test('社内網を選んでもリスクを下げない前提を示す', async ({ page }) => {
    await page.goto('/#/risk');
    await page.getByRole('group', { name: 'この機能の公開範囲' }).getByRole('radio', { name: '社内網' }).check();
    await expect(page.getByText(/社内網は安全な場所とみなさず/)).toBeVisible();
  });

  test('リセットで未回答に戻る', async ({ page }) => {
    await page.goto('/#/risk');
    await page.getByRole('tab', { name: 'CSP' }).click();
    const group = page.getByRole('group', { name: 'CSP ヘッダーを返していますか' });
    await group.getByRole('radio', { name: 'はい' }).check();
    await page.getByRole('button', { name: 'このテーマの回答をリセット' }).click();
    await expect(group.getByRole('radio', { name: '不明' })).toBeChecked();
  });

  test('SQLi は入力の到達とプレースホルダで優先度が変わる', async ({ page }) => {
    await page.goto('/#/risk');
    await page.getByRole('tab', { name: 'SQLi' }).click();

    const how = (group: string) => page.getByRole('group', { name: group });
    await how('外部からの入力が SQL の組み立てに届きますか').getByRole('radio', { name: 'はい' }).check();
    await how('値の埋め込みにプレースホルダを使っていますか').getByRole('radio', { name: 'いいえ' }).check();
    await how('アプリが使う DB アカウントの権限').getByRole('radio', { name: '更新・削除も可' }).check();
    await how('WAF や監視がありますか').getByRole('radio', { name: 'はい' }).check();

    await expect(page.getByText(/優先的に修正 — 入力が SQL の構文として/)).toBeVisible();
    await expect(page.getByText(/WAF や監視は既知のパターン/)).toBeVisible();
  });
});
