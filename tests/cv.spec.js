import { test, expect } from '@playwright/test';

/* ---------- homepage ---------- */

test.describe('index.html', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders every main section', async ({ page }) => {
    for (const id of ['profiel', 'projecten', 'ervaring', 'opleiding', 'vaardigheden', 'talen']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test('has no horizontal overflow at 360px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });

  test('theme toggle flips color-scheme', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    const html = page.locator('html');
    const initial = await html.getAttribute('data-theme');
    await page.click('#theme-toggle');

    await expect(html).toHaveAttribute('data-theme', /^(light|dark)$/);

    const after = await html.getAttribute('data-theme');
    expect(after).not.toBe(initial);
    expect(['light', 'dark']).toContain(after);
  });

  test('theme persists across reload', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.click('#theme-toggle');
    const stored = await page.evaluate(() => localStorage.getItem('theme'));
    expect(stored).toBeTruthy();
    await page.reload();
    const applied = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(applied).toBe(stored);
  });

  test('command palette opens and closes with Ctrl+K', async ({ page }) => {
    const dialog = page.locator('dialog#cmdk');
    await expect(dialog).toBeHidden();
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('command palette filters and navigates', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.keyboard.press('Control+k');
    await page.locator('dialog input').fill('projecten');
    await page.locator('dialog li').first().click();

    await page.waitForFunction(() => {
      const el = document.getElementById('projecten');
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top >= -5 && r.top < window.innerHeight;
    }, { timeout: 3_000 });
  });

  test('aria-expanded tracks palette state', async ({ page }) => {
    const input = page.locator('dialog input');
    await page.keyboard.press('Control+k');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  test('download link points at cv.pdf', async ({ page }) => {
    const href = await page.locator('a.button.primary[download]').getAttribute('href');
    expect(href).toBe('cv.pdf');
  });


  test('email copy button copies the address and announces success', async ({ page }) => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async value => {
            document.documentElement.dataset.clipboardTestValue = value;
          },
        },
      });
    });

    const button = page.getByRole('button', { name: 'E-mailadres kopiëren' });
    await expect(button).toBeVisible();
    await button.click();
    await expect(page.locator('#toast')).toHaveText('E-mailadres gekopieerd');
    await expect(page.locator('html')).toHaveAttribute(
      'data-clipboard-test-value',
      'Marlonnl@Hotmail.com'
    );
  });
});

/* ---------- English homepage ---------- */

test.describe('en/index.html', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/');
  });

  test('email copy button is translated and copies the same address', async ({ page }) => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async value => {
            document.documentElement.dataset.clipboardTestValue = value;
          },
        },
      });
    });

    const button = page.getByRole('button', { name: 'Copy email address' });
    await expect(button).toBeVisible();
    await button.click();
    await expect(page.locator('#toast')).toHaveText('Email address copied');
    await expect(page.locator('html')).toHaveAttribute(
      'data-clipboard-test-value',
      'Marlonnl@Hotmail.com'
    );
  });
});

/* ---------- colofon (Dutch) ---------- */

test.describe('colofon.html', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/colofon.html');
  });

  test('back-link returns to homepage', async ({ page }) => {
    await page.locator('.site-header .button.ghost').click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('command palette shows colofon sections only', async ({ page }) => {
    await page.keyboard.press('Control+k');
    const items = page.locator('dialog li');
    await expect(items.filter({ hasText: 'Waarom deze pagina' })).toBeVisible();
    await expect(items.filter({ hasText: 'Keuzes' })).toBeVisible();
    await expect(items.filter({ hasText: 'Projecten' })).toHaveCount(0);
    await expect(items.filter({ hasText: 'CV downloaden' })).toHaveCount(0);
  });
});

/* ---------- colofon (English) ---------- */

test.describe('en/colofon.html', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/en/colofon.html');
  });

  test('back-link returns to EN homepage', async ({ page }) => {
    await page.locator('.site-header .button.ghost').click();
    await expect(page).toHaveURL(/\/en\/$/);
  });

  test('command palette shows English colofon sections', async ({ page }) => {
    await page.keyboard.press('Control+k');
    const items = page.locator('dialog li');
    await expect(items.filter({ hasText: 'Why this page exists' })).toBeVisible();
    await expect(items.filter({ hasText: 'Decisions' })).toBeVisible();
  });
});

/* ---------- language switching ---------- */

test.describe('language switching', () => {
  test('NL → EN stays on the CV page', async ({ page }) => {
    await page.goto('/');
    await page.locator('.lang-switch a[lang="en"]').click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toContainText('Marlon');
  });

  test('EN → NL returns to Dutch home', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('colofon language switch keeps the reader on colofon', async ({ page }) => {
    await page.goto('/en/colofon.html');
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/colofon\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('current language is marked with aria-current', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.lang-switch a[lang="nl"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.lang-switch a[lang="en"]')).not.toHaveAttribute('aria-current', 'page');
  });

  test('command palette on /en/ uses English labels', async ({ page }) => {
    await page.goto('/en/');
    await page.keyboard.press('Control+k');
    const items = page.locator('dialog li');
    await expect(items.filter({ hasText: 'Profile' })).toBeVisible();
    await expect(items.filter({ hasText: 'Download CV' })).toBeVisible();
    await expect(items.filter({ hasText: 'Profiel' })).toHaveCount(0);
  });

  test('hreflang alternates are present on /en/', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('link[rel="alternate"][hreflang="nl"]')).toHaveAttribute('href', /\/cv-site\/$/);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/cv-site\/en\/$/);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
  });
});

/* ---------- NL / EN structure parity ---------- */

test.describe('NL and EN structure parity', () => {
  test('both language versions have the same section and entry structure', async ({ page }) => {
    const snapshot = async (url) => {
      await page.goto(url);
      return page.locator('main > section').evaluateAll(sections =>
        sections.map(s => ({
          entries: s.querySelectorAll('.entry').length,
          paragraphs: s.querySelectorAll(':scope > p').length,
        }))
      );
    };

    const nl = await snapshot('/');
    const en = await snapshot('/en/');

    expect(en.length, 'section count').toBe(nl.length);

    for (let i = 0; i < nl.length; i++) {
      expect(en[i].entries, `section ${i + 1} entry count`)
        .toBe(nl[i].entries);
      expect(en[i].paragraphs, `section ${i + 1} paragraph count`)
        .toBe(nl[i].paragraphs);
    }
  });

  test('both language versions have the same number of contact items', async ({ page }) => {
    await page.goto('/');
    const nl = await page.locator('.contact li').count();

    await page.goto('/en/');
    const en = await page.locator('.contact li').count();

    expect(en, 'contact item count').toBe(nl);
  });

  test('both colofon pages have the same number of decision entries', async ({ page }) => {
    await page.goto('/colofon.html');
    const nl = await page.locator('main .entry').count();

    await page.goto('/en/colofon.html');
    const en = await page.locator('main .entry').count();

    expect(en, 'colofon decision entry count').toBe(nl);
  });
});

/* ---------- progressive enhancement ---------- */

test.describe('without JavaScript', () => {
  test('content still reads, download still works', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');

    await expect(page.locator('h1')).toContainText('Marlon');
    await expect(page.locator('a[download]')).toBeVisible();
    await expect(page.locator('[data-cmdk-open]')).toBeHidden();
    await expect(page.locator('[data-copy-email]')).toBeHidden();

    await context.close();
  });
});

/* ---------- console cleanliness ---------- */

test.describe('console', () => {
  test('no errors on homepage load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

    await page.goto('/');
    await page.waitForLoadState('load');
    await page.waitForTimeout(300);

    expect(errors).toEqual([]);
  });

  test('no errors on colofon load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

    await page.goto('/colofon.html');
    await page.waitForLoadState('load');
    await page.waitForTimeout(300);

    expect(errors).toEqual([]);
  });

  test('no errors on English homepage load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

    await page.goto('/en/');
    await page.waitForLoadState('load');
    await page.waitForTimeout(300);

    expect(errors).toEqual([]);
  });
});
/* ---------- command palette accessibility feedback ---------------------- */

test.describe('command palette accessibility feedback', () => {
  test('search field has a visible focus indicator', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');

    const input = page.locator('#cmdk input[type="search"]');
    await expect(input).toBeFocused();

    const focusStyle = await input.evaluate(element => {
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
      };
    });

    expect(focusStyle).toEqual({ outlineStyle: 'solid', outlineWidth: '2px' });
  });

  test('announces no results in Dutch', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    await page.locator('#cmdk input').fill('geen-bestaande-opdracht-xyz');
    await expect(page.locator('#cmdk-status')).toHaveText('Geen resultaten');
  });

  test('announces no results in English', async ({ page }) => {
    await page.goto('/en/');
    await page.keyboard.press('Control+k');
    await page.locator('#cmdk input').fill('no-such-command-xyz');
    await expect(page.locator('#cmdk-status')).toHaveText('No results');
  });
});
