import { test, expect } from '@playwright/test';

test.describe('Camera tracker project demo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/camera.html');
    await page.evaluate(() => {
      localStorage.removeItem('cv-camera-tracker-demo-v1');
      localStorage.removeItem('cv-camera-tracker-demo-v2');
    });
    await page.reload();
  });

  test('shows the expanded spreadsheet-style sample register', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Camera tracker');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(7);
    await expect(page.locator('#camera-stat-total')).toHaveText('07');
    await expect(page.locator('#camera-stat-active')).toHaveText('04');
    await expect(page.locator('#camera-stat-coordinates')).toHaveText('07');
    const townSquare = page.locator('#camera-table-body tr').filter({ hasText: 'Town square — overview' });
    await expect(townSquare).toContainText('CAM-001');
    await expect(townSquare).toContainText('08:32');
    await expect(townSquare).toContainText('Europe/Amsterdam');
    await expect(townSquare).toContainText('Dome');
    await expect(townSquare).toContainText('North-east');
    await expect(townSquare).toContainText('09:15');
  });

  test('searches by name, location, time, source and coordinates', async ({ page }) => {
    await page.locator('#camera-search').fill('Utrecht');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(1);
    await expect(page.locator('#camera-table-body')).toContainText('Station entrance');
    await page.locator('#camera-search').fill('18:03');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(1);
    await expect(page.locator('#camera-table-body')).toContainText('Market street');
    await page.locator('#camera-search').fill('record 052');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(1);
    await expect(page.locator('#camera-table-body')).toContainText('Market street');
    await page.locator('#camera-search').fill('51.19421');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(1);
    await expect(page.locator('#camera-table-body')).toContainText('Town square — overview');
  });

  test('filters by operational status and resets filters', async ({ page }) => {
    await page.locator('#camera-status-filter').selectOption('maintenance');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(2);
    await expect(page.locator('#camera-table-body')).toContainText('Public car park');
    await expect(page.locator('#camera-table-body')).toContainText('Riverside path');
    await page.locator('#camera-status-filter').selectOption('all');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(7);
    await expect(page.locator('#camera-status-filter')).toHaveValue('all');
  });

  test('clears a search that produces no results', async ({ page }) => {
    await page.locator('#camera-search').fill('no matching camera');
    await expect(page.locator('#camera-empty')).toBeVisible();
    await page.locator('#camera-clear-search').click();
    await expect(page.locator('#camera-empty')).toBeHidden();
    await expect(page.locator('#camera-table-body tr')).toHaveCount(7);
  });

  test('sorts the table by location and registration timestamp', async ({ page }) => {
    await page.locator('[data-camera-sort="location"]').click();
    await expect(page.locator('[data-sort-cell="location"]')).toHaveAttribute('aria-sort', 'ascending');
    const firstLocation = await page.locator('#camera-table-body tr').first().locator('td').nth(2).textContent();
    expect(firstLocation).toContain('Eindhoven');
    await page.locator('[data-camera-sort="date"]').click();
    await expect(page.locator('[data-sort-cell="date"]')).toHaveAttribute('aria-sort', 'descending');
    await expect(page.locator('#camera-table-body tr').first()).toContainText('Riverside path');
  });

  test('adds a fully described record and updates the overview', async ({ page }) => {
    await page.locator('#camera-add').click();
    await expect(page.locator('#camera-dialog')).toBeVisible();
    await expect(page.locator('#camera-code')).toHaveValue('CAM-008');
    await page.locator('#camera-name').fill('Riverside walkway');
    await page.locator('#camera-location').fill('Demo town · sample zone');
    await page.locator('#camera-address').fill('South embankment · pole 08');
    await page.locator('#camera-date').fill('2022-12-22');
    await page.locator('#camera-time').fill('21:45');
    await page.locator('#camera-timezone').selectOption('UTC');
    await page.locator('#camera-install-date').fill('2022-12-18');
    await page.locator('#camera-type').selectOption('ptz');
    await page.locator('#camera-status').selectOption('maintenance');
    await page.locator('#camera-latitude').fill('52.12345');
    await page.locator('#camera-longitude').fill('5.12345');
    await page.locator('#camera-direction').fill('North-west · path entrance');
    await page.locator('#camera-verified-date').fill('2022-12-23');
    await page.locator('#camera-verified-time').fill('07:20');
    await page.locator('#camera-operator').fill('Example park services');
    await page.locator('#camera-source').fill('Example record 088');
    await page.locator('#camera-notes').fill('Fictional test entry.');
    await page.locator('#camera-save').click();

    const newRow = page.locator('#camera-table-body tr').filter({ hasText: 'Riverside walkway' });
    await expect(newRow).toContainText('CAM-008');
    await expect(newRow).toContainText('21:45');
    await expect(newRow).toContainText('UTC');
    await expect(newRow).toContainText('PTZ');
    const maintenanceLabel = await page.locator('html').getAttribute('lang') === 'nl' ? 'In onderhoud' : 'Maintenance';
    await expect(newRow).toContainText(maintenanceLabel);
    await expect(newRow).toContainText('07:20');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(8);
    await expect(page.locator('#camera-stat-total')).toHaveText('08');
  });

  test('edits extended information on an existing record', async ({ page }) => {
    await page.locator('#camera-table-body tr').filter({ hasText: 'Station entrance' }).getByRole('button', { name: /Bewerken/ }).click();
    await page.locator('#camera-name').fill('Station entrance — revised');
    await page.locator('#camera-time').fill('12:34');
    await page.locator('#camera-timezone').selectOption('UTC');
    await page.locator('#camera-status').selectOption('maintenance');
    await page.locator('#camera-direction').fill('West · revised coverage');
    await page.locator('#camera-verified-time').fill('15:10');
    await page.locator('#camera-operator').fill('Revised example operator');
    await page.locator('#camera-save').click();
    const updatedRow = page.locator('#camera-table-body tr').filter({ hasText: 'Station entrance — revised' });
    await expect(updatedRow).toContainText('12:34');
    await expect(updatedRow).toContainText('UTC');
    const maintenanceLabel = await page.locator('html').getAttribute('lang') === 'nl' ? 'In onderhoud' : 'Maintenance';
    await expect(updatedRow).toContainText(maintenanceLabel);
    await expect(updatedRow).toContainText('West');
    await expect(updatedRow).toContainText('15:10');
  });

  test('exports the filtered register as CSV', async ({ page }) => {
    await page.locator('#camera-status-filter').selectOption('maintenance');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#camera-export').click();
    const download = await downloadPromise;
    const expectedFilename = await page.locator('html').getAttribute('lang') === 'nl'
      ? 'camera-register-voorbeeld.csv'
      : 'camera-register-sample.csv';
    expect(download.suggestedFilename()).toBe(expectedFilename);
  });

  test('deletes a record after confirmation', async ({ page }) => {
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#camera-table-body tr').filter({ hasText: 'Station entrance' }).getByRole('button', { name: /Verwijderen/ }).click();
    await expect(page.locator('#camera-table-body tr')).toHaveCount(6);
    await expect(page.locator('#camera-stat-total')).toHaveText('06');
    await expect(page.locator('#camera-table-body')).not.toContainText('Station entrance');
  });

  test('persists changes across reload and restores sample records', async ({ page }) => {
    await page.locator('#camera-add').click();
    await page.locator('#camera-name').fill('Persistent sample');
    await page.locator('#camera-location').fill('Example district');
    await page.locator('#camera-date').fill('2022-12-22');
    await page.locator('#camera-time').fill('10:15');
    await page.locator('#camera-latitude').fill('52');
    await page.locator('#camera-longitude').fill('5');
    await page.locator('#camera-save').click();
    await page.reload();
    await expect(page.locator('#camera-table-body')).toContainText('Persistent sample');
    page.on('dialog', dialog => dialog.accept());
    await page.locator('#camera-reset').click();
    await expect(page.locator('#camera-table-body tr')).toHaveCount(7);
    await expect(page.locator('#camera-table-body')).not.toContainText('Persistent sample');
  });

  test('rejects invalid coordinates through native form validation', async ({ page }) => {
    await page.locator('#camera-add').click();
    await page.locator('#camera-name').fill('Out of range');
    await page.locator('#camera-location').fill('Example district');
    await page.locator('#camera-date').fill('2022-12-22');
    await page.locator('#camera-time').fill('10:15');
    await page.locator('#camera-latitude').fill('100');
    await page.locator('#camera-longitude').fill('5');
    const valid = await page.locator('#camera-form').evaluate(form => form.checkValidity());
    expect(valid).toBe(false);
    await expect(page.locator('#camera-dialog')).toBeVisible();
  });

  test('migrates existing version-one records and supplies sensible defaults', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem('cv-camera-tracker-demo-v1', JSON.stringify([{
        id: 'legacy-1', name: 'Legacy sample', location: 'Example area', date: '2022-01-02',
        latitude: 52.1, longitude: 5.1, notes: 'Migrated from the earlier demo.',
      }]));
      localStorage.removeItem('cv-camera-tracker-demo-v2');
    });
    await page.reload();
    const legacyRow = page.locator('#camera-table-body tr').filter({ hasText: 'Legacy sample' });
    await expect(legacyRow).toContainText('CAM-001');
    await expect(legacyRow).toContainText('09:00');
    await expect(legacyRow).toContainText('Europe/Amsterdam');
  });

  test('English page is localised and switches language within the demo', async ({ page }) => {
    await page.goto('/en/camera.html');
    await expect(page.locator('h1')).toHaveText('Camera tracker');
    await expect(page.locator('#camera-add')).toHaveText(/Add camera/);
    await expect(page.locator('#camera-export')).toHaveText('Export CSV');
    await expect(page.locator('#camera-table-body tr')).toHaveCount(7);
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/camera\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });

  test('the sample register avoids horizontal page overflow on small screens', async ({ page }) => {
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/camera.html');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `Dutch page overflows at ${width}px`).toBe(false);
      await page.goto('/en/camera.html');
      const englishOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(englishOverflow, `English page overflows at ${width}px`).toBe(false);
    }
  });

  test('the edit dialog can be closed with Escape', async ({ page }) => {
    await page.locator('#camera-add').click();
    await expect(page.locator('#camera-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#camera-dialog')).toBeHidden();
  });
});
