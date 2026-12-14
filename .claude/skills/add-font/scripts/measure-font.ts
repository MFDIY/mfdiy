/**
 * Measures a font's digits as `docs/research/mfd-fonts.md` says (the add-font skill): draws 0 to 9 in
 * Chromium from the woff2 a theme would load, at `tabular-nums`. Run from anywhere in the repository:
 *
 *   node .claude/skills/add-font/scripts/measure-font.ts <woff2> [--weight <100–900>] [--width <percent>]
 *
 * The woff2 is a path from the repository's root, such as `node_modules/@fontsource-variable/<slug>/files/<slug>-latin-wght-normal.woff2`;
 * `--width` needs a file with the width axis (`-standard-` holds both axes, `-wdth-` only width).
 * Prints each digit's width, whether they're tabular, the advance and the baseline, each as a share of
 * the size, and exits with 1 if the digits aren't tabular.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

process.chdir(execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim());

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { weight: { type: 'string', default: '400' }, width: { type: 'string', default: '100%' } }
});
const [file] = positionals;

if (!file || !existsSync(resolve(file))) {
  console.error('Give the path of a woff2 file.');
  process.exit(1);
}

const SIZE = 1000;
const font = readFileSync(resolve(file)).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage();

await page.setContent(`<style>
  @font-face { font-family: Measured; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; font-stretch: 25% 200%; }
  body { margin: 0; }
  div { font: ${values.weight} ${SIZE}px/1 Measured; font-stretch: ${values.width}; font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>
<div id="line"><span id="digit">0</span><span id="baseline" style="display: inline-block; height: 0; width: 0"></span></div>`);

const measured = await page.evaluate(async size => {
  await document.fonts.ready;

  const digit = document.getElementById('digit')!;
  const widths = Array.from({ length: 10 }, (_, value) => {
    digit.textContent = String(value);

    return digit.getBoundingClientRect().width / size;
  });
  const line = document.getElementById('line')!.getBoundingClientRect();
  const baseline = document.getElementById('baseline')!.getBoundingClientRect();

  return {
    baseline: (line.bottom - baseline.bottom) / size,
    loaded: document.fonts.check(`${size}px Measured`),
    widths
  };
}, SIZE);

await browser.close();

if (!measured.loaded) {
  console.error(`${file} didn't load as a font.`);
  process.exit(1);
}

const round = (value: number) => Math.round(value * 1000) / 1000;
const tabular = new Set(measured.widths.map(width => width.toFixed(4))).size === 1;

console.log(`Digits 0–9: ${measured.widths.map(width => width.toFixed(4)).join(' ')}`);
console.log(`Tabular: ${tabular ? 'yes' : 'no, so it fails "What a font must do"'}`);
console.log(`Advance: ${round(measured.widths[0]!)}`);
console.log(`Baseline: ${round(measured.baseline)}`);

process.exit(tabular ? 0 : 1);
