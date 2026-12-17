import { test, expect } from '@playwright/test';

test.describe('quiz demo', () => {
  test('starts with an introduction and shows the first question', async ({ page }) => {
    await page.goto('/quiz.html');

    await expect(page.locator('#quiz-intro')).toBeVisible();
    await expect(page.locator('#quiz-game')).toBeHidden();
    await page.locator('#quiz-start').click();

    await expect(page.locator('#quiz-game')).toBeVisible();
    await expect(page.locator('#quiz-counter')).toHaveText('Vraag 1 van 8');
    await expect(page.locator('.quiz-option')).toHaveCount(4);
    await expect(page.locator('#quiz-question')).toBeFocused();
  });

  test('locks an answer, explains it and allows the player to continue', async ({ page }) => {
    await page.goto('/quiz.html');
    await page.locator('#quiz-start').click();

    await page.locator('.quiz-option').first().click();
    await expect(page.locator('#quiz-feedback')).toBeVisible();
    await expect(page.locator('#quiz-feedback-copy')).not.toBeEmpty();
    await expect(page.locator('.quiz-option:disabled')).toHaveCount(4);
    await expect(page.locator('#quiz-next')).toBeEnabled();
    await expect(page.locator('#quiz-feedback')).toBeFocused();

    await page.locator('#quiz-next').click();
    await expect(page.locator('#quiz-counter')).toHaveText('Vraag 2 van 8');
    await expect(page.locator('#quiz-question')).toBeFocused();
  });

  test('finishes a complete round and can be replayed', async ({ page }) => {
    await page.goto('/quiz.html');
    await page.locator('#quiz-start').click();

    for (let index = 0; index < 8; index += 1) {
      await page.locator('.quiz-option').first().click();
      await page.locator('#quiz-next').click();
    }

    await expect(page.locator('#quiz-result')).toBeVisible();
    await expect(page.locator('#quiz-final-score')).toContainText('/ 8');
    await expect(page.locator('#quiz-result-title')).toBeFocused();

    await page.locator('#quiz-restart').click();
    await expect(page.locator('#quiz-game')).toBeVisible();
    await expect(page.locator('#quiz-counter')).toHaveText('Vraag 1 van 8');
    await expect(page.locator('#quiz-score')).toHaveText('0');
  });

  test('updates accessible progress as questions advance', async ({ page }) => {
    await page.goto('/quiz.html');
    await page.locator('#quiz-start').click();

    const progress = page.locator('#quiz-progress-track');
    await expect(progress).toHaveAttribute('aria-valuenow', '1');
    await expect(progress).toHaveAttribute('aria-valuetext', 'Vraag 1 van 8');

    await page.locator('.quiz-option').first().click();
    await page.locator('#quiz-next').click();
    await expect(progress).toHaveAttribute('aria-valuenow', '2');
  });

  test('English version is fully localised and has a working language switch', async ({ page }) => {
    await page.goto('/en/quiz.html');

    await expect(page.locator('h1')).toHaveText('Quiz app');
    await expect(page.locator('#quiz-start')).toContainText('Start quiz');
    await page.locator('#quiz-start').click();
    await expect(page.locator('#quiz-counter')).toHaveText('Question 1 of 8');
    await expect(page.locator('.quiz-option')).toHaveCount(4);

    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/quiz\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('does not overflow a narrow viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto('/quiz.html');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    await page.locator('#quiz-start').click();
    const gameOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(gameOverflow).toBe(false);
  });
});
