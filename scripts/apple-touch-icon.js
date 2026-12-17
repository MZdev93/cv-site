/* ==========================================================================
   apple-touch-icon.js — generate the 180×180 iOS home-screen icon
   Run once after a design change; commit the resulting PNG.
   ========================================================================== */

import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { stat } from 'node:fs/promises';

const projectDir = dirname(fileURLToPath(import.meta.url));
const fontFraunces = pathToFileURL(resolve(projectDir, '..', 'fonts', 'fraunces.woff2')).href;
const output = resolve(projectDir, '..', 'apple-touch-icon.png');

const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: "Fraunces";
    src: url("${fontFraunces}") format("woff2-variations");
    font-weight: 100 900;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 180px; height: 180px; overflow: hidden; }
  body {
    background: oklch(0.500 0.150 42);
    color: oklch(0.983 0.006 85);
    display: grid;
    place-items: center;
    /* No border-radius: iOS applies its own rounding. A square PNG
       with a solid background is what Apple recommends. */
  }
  span {
    font-family: "Fraunces", serif;
    font-size: 120px;
    line-height: 1;
    font-style: italic;
    font-weight: 600;
    font-variation-settings: "opsz" 144, "SOFT" 40, "WONK" 1;
    translate: 0 -6px;
  }
</style>
</head>
<body><span>M</span></body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 180, height: 180 },
    deviceScaleFactor: 1,
  });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: output, type: 'png' });

  const info = await stat(output);
  console.log(`Wrote ${output}`);
  console.log(`Size: ${(info.size / 1024).toFixed(1)} KB`);
} finally {
  await browser.close();
}