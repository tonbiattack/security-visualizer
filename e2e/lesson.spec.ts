import { expect, test } from '@playwright/test';

test.describe('教材ページ', () => {
  test('カードから教材を開き、段階別の深掘りを含むセクションを表示する', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /OAuth 2.0 と PKCE/ }).click();
    await expect(page).toHaveURL(/#\/lessons\/oauth-pkce$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('OAuth 2.0 と PKCE');
    for (const label of ['概要', '発生条件と被害', '仕組みの図解', '対策前後の比較', 'コードで比べる', '限界と注意', '深掘り', '参考資料']) {
      await expect(page.getByRole('heading', { level: 2, name: new RegExp(label) })).toBeVisible();
    }
  });

  test('深掘りは段階的に開けて、用語集と次の教材へ移動できる', async ({ page }) => {
    await page.goto('/#/lessons/sql-injection');
    const section = page.locator('#deepdive');
    await expect(section.getByRole('heading', { level: 2, name: /深掘り/ })).toBeVisible();
    const details = section.locator('details');
    await expect(details.first()).not.toHaveAttribute('open', '');
    await details.first().locator('summary').click();
    await expect(details.first()).toHaveAttribute('open', '');
    await expect(details.first()).toContainText('入門');
    const [glossary] = await Promise.all([
      page.waitForEvent('popup'),
      section.getByRole('link', { name: 'SQL インジェクション' }).first().click(),
    ]);
    await expect(glossary).toHaveURL(/#\/glossary#term-sql-injection-SQL/);
    await expect(glossary.locator('[id="term-sql-injection-SQL インジェクション"]')).toBeInViewport();
  });

  test('深掘りを持たない教材では節と目次項目を出さない', async ({ page }) => {
    await page.goto('/#/lessons/jwt');
    await expect(page.locator('#deepdive')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'この教材の目次' }).getByRole('button', { name: /深掘り/ })).toHaveCount(0);
    await expect(page.locator('#references .section-title__no')).toHaveText('07');
  });

  test('目次を押してもルートが変わらず、該当セクションへ移動する', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    const url = page.url();
    await page
      .getByRole('navigation', { name: 'この教材の目次' })
      .getByRole('button', { name: /コードで比べる/ })
      .click();
    await expect(page).toHaveURL(url);
    await expect
      .poll(
        () => page.locator('#code').evaluate((element) => element.getBoundingClientRect().top),
        { timeout: 5000 },
      )
      .toBeLessThan(200);
  });

  test('下へスクロールすると題材名が追従表示され、上部に戻ると消える', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    const bar = page.locator('.lesson-sticky');
    await expect(bar).toHaveCount(0);
    await page.locator('#limits').scrollIntoViewIfNeeded();
    await expect(bar).toBeVisible();
    await expect(bar).toContainText('クロスサイトスクリプティング（XSS）');
    const headerBottom = await page.locator('.site-header').evaluate((element) => element.getBoundingClientRect().bottom);
    const barTop = await bar.evaluate((element) => element.getBoundingClientRect().top);
    expect(Math.abs(barTop - headerBottom)).toBeLessThan(2);
    await page.evaluate(() => window.scrollTo({ top: 0 }));
    await expect(bar).toHaveCount(0);
  });

  test('図解をステップ実行できる', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    const flow = page.locator('.flow');
    await expect(flow.getByText('1 / 6')).toBeVisible();
    await flow.getByRole('button', { name: '次の手順' }).click();
    await expect(flow.getByText('2 / 6')).toBeVisible();
    await flow.getByRole('button', { name: 'リセット' }).click();
    await expect(flow.getByText('1 / 6')).toBeVisible();
  });

  test('図解の再生速度を選べ、別の教材へ移動しても維持される', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    const flow = page.locator('.flow');
    const speed = flow.getByRole('combobox', { name: '再生速度' });
    await expect(speed).toHaveValue('1');
    await speed.selectOption('2');
    await expect(speed).toHaveValue('2');

    await page.goto('/#/lessons/xss');
    await expect(page.locator('.flow').getByRole('combobox', { name: '再生速度' })).toHaveValue('2');

    await page.reload();
    await expect(page.locator('.flow').getByRole('combobox', { name: '再生速度' })).toHaveValue('2');
  });

  test('←→ キーで図解の手順を移動できる', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    const flow = page.locator('.flow');
    await expect(flow.getByText('1 / 6')).toBeVisible();
    await flow.click({ position: { x: 20, y: 20 } });
    await page.keyboard.press('ArrowRight');
    await expect(flow.getByText('2 / 6')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(flow.getByText('3 / 6')).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(flow.getByText('2 / 6')).toBeVisible();
  });

  test('前後の教材へ移動できる', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    const pager = page.getByRole('navigation', { name: '前後の教材' });
    await pager.getByRole('link', { name: /次の教材/ }).click();
    await expect(page).toHaveURL(/#\/lessons\/sql-injection$/);
  });

  test('←→ キーで前後の教材へ移動できる（図解の外）', async ({ page }) => {
    await page.goto('/#/lessons/http-tls');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('HTTP と HTTPS');
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#\/lessons\/crypto-encryption$/);

    await page.goto('/#/lessons/crypto-encryption');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('共通鍵暗号');
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/#\/lessons\/http-tls$/);
  });

  test('図解にフォーカスしているときは ←→ が教材移動ではなく手順移動になる', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    const flow = page.locator('.flow');
    await flow.focus();
    await page.keyboard.press('ArrowRight');
    await expect(flow.getByText('2 / 6')).toBeVisible();
    await expect(page).toHaveURL(/#\/lessons\/csrf$/);
  });

  test('図解の上にマウスを置いただけでは ←→ の教材移動を妨げない', async ({ page }) => {
    await page.goto('/#/lessons/csrf');
    await page.locator('.flow').hover();
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#\/lessons\/sql-injection$/);
  });
  test('参考資料は新しいタブで開く', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    const reference = page.locator('#references a').first();
    await expect(reference).toHaveAttribute('target', '_blank');
    await expect(reference).toHaveAttribute('rel', /noopener/);
    await expect(reference).toHaveAttribute('href', /^https:\/\//);
  });

  test('教材の URL をコピーできる', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/#/lessons/jwt');
    await page.getByRole('button', { name: 'この教材の URL をコピー' }).click();
    await expect(page.getByRole('button', { name: 'URL をコピーしました' })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe('https://tonbiattack.github.io/security-visualizer/lessons/jwt/');
  });

  test('新しい教材（オープンリダイレクト）のデモを操作できる', async ({ page }) => {
    await page.goto('/#/lessons/open-redirect');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('オープンリダイレクト');
    await expect(page.getByText(/外部サイトへ遷移します/)).toBeVisible();

    await page.getByRole('group', { name: '検証の方法' }).getByRole('radio', { name: 'URL 解析' }).check();
    await expect(page.getByText(/外部への遷移を拒否しました/)).toBeVisible();
  });

  test('教材から関連する実在事故の個別ケースへ移動できる', async ({ page }) => {
    await page.goto('/#/lessons/defense-in-depth');
    const section = page.locator('#incidents');
    await expect(section.getByRole('heading', { level: 2, name: /関連する実在事故/ })).toBeVisible();
    await expect(
      section.getByRole('heading', { level: 3, name: 'サントリーホールディングス株式会社' }),
    ).toBeVisible();
    await expect(section.getByText('一般的な学習上の関連').first()).toBeVisible();
    const link = section.getByRole('link', { name: '個別ケース: /cases?case=suntory-cloud-files' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);

    const [cases] = await Promise.all([page.waitForEvent('popup'), link.click()]);
    await expect(cases).toHaveURL(/#\/cases\?case=suntory-cloud-files/);
    const card = cases.locator('#incident-suntory-cloud-files');
    await expect(card).toBeVisible();
    await expect(card).toBeFocused();
  });

  test('予測チェックで結果を予測し、条件をデモに適用してリセットできる', async ({ page }) => {
    await page.goto('/#/lessons/sql-injection');
    const check = page.getByTestId('prediction-check');
    await expect(check).toBeVisible();
    await expect(check.getByRole('button', { name: '予測を確認する' })).toBeDisabled();
    await check.getByLabel('非公開の文書を含む全件が返る').check();
    await check.getByRole('button', { name: '予測を確認する' }).click();
    await expect(check.getByRole('status')).toContainText('予測どおり');
    await check.getByRole('button', { name: 'この条件をデモに設定' }).click();
    await expect(check.getByRole('status')).toContainText('デモの条件をこのシナリオに合わせました');
    await page.getByRole('button', { name: 'デモの条件をリセット' }).click();
    await expect(check.getByRole('status')).toContainText('まず、予測する結果を1つ選んでください。');
  });
});