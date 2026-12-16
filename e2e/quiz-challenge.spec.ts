import { expect, test } from '@playwright/test';

test.describe('チャレンジクイズ', () => {
  test('開始して1問答えると得点とコンボが表示され、次へ進める', async ({ page }) => {
    await page.goto('/#/quiz?mode=challenge&seed=e2e-challenge');
    await expect(page.getByTestId('challenge-idle')).toBeVisible();
    await page.getByTestId('challenge-start').click();
    await expect(page.getByTestId('challenge-game')).toBeVisible();
    const choice = page.locator('[data-testid="challenge-choice"]').first();
    await choice.click();
    await expect(page.getByTestId('challenge-verdict')).toBeVisible();
    await expect(page.getByTestId('challenge-next')).toBeVisible();
    await page.getByTestId('challenge-next').click();
    await expect(page.getByTestId('challenge-game')).toBeVisible();
    await expect(page.locator('.challenge__progress')).toContainText('第 2');
  });

  test('チャレンジタブから開始でき、キーボードで選択肢を操作できる', async ({ page }) => {
    await page.goto('/#/quiz');
    await page.getByTestId('quiz-mode-challenge').click();
    await expect(page.getByTestId('quiz-mode-challenge')).toHaveAttribute('aria-selected', 'true');
    await page.getByTestId('challenge-start').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('challenge-game')).toBeVisible();
    const firstChoice = page.locator('[data-testid="challenge-choice"]').first();
    await firstChoice.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('challenge-verdict')).toBeVisible();
    await page.getByTestId('challenge-next').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('challenge-game')).toBeVisible();
  });

  test('モバイル幅でも開始・回答・次へができる', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#/quiz?mode=challenge&seed=e2e-challenge-mobile');
    await expect(page.getByTestId('challenge-idle')).toBeVisible();
    await page.getByTestId('challenge-start').click();
    await expect(page.getByTestId('challenge-game')).toBeVisible();
    await page.locator('[data-testid="challenge-choice"]').first().click();
    await expect(page.getByTestId('challenge-next')).toBeVisible();
    await page.getByTestId('challenge-next').click();
    await expect(page.getByTestId('challenge-game')).toBeVisible();
  });
});
