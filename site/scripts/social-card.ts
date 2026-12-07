import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';

/*
 * Photographs the social card (`social/index.html`) into the picture links to mfdiy.app show:
 * 1200 × 630, the card's 600 × 315 at twice the pixel density, with reduced motion, so no digit is
 * caught rolling. `--background` and `--theme` pick the card, `--out` where it goes. It prints the
 * size of the MFD's area, for choosing the showcase's grid (`SHOWCASE_GRID`).
 */

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { values } = parseArgs({
  options: {
    background: { type: 'string' },
    out: { default: resolve(site, 'public/social.png'), type: 'string' },
    theme: { type: 'string' }
  }
});
const query = new URLSearchParams(
  Object.entries({ background: values.background, theme: values.theme }).filter(
    (entry): entry is [string, string] => entry[1] !== undefined
  )
);

const server = await createServer({ configFile: resolve(site, 'vite.config.ts'), root: site, server: { port: 0 } });

await server.listen();

const address = server.resolvedUrls?.local[0];
const browser = await chromium.launch();

try {
  const page = await browser.newPage({
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
    viewport: { height: 315, width: 600 }
  });

  await page.goto(`${address}social/?${query}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);

  const area = await page.locator('[data-mfd]').boundingBox();

  if (area) {
    console.log(`The MFD's area: ${area.width} × ${area.height} px, ${(area.width / area.height).toFixed(3)}:1`);
  }

  mkdirSync(dirname(values.out), { recursive: true });
  await page.screenshot({ path: values.out });
  console.log(`Saved ${values.out}`);
} finally {
  await browser.close();
  await server.close();
}
