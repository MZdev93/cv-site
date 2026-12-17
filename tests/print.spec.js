import { test, expect } from '@playwright/test';

test.describe('print stylesheet', () => {
  test('interactive elements hidden when printing', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('.cmdk')).toBeHidden();
    await expect(page.locator('#theme-toggle')).toBeHidden();
    await expect(page.locator('.actions')).toBeHidden();
    await expect(page.locator('.skip-link')).toBeHidden();
  });

  test('print-only URL is visible when printing', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.print-only').first()).toBeVisible();
  });

  test('project continuation heading appears only in print and starts a page', async ({ page }) => {
    await page.goto('/');
    const continuation = page.locator('.print-continuation');

    await expect(continuation).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(continuation).toHaveText('02 Projecten (vervolg)');
    await expect(continuation).toBeVisible();
    await expect(continuation).toHaveCSS('break-before', 'page');
  });

  test('English CV has a translated continuation heading', async ({ page }) => {
    await page.goto('/en/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.print-continuation')).toHaveText('02 Projects (continued)');
  });

  test('demo and repository destinations are readable on paper', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    const demo = page.locator('.entry a[href="demo.html"]');
    const repository = page.locator('.entry-meta a[href^="https://github.com/MZdev93/cv-site"]');

    await expect(demo).toHaveCSS('text-decoration-line', 'underline');
    await expect(repository).toHaveCSS('text-decoration-line', 'underline');
    expect(await demo.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/demo.html');
    expect(await repository.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('github.com/MZdev93/cv-site');
  });

  test('collectors demo destination is readable on paper', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });
    const dutch = page.locator('.entry a[href="collectors.html"]');
    await expect(dutch).toHaveCSS('text-decoration-line', 'underline');
    expect(await dutch.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/collectors.html');

    await page.goto('/en/');
    await page.emulateMedia({ media: 'print' });
    const english = page.locator('.entry a[href="collectors.html"]');
    expect(await english.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/en/collectors.html');
  });

  test('quiz demo destination is readable on paper', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    const quiz = page.locator('.entry a[href="quiz.html"]');
    await expect(quiz).toHaveCSS('text-decoration-line', 'underline');
    expect(await quiz.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/quiz.html');

    await page.goto('/en/');
    await page.emulateMedia({ media: 'print' });
    const englishQuiz = page.locator('.entry a[href="quiz.html"]');
    expect(await englishQuiz.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/en/quiz.html');
  });



  test('presentation trainer showcase destination is readable on paper', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    const dutch = page.locator('.entry a[href="presentation.html"]');
    await expect(dutch).toHaveCSS('text-decoration-line', 'underline');
    expect(await dutch.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/presentation.html');

    await page.goto('/en/');
    await page.emulateMedia({ media: 'print' });
    const english = page.locator('.entry a[href="presentation.html"]');
    expect(await english.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/en/presentation.html');
  });

  test('party planner demo destination is readable on paper', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    const dutch = page.locator('.entry a[href="party.html"]');
    await expect(dutch).toHaveCSS('text-decoration-line', 'underline');
    expect(await dutch.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/party.html');

    await page.goto('/en/');
    await page.emulateMedia({ media: 'print' });
    const english = page.locator('.entry a[href="party.html"]');
    expect(await english.evaluate(element => getComputedStyle(element, '::after').content))
      .toContain('mzdev93.github.io/cv-site/en/party.html');
  });

  test('colofon interactive elements hidden when printing', async ({ page }) => {
    await page.goto('/colofon.html');
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('.cmdk')).toBeHidden();
    await expect(page.locator('.lang-switch')).toBeHidden();
    await expect(page.locator('.architecture')).toBeHidden();
  });
});
