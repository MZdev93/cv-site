import { test, expect } from '@playwright/test';

const changelogPages = [
  {
    path: '/changelog.html',
    language: 'nl',
    heading: 'Changelog',
    versionHeading: 'Huidige versie',
    versionInfo: 'Eerste geregistreerde release',
  },
  {
    path: '/en/changelog.html',
    language: 'en',
    heading: 'Changelog',
    versionHeading: 'Current version',
    versionInfo: 'First recorded release',
  },
];

const expectedVersions = [
  'v1.0.0', 'v0.8.0', 'v0.7.0', 'v0.6.0', 'v0.5.0',
  'v0.4.0', 'v0.3.0', 'v0.2.0', 'v0.1.0',
];

for (const item of changelogPages) {
  test(`${item.path} renders the localized release history`, async ({ page }) => {
    await page.goto(item.path);
    await expect(page.locator('html')).toHaveAttribute('lang', item.language);
    await expect(page.locator('h1')).toHaveText(item.heading);
    await expect(page.locator('h2').first()).toContainText(item.versionHeading);
    await expect(page.locator('.release-version').first()).toHaveText('v1.0.0');
    await expect(page.locator('.release-kind').first()).toHaveText(item.versionInfo);
    await expect(page.locator('.release-version')).toHaveText(expectedVersions);
    await expect(page.locator('a[href*="github.com/MZdev93/cv-site"]')).toBeVisible();
  });

  test(`${item.path} has working language and theme controls`, async ({ page }) => {
    // Use a known starting theme and disable the view-transition path so this
    // test verifies the theme control, not browser-specific transition timing.
    await page.addInitScript(() => localStorage.setItem('theme', 'light'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(item.path);
    const otherLanguage = item.language === 'nl' ? 'en' : 'nl';
    const languageLink = page.locator(`.lang-switch a[lang="${otherLanguage}"]`);
    await expect(languageLink).toHaveAttribute('href', /changelog\.html$/);

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test(`${item.path} has no duplicate IDs or invalid placeholder dates`, async ({ page }) => {
    await page.goto(item.path);
    const result = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      const placeholderDates = [...document.querySelectorAll('time[datetime]')]
        .filter((time) => !/^\d{4}-\d{2}-\d{2}$/.test(time.getAttribute('datetime')))
        .map((time) => time.getAttribute('datetime'));
      return { duplicateIds, placeholderDates };
    });
    expect(result.duplicateIds).toEqual([]);
    expect(result.placeholderDates).toEqual([]);
    await expect(page.locator('.release-history-intro')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="previous-releases"] .release-card')).toHaveCount(8);
  });

  test(`${item.path} has no horizontal overflow on a narrow screen`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(item.path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
}

test('CV pages link to the changelog in both languages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-footer a[href="changelog.html"]')).toContainText('Changelog');

  await page.goto('/en/');
  await expect(page.locator('.site-footer a[href="changelog.html"]')).toContainText('Changelog');
});
