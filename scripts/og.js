/* ==========================================================================
   og.js — generate the Open Graph share image (1200×630)
   Renders a small HTML template with the real fonts to PNG.
   ========================================================================== */

import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { stat } from 'node:fs/promises';

/* this file lives in scripts/, so projectDir is one level up */
const scriptDir  = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, '..');

const fontFraunces = pathToFileURL(resolve(projectDir, 'fonts', 'fraunces.woff2')).href;
const fontInter    = pathToFileURL(resolve(projectDir, 'fonts', 'inter.woff2')).href;

const output = resolve(projectDir, 'og.png');

const html = `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: "Fraunces";
    src: url("${fontFraunces}") format("woff2-variations");
    font-weight: 100 900;
  }
  @font-face {
    font-family: "InterVariable";
    src: url("${fontInter}") format("woff2-variations");
    font-weight: 100 900;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 1200px; height: 630px;
    background: oklch(0.983 0.006 85);
    color: oklch(0.225 0.012 70);
    font-family: "InterVariable", system-ui, sans-serif;
    overflow: hidden;
  }
  body {
    display: grid;
    grid-template-columns: 400px 1fr;
    position: relative;
  }
  .rail {
    padding: 72px 56px;
    border-right: 1px solid oklch(0.895 0.010 80);
    display: flex;
    flex-direction: column;
  }
  .eyebrow {
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: oklch(0.455 0.014 70);
  }
  h1 {
    font-family: "Fraunces", serif;
    font-size: 136px;
    line-height: 0.9;
    font-weight: 600;
    letter-spacing: -0.04em;
    font-variation-settings: "opsz" 144, "SOFT" 40;
    margin-top: auto;
  }
  .content {
    padding: 72px 64px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
  }
  .accent-bar {
    width: 56px;
    height: 3px;
    background: oklch(0.500 0.150 42);
    margin-bottom: 24px;
  }
  .role {
    font-size: 32px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }
  .stack {
    font-size: 22px;
    color: oklch(0.455 0.014 70);
    letter-spacing: 0.04em;
  }
  .footer {
    position: absolute;
    bottom: 48px;
    right: 64px;
    font-size: 15px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: oklch(0.455 0.014 70);
  }
</style>
</head>
<body>
  <div class="rail">
    <p class="eyebrow">Curriculum vitae — 2026</p>
    <h1>Marlon</h1>
  </div>
  <div class="content">
    <div class="accent-bar"></div>
    <p class="role">Junior software developer</p>
    <p class="stack">C# · Python · SQL</p>
  </div>
  <p class="footer">mzdev93.github.io/cv-site</p>
</body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });

  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  await page.screenshot({
    path: output,
    type: 'png',
    omitBackground: false,
  });

  const info = await stat(output);
  console.log(`Wrote ${output}`);
  console.log(`Size: ${(info.size / 1024).toFixed(1)} KB`);
} finally {
  await browser.close();
}