import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  { name: 'home NL',    url: '/' },
  { name: 'home EN',    url: '/en/' },
  { name: 'colofon NL', url: '/colofon.html' },
  { name: 'colofon EN', url: '/en/colofon.html' },
  { name: 'changelog NL', url: '/changelog.html' },
  { name: 'changelog EN', url: '/en/changelog.html' },
  { name: '404',        url: '/404.html' },
  { name: 'maze demo NL', url: '/demo.html' },
  { name: 'maze demo EN', url: '/en/demo.html' },
  { name: 'quiz demo NL', url: '/quiz.html' },
  { name: 'quiz demo EN', url: '/en/quiz.html' },
  { name: 'collectors demo NL', url: '/collectors.html' },
  { name: 'collectors demo EN', url: '/en/collectors.html' },
  { name: 'party planner NL', url: '/party.html' },
  { name: 'party planner EN', url: '/en/party.html' },
  { name: 'Python calculator NL', url: '/calculator.html' },
  { name: 'Python calculator EN', url: '/en/calculator.html' },
  { name: 'Python hangman NL', url: '/hangman.html' },
  { name: 'Python hangman EN', url: '/en/hangman.html' },
];

for (const p of pages) {
  test(`no WCAG AA violations on ${p.name}`, async ({ page }) => {
    // Scan the finished state, not the entry-reveal animation. With
    // reduced motion the reveal doesn't fire at all, so entries are at
    // opacity: 1 when axe inspects them. Without this, entries below
    // the fold are caught mid-reveal and reported as low-contrast text.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(p.url);
    await page.evaluate(() => document.fonts.ready);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
