import { test, expect } from '@playwright/test';

test.describe('Presentation trainer project showcase', () => {
  test('Dutch showcase explains the original project and its four analysis areas', async ({ page }) => {
    await page.goto('/presentation.html');

    await expect(page.locator('h1')).toHaveText('Presentatietrainer');
    await expect(page.locator('#presentation-project-heading')).toContainText('Oefenen met meer dan alleen de woorden');
    await expect(page.locator('#presentation-showcase-heading')).toContainText('De applicatie in beeld');
    await expect(page.locator('.presentation-shot')).toHaveCount(6);
    await expect(page.locator('.presentation-shot img')).toHaveCount(6);
    await expect(page.locator('[data-gallery-open]')).toHaveCount(6);
    await expect(page.locator('.presentation-shot img').first()).toHaveAttribute('width', '1920');
    await expect(page.locator('.presentation-shot img').first()).toHaveAttribute('height', '1030');
    await expect(page.locator('.presentation-shot img').first()).toHaveAttribute('src', 'assets/presentation-trainer/screenshot-01.png');
    await expect(page.locator('#trainer-components-heading')).toContainText('Wat werd er geanalyseerd');
    await expect(page.locator('.trainer-component-card')).toHaveCount(4);
    await expect(page.locator('.trainer-component-card').nth(0)).toContainText('Stem en uitspraak');
    await expect(page.locator('.trainer-component-card').nth(1)).toContainText('Gezichtsdetectie');
    await expect(page.locator('.trainer-component-card').nth(2)).toContainText('Oogdetectie');
    await expect(page.locator('.trainer-component-card').nth(3)).toContainText('Lichaamshouding');
    await expect(page.locator('#trainer-showcase-note-heading')).toBeVisible();
  });

  test('showcase does not request camera, microphone, or external detection models', async ({ page }) => {
    const requests = [];
    page.on('request', request => requests.push(request.url()));
    await page.goto('/presentation.html');

    await expect(page.locator('video')).toHaveCount(0);
    await expect(page.locator('textarea')).toHaveCount(0);
    await expect(page.locator('#theme-toggle')).toHaveCount(1);
    await expect(page.locator('[data-gallery-open]')).toHaveCount(6);
    expect(requests.some(url => /mediapipe|speech|vision_bundle|\.task(?:$|\?)/i.test(url))).toBe(false);
    await expect(page.locator('body')).toContainText('geen werkende versie van de oorspronkelijke software');
  });

  test('English showcase is localised and the language switch stays on this project', async ({ page }) => {
    await page.goto('/en/presentation.html');

    await expect(page.locator('h1')).toHaveText('Presentation trainer');
    await expect(page.locator('#presentation-project-heading')).toContainText('Practising more than just the words');
    await expect(page.locator('#presentation-showcase-heading')).toContainText('The application in screenshots');
    await expect(page.locator('.presentation-shot')).toHaveCount(6);
    await expect(page.locator('.trainer-component-card')).toHaveCount(4);
    await expect(page.locator('#trainer-showcase-note-heading')).toHaveText('About this showcase');
    await page.locator('.lang-switch a[lang="nl"]').click();
    await expect(page).toHaveURL(/\/presentation\.html$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  });


  test('an original screenshot opens in the accessible lightbox when PNGs are installed', async ({ page }) => {
    await page.goto('/presentation.html');
    const firstImage = page.locator('.presentation-shot img').first();
    await expect(firstImage).toBeAttached();
    await firstImage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const hasImage = await firstImage.evaluate(image => image.complete && image.naturalWidth > 0);
    test.skip(!hasImage, 'Add assets/presentation-trainer/screenshot-01.png to enable this test.');

    await page.locator('[data-gallery-open]').first().click();
    await expect(page.locator('[data-presentation-lightbox]')).toBeVisible();
    await expect(page.locator('[data-gallery-large]')).toHaveAttribute('src', /screenshot-01\.png$/);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-presentation-lightbox]')).not.toBeVisible();
  });

  test('both language pages avoid horizontal overflow at narrow widths', async ({ page }) => {
    for (const route of ['/presentation.html', '/en/presentation.html']) {
      await page.goto(route);
      for (const width of [320, 360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        expect(overflow, `${route} overflows at ${width}px`).toBe(false);
      }
    }
  });
});
