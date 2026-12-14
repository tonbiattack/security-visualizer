import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('ランダム生成クイズ', () => {
  test('seed から 10 問を生成し、回答して採点できる', async ({ page }) => {
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-random').click();
    await page.getByLabel('seed（任意）').fill('e2e-seed-1');
    await page.getByTestId('quiz-start').click();

    const items = page.getByTestId('quiz-item');
    await expect(items).toHaveCount(10);
    await expect(page.getByTestId('quiz-progress')).toContainText('0');

    for (let index = 0; index < 10; index += 1) {
      await items.nth(index).getByRole('radio').first().check();
    }
    await expect(page.getByTestId('quiz-progress')).toContainText('10');
    await page.getByTestId('quiz-finish').click();
    await expect(page.getByTestId('quiz-result')).toContainText('/ 10');
    await expect(page.getByTestId('quiz-result')).toContainText('カテゴリ別');
    const violations = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(
      violations.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical'),
    ).toEqual([]);
  });

  test('同じ seed の URL を開くと回答済みの状態が復元される', async ({ page }) => {
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-random').click();
    await page.getByLabel('seed（任意）').fill('e2e-share');
    await page.getByTestId('quiz-start').click();
    await page.getByTestId('quiz-item').first().getByRole('radio').nth(2).check();
    const seed = await page.locator('.quiz-session__seed code').innerText();
    await page.reload();
    await expect(page.getByTestId('quiz-item')).toHaveCount(10);
    await expect(page.locator('.quiz-session__seed code')).toHaveText(seed);
    const checked = page.getByTestId('quiz-item').first().locator('input:checked');
    await expect(checked).toHaveCount(1);
  });

  test('キーボードだけで選択肢を移動できる', async ({ page }) => {
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-random').click();
    await page.getByTestId('quiz-start').click();
    const first = page.getByTestId('quiz-item').first();
    await first.getByRole('radio').first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(first.getByRole('radio').nth(1)).toBeChecked();
  });

  test('モバイル幅でも開始・回答・採点ができる', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-random').click();
    await page.getByTestId('quiz-start').click();
    await expect(page.getByTestId('quiz-item')).toHaveCount(10);
    for (let index = 0; index < 10; index += 1) {
      await page.getByTestId('quiz-item').nth(index).getByRole('radio').nth(1).check();
    }
    await page.getByTestId('quiz-finish').click();
    await expect(page.getByTestId('quiz-result')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('履歴から同じ問題をやり直せる', async ({ page }) => {
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-random').click();
    await page.getByLabel('seed（任意）').fill('e2e-history');
    await page.getByTestId('quiz-start').click();
    for (let index = 0; index < 10; index += 1) {
      await page.getByTestId('quiz-item').nth(index).getByRole('radio').first().check();
    }
    await page.getByTestId('quiz-finish').click();
    await expect(page.getByTestId('quiz-result')).toBeVisible();

    await page.reload();
    await page.getByTestId('quiz-mode-random').click();
    const history = page.locator('.quiz-history__item').first();
    await expect(history).toContainText('/ 10');
    await history.getByRole('button', { name: '復元' }).click();
    await expect(page.getByTestId('quiz-item')).toHaveCount(10);
  });
  test('苦手分野の記録から復習できる', async ({ page }) => {
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-random').click();
    const chips = page.locator('.quiz-chip');
    const chipCount = await chips.count();
    for (let index = 0; index < chipCount; index += 1) {
      const chip = chips.nth(index);
      const isTls = (await chip.innerText()).includes('HTTPS / TLS');
      const checked = await chip.getByRole('checkbox').isChecked();
      if (checked !== isTls) await chip.click();
    }

    for (let round = 0; round < 2; round += 1) {
      if (round === 0) await page.getByTestId('quiz-start').click();
      const total = await page.getByTestId('quiz-item').count();
      for (let index = 0; index < total; index += 1) {
        await page.getByTestId('quiz-item').nth(index).getByRole('radio').first().check();
      }
      await page.getByTestId('quiz-finish').click();
      await expect(page.getByTestId('quiz-result')).toBeVisible();
      if (round === 0) await page.getByRole('button', { name: '別の問題に挑戦' }).click();
    }

    await page.goto('/#/quiz');
    await page.reload();
    await page.getByTestId('quiz-mode-random').click();
    await expect(page.getByTestId('quiz-review-weak')).toBeVisible();
    await page.getByTestId('quiz-review-weak').click();
    await expect(page.locator('.quiz-focus-badge').first()).toBeVisible();
    expect(await page.getByTestId('quiz-item').count()).toBeGreaterThan(0);
  });
});
