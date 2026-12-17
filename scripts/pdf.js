/* ==========================================================================
   pdf.js — reproducible CV PDF generation
   Generates cv.pdf from index.html using Chromium and print CSS.
   ========================================================================== */

import { chromium } from 'playwright';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { stat } from 'node:fs/promises';

/* this file lives in scripts/, so projectDir is one level up */
const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, '..');

const source = resolve(projectDir, 'index.html');
const output = resolve(projectDir, 'cv.pdf');
const url = pathToFileURL(source).href;

const sourceInfo = await stat(source).catch(() => {
  throw new Error(`Missing source file: ${source}`);
});

if (!sourceInfo.isFile()) {
  throw new Error(`Not a file: ${source}`);
}

let browser;

try {
  browser = await chromium.launch();

  const page = await browser.newPage();

  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error));

  await page.goto(url, { waitUntil: 'load' });

  await page.emulateMedia({ media: 'print' });

  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images)
        .filter(img => img.currentSrc || img.src)
        .map(img => img.decode().catch(() => {}))
    );
  });

  if (pageErrors.length) {
    throw new AggregateError(pageErrors, 'Page errors during render.');
  }

  await page.pdf({
    path: output,
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
  });

  const pdfInfo = await stat(output);
  if (!pdfInfo.isFile() || pdfInfo.size === 0) {
    throw new Error('PDF generation produced an empty file.');
  }

  console.log(`Wrote ${output}`);
  console.log(`Size: ${(pdfInfo.size / 1024).toFixed(1)} KB`);
} finally {
  await browser?.close();
}