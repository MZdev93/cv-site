import { test, expect } from '@playwright/test';

test.describe('Collectors app demo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/collectors.html');
    await page.evaluate(() => localStorage.removeItem('cv-collectors-demo-v1'));
    await page.reload();
  });

  test('renders the sample collection and its overview', async ({ page }) => {
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(8);
    await expect(page.locator('#stat-total')).toHaveText('08');
    await expect(page.locator('#stat-sale')).toHaveText('02');
    await expect(page.locator('#stat-wishlist')).toHaveText('02');
  });

  test('filters by status, category and search query', async ({ page }) => {
    await page.locator('[data-status-filter="sale"]').click();
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(2);
    await page.locator('#collectors-category').selectOption('stamp');
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(2);
    await page.locator('#collectors-search').fill('harbour');
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(1);
    await expect(page.locator('#collectors-grid')).toContainText('Harbour lighthouse stamp');
  });

  test('adds a new item and updates the overview', async ({ page }) => {
    await page.locator('#collectors-add').click();
    await page.locator('#collectors-name').fill('Old observatory coin');
    await page.locator('#collectors-type').selectOption('coin');
    await page.locator('#collectors-status').selectOption('owned');
    await page.locator('#collectors-value').fill('15.50');
    await page.locator('#collectors-item-form button[type="submit"]').click();
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(9);
    await expect(page.locator('#collectors-grid')).toContainText('Old observatory coin');
    await expect(page.locator('#stat-total')).toHaveText('09');
  });

  test('edits an existing item', async ({ page }) => {
    await page.locator('.collectors-item').filter({ hasText: 'Blue heron commemorative stamp' }).locator('.collectors-item-detail').click();
    await page.locator('#collectors-detail-actions button').filter({ hasText: 'Bewerken' }).click();
    await page.locator('#collectors-name').fill('Blue heron stamp — revised');
    await page.locator('#collectors-save').click();
    await expect(page.locator('#collectors-grid')).toContainText('Blue heron stamp — revised');
  });

  test('moves a wishlist item into the collection', async ({ page }) => {
    await page.locator('.collectors-item').filter({ hasText: 'Golden compass' }).locator('.collectors-item-detail').click();
    await page.locator('#collectors-detail-actions button').filter({ hasText: 'Markeer als verkregen' }).click();
    await expect(page.locator('#collectors-grid').getByText('In collectie').first()).toBeVisible();
    await expect(page.locator('#count-wishlist')).toHaveText('1');
  });

  test('lists an owned item for sale and marks it sold', async ({ page }) => {
    await page.locator('.collectors-item').filter({ hasText: 'One guilder coin' }).locator('.collectors-item-detail').click();
    await page.locator('#collectors-detail-actions button').filter({ hasText: 'Zet te koop' }).click();
    await expect(page.locator('#count-sale')).toHaveText('3');
    await page.locator('[data-status-filter="sale"]').click();
    await page.locator('.collectors-item').filter({ hasText: 'One guilder coin' }).locator('.collectors-item-detail').click();
    await page.locator('#collectors-detail-actions button').filter({ hasText: 'Markeer als verkocht' }).click();
    await expect(page.locator('#count-sold')).toHaveText('1');
  });

  test('deletes an item after confirmation', async ({ page }) => {
    page.on('dialog', dialog => dialog.accept());
    await page.locator('.collectors-item').filter({ hasText: 'Moonlit owl' }).locator('.collectors-item-detail').click();
    await page.locator('#collectors-detail-actions button').filter({ hasText: 'Verwijderen' }).click();
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(7);
    await expect(page.locator('#collectors-grid')).not.toContainText('Moonlit owl');
  });

  test('persists changes across reload and can reset the sample data', async ({ page }) => {
    await page.locator('#collectors-add').click();
    await page.locator('#collectors-name').fill('Saved sample item');
    await page.locator('#collectors-item-form button[type="submit"]').click();
    await page.reload();
    await expect(page.locator('#collectors-grid')).toContainText('Saved sample item');
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#collectors-reset').click();
    await expect(page.locator('#collectors-grid .collectors-item')).toHaveCount(8);
    await expect(page.locator('#collectors-grid')).not.toContainText('Saved sample item');
  });

  test('English page is localised and language switching stays on the demo', async ({ page }) => {
    await page.goto('/en/collectors.html');
    await expect(page.locator('h1')).toHaveText('Collectors app');
    await expect(page.locator('#collectors-add')).toHaveText(/Add item/);
    await expect(page.locator('[data-status-filter="wishlist"]')).toContainText('Wishlist');
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/collectors\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('both pages avoid horizontal overflow at 320px and 390px', async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      for (const url of ['/collectors.html', '/en/collectors.html']) {
        await page.goto(url);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        expect(overflow, `${url} at ${width}px`).toBe(false);
      }
    }
  });

  test('item dialog supports Escape and returns to the page', async ({ page }) => {
    await page.locator('.collectors-item').first().locator('.collectors-item-detail').click();
    await expect(page.locator('#collectors-item-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#collectors-item-dialog')).toBeHidden();
  });
});
