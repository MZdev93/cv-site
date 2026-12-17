import { test, expect } from '@playwright/test';

const storageKey = 'cv-party-demo-v1';

test.describe('Party planner demo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/party.html');
    await page.evaluate(key => localStorage.removeItem(key), storageKey);
    await page.reload();
  });

  test('shows sample events, guest list and RSVP overview', async ({ page }) => {
    await expect(page.locator('#party-event-picker option')).toHaveCount(2);
    await expect(page.locator('#party-event-name')).toHaveText('Zomerfeest in de tuin');
    await expect(page.locator('.party-guest-row')).toHaveCount(6);
    await expect(page.locator('#party-stat-total')).toHaveText('06');
    await expect(page.locator('#party-stat-accepted')).toHaveText('03');
    await expect(page.locator('#party-stat-pending')).toHaveText('02');
    await expect(page.locator('#party-stat-declined')).toHaveText('01');
  });

  test('switches between events and keeps separate guest lists', async ({ page }) => {
    await page.locator('#party-event-picker').selectOption('event-games');
    await expect(page.locator('#party-event-name')).toHaveText('Spelletjesavond');
    await expect(page.locator('.party-guest-row')).toHaveCount(3);
    await expect(page.locator('#party-stat-total')).toHaveText('03');

    await page.locator('#party-event-picker').selectOption('event-summer');
    await expect(page.locator('.party-guest-row')).toHaveCount(6);
  });

  test('searches and filters guests by RSVP status', async ({ page }) => {
    await page.locator('[data-rsvp-filter="accepted"]').click();
    await expect(page.locator('.party-guest-row')).toHaveCount(3);
    await page.locator('#party-guest-search').fill('sophie');
    await expect(page.locator('.party-guest-row')).toHaveCount(1);
    await expect(page.locator('.party-guest-row')).toContainText('Sophie Janssen');
    await page.locator('#party-clear-filters').click();
    await expect(page.locator('.party-guest-row')).toHaveCount(6);
  });

  test('changes RSVP status and recalculates the overview', async ({ page }) => {
    await page.locator('#party-rsvp-guest-milan').selectOption('accepted');
    await expect(page.locator('#party-stat-accepted')).toHaveText('04');
    await expect(page.locator('#party-stat-pending')).toHaveText('01');
    await expect(page.locator('#party-announcement')).toContainText('Milan Bakker');
  });

  test('adds, edits and deletes a guest', async ({ page }) => {
    await page.locator('#party-add-guest').click();
    await page.locator('#party-guest-name').fill('Alex de Vries');
    await page.locator('#party-guest-email').fill('alex@example.com');
    await page.locator('#party-guest-group').selectOption('Family');
    await page.locator('#party-guest-rsvp').selectOption('accepted');
    await page.locator('#party-guest-form button[type="submit"]').click();

    const guest = page.locator('.party-guest-row').filter({ hasText: 'Alex de Vries' });
    await expect(guest).toHaveCount(1);
    await expect(page.locator('#party-stat-total')).toHaveText('07');
    await expect(page.locator('#party-stat-accepted')).toHaveText('04');

    await guest.locator('[data-party-action="edit-guest"]').click();
    await page.locator('#party-guest-name').fill('Alex de Vries — updated');
    await page.locator('#party-guest-save').click();
    await expect(page.locator('#party-guest-list')).toContainText('Alex de Vries — updated');

    page.on('dialog', dialog => dialog.accept());
    await page.locator('.party-guest-row').filter({ hasText: 'Alex de Vries — updated' }).locator('[data-party-action="delete-guest"]').click();
    await expect(page.locator('.party-guest-row')).toHaveCount(6);
  });

  test('creates, edits and deletes an event', async ({ page }) => {
    await page.locator('#party-add-event').click();
    await page.locator('#party-event-title').fill('Autumn dinner');
    await page.locator('#party-event-date-input').fill('2027-10-18');
    await page.locator('#party-event-time-input').fill('18:45');
    await page.locator('#party-event-location-input').fill('Riverside restaurant');
    await page.locator('#party-event-form button[type="submit"]').click();

    await expect(page.locator('#party-event-name')).toHaveText('Autumn dinner');
    await expect(page.locator('.party-guest-row')).toHaveCount(0);
    await expect(page.locator('#party-event-picker option')).toHaveCount(3);

    await page.locator('#party-edit-event').click();
    await page.locator('#party-event-title').fill('Autumn dinner — revised');
    await page.locator('#party-event-save').click();
    await expect(page.locator('#party-event-name')).toHaveText('Autumn dinner — revised');

    page.on('dialog', dialog => dialog.accept());
    await page.locator('#party-delete-event').click();
    await expect(page.locator('#party-event-picker option')).toHaveCount(2);
    await expect(page.locator('#party-event-name')).toHaveText('Zomerfeest in de tuin');
  });

  test('persists changes across reload and restores the sample data', async ({ page }) => {
    await page.locator('#party-add-guest').click();
    await page.locator('#party-guest-name').fill('Persisted guest');
    await page.locator('#party-guest-form button[type="submit"]').click();
    await page.reload();
    await expect(page.locator('#party-guest-list')).toContainText('Persisted guest');

    page.on('dialog', dialog => dialog.accept());
    await page.locator('#party-reset').click();
    await expect(page.locator('.party-guest-row')).toHaveCount(6);
    await expect(page.locator('#party-guest-list')).not.toContainText('Persisted guest');
  });

  test('does not allow deleting the only remaining event', async ({ page }) => {
    await page.locator('#party-add-event').click();
    await page.locator('#party-event-title').fill('Temporary event');
    await page.locator('#party-event-date-input').fill('2027-12-01');
    await page.locator('#party-event-time-input').fill('12:00');
    await page.locator('#party-event-location-input').fill('Test venue');
    await page.locator('#party-event-form button[type="submit"]').click();

    page.on('dialog', dialog => dialog.accept());
    await page.locator('#party-delete-event').click();
    await page.locator('#party-delete-event').click();
    await expect(page.locator('#party-delete-event')).toBeDisabled();
    await expect(page.locator('#party-event-picker option')).toHaveCount(1);
  });

  test('English page is localised and language switching stays on the demo', async ({ page }) => {
    await page.goto('/en/party.html');
    await expect(page.locator('h1')).toHaveText('Party planner');
    await expect(page.locator('#party-add-event')).toHaveText(/Add event/);
    await expect(page.locator('#party-stat-accepted').locator('..')).toContainText('Attending');
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/party\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('both language pages avoid horizontal overflow at 320px and 390px', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      for (const url of ['/party.html', '/en/party.html']) {
        await page.goto(url);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        expect(overflow, `${url} at ${width}px`).toBe(false);
      }
    }
  });

  test('event and guest dialogs close with Escape', async ({ page }) => {
    await page.locator('#party-add-event').click();
    await expect(page.locator('#party-event-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#party-event-dialog')).toBeHidden();

    await page.locator('#party-add-guest').click();
    await expect(page.locator('#party-guest-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#party-guest-dialog')).toBeHidden();
  });
});
