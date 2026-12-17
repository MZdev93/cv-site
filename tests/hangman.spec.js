import { test, expect } from '@playwright/test';

test.describe('Python Hangman showcase', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => 0; });
    await page.goto('/hangman.html');
    await page.evaluate(() => localStorage.removeItem('cv-hangman-stats-v1-nl'));
    await page.reload();
  });

  test('introduces the original Python game and the expanded browser adaptation', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Galgje in Python');
    await expect(page.locator('#hangman-demo-heading')).toHaveText('Speel Galgje');
    await expect(page.locator('#hangman-letters button')).toHaveCount(26);
    await expect(page.locator('#hangman-word .hangman-word-letter')).toHaveCount(4);
    await expect(page.locator('.python-feature-card')).toHaveCount(4);
  });

  test('wins a round by guessing the word and updates the statistics', async ({ page }) => {
    for (const letter of ['b', 'o', 'e', 'k']) {
      await page.locator(`[data-letter="${letter}"]`).click();
    }
    await expect(page.locator('#hangman-message')).toContainText('Goed gedaan');
    await expect(page.locator('#hangman-played')).toHaveText('1');
    await expect(page.locator('#hangman-won')).toHaveText('1');
    await expect(page.locator('#hangman-winrate')).toHaveText('100%');
    await expect(page.locator('#hangman-next')).toBeVisible();
    await expect(page.locator('#hangman-score')).not.toHaveText('0');
  });

  test('wrong guesses draw the hangman and reduce the remaining attempts', async ({ page }) => {
    await page.locator('[data-letter="z"]').click();
    await expect(page.locator('#hangman-misses')).toHaveText('5 / 6');
    await expect(page.locator('#hangman-part-head')).toBeVisible();
    await expect(page.locator('#hangman-wrong')).toHaveText('Z');
  });

  test('a hint reveals one letter and costs one attempt', async ({ page }) => {
    await page.locator('#hangman-hint').click();
    await expect(page.locator('#hangman-message')).toContainText('Hint gebruikt');
    await expect(page.locator('#hangman-misses')).toHaveText('5 / 6');
    await expect(page.locator('#hangman-part-head')).toBeVisible();
    await expect(page.locator('#hangman-hint')).toBeDisabled();
  });

  test('ends the round after six mistakes and reveals the answer', async ({ page }) => {
    for (const letter of ['z', 'x', 'q', 'w', 'r', 't']) {
      await page.locator(`[data-letter="${letter}"]`).click();
    }
    await expect(page.locator('#hangman-message')).toContainText('pogingen zijn op');
    await expect(page.locator('#hangman-next')).toBeVisible();
    await expect(page.locator('#hangman-word')).toContainText('B');
    await expect(page.locator('#hangman-played')).toHaveText('1');
    await expect(page.locator('#hangman-won')).toHaveText('0');
  });

  test('changes category and difficulty and starts a fresh round', async ({ page }) => {
    await page.locator('#hangman-category').selectOption('technology');
    await page.locator('#hangman-difficulty').selectOption('hard');
    await expect(page.locator('#hangman-word .hangman-word-letter')).toHaveCount(9);
    await expect(page.locator('#hangman-category-label')).toHaveText('Technologie');
    await expect(page.locator('#hangman-difficulty-label')).toHaveText('Moeilijk');
    await expect(page.locator('#hangman-misses')).toHaveText('6 / 6');
  });

  test('supports physical keyboard guesses and a new-word action', async ({ page }) => {
    await page.keyboard.press('b');
    await expect(page.locator('#hangman-word .hangman-word-letter').first()).toHaveText('B');
    await page.locator('#hangman-new').click();
    await expect(page.locator('#hangman-misses')).toHaveText('6 / 6');
    await expect(page.locator('#hangman-letters button:disabled')).toHaveCount(0);
  });

  test('persists statistics across reloads and can reset them', async ({ page }) => {
    for (const letter of ['b', 'o', 'e', 'k']) await page.locator(`[data-letter="${letter}"]`).click();
    await page.reload();
    await expect(page.locator('#hangman-played')).toHaveText('1');
    await expect(page.locator('#hangman-won')).toHaveText('1');
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#hangman-reset-stats').click();
    await expect(page.locator('#hangman-played')).toHaveText('0');
    await expect(page.locator('#hangman-score')).toHaveText('0');
  });

  test('English page is localised and keeps the language switch on Hangman', async ({ page }) => {
    await page.goto('/en/hangman.html');
    await expect(page.locator('h1')).toHaveText('Python hangman');
    await expect(page.locator('#hangman-category')).toBeVisible();
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/hangman\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('does not overflow narrow viewports in either language', async ({ page }) => {
    for (const width of [320, 360, 390, 768]) {
      await page.setViewportSize({ width, height: 850 });
      for (const route of ['/hangman.html', '/en/hangman.html']) {
        await page.goto(route);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        expect(overflow, `${route} overflows at ${width}px`).toBe(false);
      }
    }
  });
});
