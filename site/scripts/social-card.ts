import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';

/*
 * Photographs the social card (`social/index.html`) into the picture links to mfdiy.app show:
 * 1200 × 630, the card's 600 × 315 at twice the pixel density, with reduced motion, so no digit is
 * caught rolling. `--layout`, `--page`, `--seconds` and `--theme` pick the card; `--out` where it goes.
 */

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { values } = parseArgs({
  options: {
    layout: { type: 'string' },
    out: { default: resolve(site, 'public/social.png'), type: 'string' },
    page: { type: 'string' },
    seconds: { type: 'string' },
    theme: { type: 'string' }
  }
});
const query = new URLSearchParams(
  Object.entries({ layout: values.layout, page: values.page, seconds: values.seconds, theme: values.theme }).filter(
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
  mkdirSync(dirname(values.out), { recursive: true });
  await page.screenshot({ path: values.out });
  console.log(`Saved ${values.out}`);
} finally {
  await browser.close();
  await server.close();
}
