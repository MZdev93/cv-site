import { test, expect } from '@playwright/test';

async function pressExpression(page, expression) {
  for (const token of expression) {
    await page.locator(`#calc-app [data-calc-value="${token}"]`).click();
  }
}

test.describe('Python calculator showcase', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/calculator.html');
    await page.evaluate(() => {
      localStorage.removeItem('cv-calculator-history-v1');
      localStorage.removeItem('cv-calculator-memory-v1');
    });
    await page.reload();
  });

  test('introduces the original four operations and the expanded browser adaptation', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Python-calculator');
    await expect(page.locator('#project-about')).toBeVisible();
    await expect(page.locator('#calculator-demo-heading')).toContainText('Probeer de calculator');
    await expect(page.locator('#calc-app')).toContainText('REKENMACHINE');
    await expect(page.locator('.python-feature-card')).toHaveCount(4);
  });

  test('evaluates multiplication before addition', async ({ page }) => {
    await pressExpression(page, '2+3*4');
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-result')).toHaveText('14');
    await expect(page.locator('#calc-history-list')).toContainText('2+3*4');
  });

  test('supports nested parentheses and unary negative values', async ({ page }) => {
    await pressExpression(page, '(2+3)*(-4+1)');
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-result')).toHaveText('-15');
  });

  test('supports decimal arithmetic and locale-aware output', async ({ page }) => {
    await pressExpression(page, '0.1+0.2');
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-result')).toHaveText('0,3');
  });

  test('reports division by zero without displaying Infinity', async ({ page }) => {
    await pressExpression(page, '8/0');
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-error')).toContainText('Delen door nul');
    await expect(page.locator('#calc-result')).not.toContainText('Infinity');
  });

  test('rejects incomplete or unbalanced expressions', async ({ page }) => {
    await pressExpression(page, '(8+2');
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-error')).toContainText('Ongeldige expressie');
  });

  test('stores and recalls a value from calculator memory', async ({ page }) => {
    await pressExpression(page, '12');
    await page.locator('[data-calc-action="calculate"]').click();
    await page.locator('[data-calc-action="memory-store"]').click();
    await page.locator('[data-calc-action="clear"]').click();
    await page.locator('[data-calc-action="memory-recall"]').click();
    await page.locator('[data-calc-value="+"]').click();
    await page.locator('[data-calc-value="3"]').click();
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-result')).toHaveText('15');
  });

  test('reuses a history entry and persists history across reloads', async ({ page }) => {
    await pressExpression(page, '6*7');
    await page.locator('[data-calc-action="calculate"]').click();
    await expect(page.locator('#calc-history-list li')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('#calc-history-list')).toContainText('6*7');
    await page.locator('[data-history-index="0"]').click();
    await expect(page.locator('#calc-expression')).toHaveText('6×7');
  });

  test('supports physical keyboard input and clear shortcuts', async ({ page }) => {
    await page.keyboard.type('9*(3+1)');
    await page.keyboard.press('Enter');
    await expect(page.locator('#calc-result')).toHaveText('36');
    await page.keyboard.press('Escape');
    await expect(page.locator('#calc-expression')).toHaveText('0');
  });

  test('English page is localised and has a working language switch', async ({ page }) => {
    await page.goto('/en/calculator.html');
    await expect(page.locator('h1')).toHaveText('Python calculator');
    await expect(page.locator('#calc-history-heading')).toHaveText('Calculation history');
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/calculator\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('does not overflow narrow viewports in either language', async ({ page }) => {
    for (const width of [320, 360, 390, 768]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of ['/calculator.html', '/en/calculator.html']) {
        await page.goto(route);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        expect(overflow, `${route} overflows at ${width}px`).toBe(false);
      }
    }
  });
});
