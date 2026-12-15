import { expect, test, type Page } from '@playwright/test';

async function siteRoot(page: Page): Promise<string> {
  await page.goto('/');
  return new URL(page.url()).pathname;
}

async function answerEveryStep(page: Page) {
  const steps = page.locator('fieldset.scenario-step');
  const count = await steps.count();
  expect(count).toBe(4);
  for (let index = 0; index < count; index += 1) {
    await steps.nth(index).locator('input[type="checkbox"]').first().check();
  }
}

test.describe('総合シナリオ演習', () => {
  test('シナリオを選び、4 つの判断に答えて採点し、再読み込みで再開できる', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}#/practice/scenarios`);
    await expect(page.getByRole('heading', { level: 1, name: '総合シナリオ演習' })).toBeVisible();

    const tabs = page.locator('.scenario-tab');
    await expect(tabs).toHaveCount(4);
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-pressed', 'true');

    await expect(page.getByRole('button', { name: '採点する' })).toBeDisabled();
    await answerEveryStep(page);

    const grade = page.getByRole('button', { name: '採点する' });
    await expect(grade).toBeEnabled();
    await grade.click();
    await expect(page.locator('.scenario-score')).toContainText(/正解 \d+ \/ 4/);
    await expect(page.getByRole('heading', { level: 3, name: /採点結果と復習/ })).toBeVisible();

    await page.reload();
    await expect(page.getByText(/前回の回答が残っています/)).toBeVisible();
    await expect(page.locator('.scenario-tab').nth(1)).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: '回答を消す' }).click();
    await expect(page.getByRole('button', { name: '採点する' })).toBeDisabled();
  });

  test('英語 URL で英語のシナリオ演習を表示する', async ({ page }) => {
    const root = await siteRoot(page);
    await page.goto(`${root}en/#/practice/scenarios`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Scenario exercises' })).toBeVisible();
    await expect(page.locator('.scenario-tab')).toHaveCount(4);
    await expect(page.getByText('Fictional scenarios for learning. They are not real assessments and contain no attack steps.')).toBeVisible();
  });
});
