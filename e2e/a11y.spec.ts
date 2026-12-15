import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results.violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => ({
      id: violation.id,
      help: violation.help,
      nodes: violation.nodes.map((node) => node.target.join(' ')),
    }));
}

test.describe('アクセシビリティ', () => {
  test('トップページに重大な違反が無い', async ({ page }) => {
    await page.goto('/');
    expect(await seriousViolations(page)).toEqual([]);
  });

  test('教材ページに重大な違反が無い', async ({ page }) => {
    await page.goto('/#/lessons/xss');
    expect(await seriousViolations(page)).toEqual([]);
  });

  test('逆引き検索に重大な違反が無い', async ({ page }) => {
    await page.goto('/#/findings');
    expect(await seriousViolations(page)).toEqual([]);
  });
  test('用語集に重大な違反が無い', async ({ page }) => {
    await page.goto('/#/glossary');
    expect(await seriousViolations(page)).toEqual([]);
  });
  test('教材の関連図に重大な違反が無い', async ({ page }) => {
    await page.goto('/#/graph');
    expect(await seriousViolations(page)).toEqual([]);
  });


  test('リスク判定に重大な違反が無い', async ({ page }) => {
    await page.goto('/#/risk');
    expect(await seriousViolations(page)).toEqual([]);
  });

  test('このサイトについて に重大な違反が無い', async ({ page }) => {
    await page.goto('/#/about');
    expect(await seriousViolations(page)).toEqual([]);
  });

  test('ダークテーマでも重大な違反が無い', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'ダーク', exact: true }).click();
    expect(await seriousViolations(page)).toEqual([]);
  });
});
