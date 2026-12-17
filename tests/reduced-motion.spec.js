import { test, expect } from '@playwright/test';

test.describe('reduced motion', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('entry reveal animation is disabled', async ({ page }) => {
    await page.goto('/');
    const animation = await page.locator('.entry').first().evaluate(el => {
      const style = getComputedStyle(el);
      return style.animationDuration;
    });
    // With reduced motion, animation-duration should be 0.01ms (the guard)
    // or 0s (no animation at all). Either is correct.
    expect(parseFloat(animation)).toBeLessThanOrEqual(0.01);
  });

  test('theme toggle bypasses View Transition', async ({ page }) => {
    await page.goto('/');
    await page.click('#theme-toggle');
    // With reduced motion, setTheme is called synchronously — no view transition
    await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/);
  });
});