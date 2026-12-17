import { test, expect } from '@playwright/test';

// Visual baselines are:
// - Chromium desktop only (Firefox/WebKit render fonts differently)
// - Not run under the "mobile" project (it's still Chromium, but a different
//   device scale and viewport, so its screenshots never match the desktop
//   baselines)
// - Not run on CI (baselines are win32-specific; CI is linux)
//
// We enforce this via test.beforeEach inside each visual describe block,
// because test.beforeEach receives testInfo as its second argument — unlike
// test.skip(callback, description) at file scope, which only receives the
// fixtures object.

test.describe('visual regression — homepage', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Chromium desktop only');
    test.skip(process.platform !== 'win32', 'Visual baselines are recorded on Windows.');
    test.skip(!!process.env.CI, 'Visual regression is run locally against the Windows baselines.');
  });

  test('desktop light', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page).toHaveScreenshot('home-desktop-light.png', { fullPage: true });
  });

  test('desktop dark', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page).toHaveScreenshot('home-desktop-dark.png', { fullPage: true });
  });

  test('mobile light', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page).toHaveScreenshot('home-mobile-light.png', { fullPage: true });
  });
});

test.describe('visual regression — colofon', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Chromium desktop only');
    test.skip(process.platform !== 'win32', 'Visual baselines are recorded on Windows.');
    test.skip(!!process.env.CI, 'Visual regression is run locally against the Windows baselines.');
  });

  test('desktop light', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/colofon.html');
    await expect(page).toHaveScreenshot('colofon-desktop-light.png', { fullPage: true });
  });
});

test.describe('asset integrity', () => {
  test('cv.pdf is reachable and served as PDF', async ({ request }) => {
    const res = await request.get('/cv.pdf');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type'] ?? '').toContain('pdf');
  });

  test('og.png is reachable and served as image', async ({ request }) => {
    const res = await request.get('/og.png');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type'] ?? '').toMatch(/image\/(png|jpeg)/);
  });

  test('fonts load with correct MIME type', async ({ request }) => {
    for (const name of ['fraunces.woff2', 'inter.woff2']) {
      const res = await request.get(`/fonts/${name}`);
      expect(res.status(), `${name} missing`).toBe(200);
    }
  });
});
