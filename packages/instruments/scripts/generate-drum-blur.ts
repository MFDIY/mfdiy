import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { VT323_SIZE } from '../src/theme/fontSize.js';

/**
 * Writes the digits of a drum, blurred only vertically, as alpha masks the Readout fills with the
 * digits' own colour while a drum rolls fast (widgets/digits.md), one per bundled font
 * (themes/fonts.md): Martian Mono's, the default, inline in `src/primitives/drumBlur.ts`; every other
 * font's as a PNG in `src/primitives/drumBlur/`, listed in `src/primitives/drumBlurMasks.ts`, so an
 * MFD fetches only the one its numbers font needs. Drawn in Chromium from each font's Latin file at
 * the MFD's width, the way CSS lays the drum out (one digit per line, line height 1, counting down
 * from 0: 0, 9, 8 … 1, so a rising number rolls down), and blurred around from the last line back to
 * the first, so it repeats without a seam. Run `npm run drum-blur -w @mfdiy/instruments` after
 * changing the fonts or the blur.
 */
const PIXELS_PER_EM = 64;
/** Chosen by the maintainer over 0.3 em (widgets/digits.md). */
const SIGMA_EM = 0.18;
const STRETCH = 'semi-condensed';

const here = dirname(fileURLToPath(import.meta.url));
const modules = join(here, '../../../node_modules');

/** Each bundled font: its name in a theme, the file its digits are drawn from, and the PNG's name. */
const sources: { file: string; name?: string; sizeAdjust?: string; slug: string }[] = [
  { file: join(here, '../../ui/src/fonts/MartianMono.woff2'), name: 'Martian Mono', slug: 'martian-mono' },
  { file: join(here, '../src/theme/fonts/VT323-latin.woff2'), name: 'VT323', sizeAdjust: VT323_SIZE, slug: 'vt323' },
  ...['azeret-mono', 'jetbrains-mono', 'jost', 'oxanium', 'saira', 'space-grotesk'].map(slug => ({
    file: join(modules, `@fontsource-variable/${slug}/files/${slug}-latin-wght-normal.woff2`),
    slug
  })),
  ...['barlow-condensed', 'ibm-plex-mono', 'space-mono'].map(slug => ({
    file: join(modules, `@fontsource/${slug}/files/${slug}-latin-400-normal.woff2`),
    slug
  }))
];

const fonts = sources.map(font => ({
  ...font,
  name:
    font.name ??
    {
      'azeret-mono': 'Azeret Mono',
      'barlow-condensed': 'Barlow Condensed',
      'ibm-plex-mono': 'IBM Plex Mono',
      'jetbrains-mono': 'JetBrains Mono',
      jost: 'Jost',
      oxanium: 'Oxanium',
      saira: 'Saira',
      'space-grotesk': 'Space Grotesk',
      'space-mono': 'Space Mono'
    }[font.slug]!
}));

const browser = await chromium.launch();
const page = await browser.newPage();

await page.setContent(
  `<style>${fonts
    .map(
      font =>
        `@font-face { font-family: '${font.name}'; font-stretch: 75% 112.5%; font-weight: 100 800;${font.sizeAdjust ? ` size-adjust: ${font.sizeAdjust};` : ''} src: url(data:font/woff2;base64,${readFileSync(font.file).toString('base64')}) format('woff2'); }`
    )
    .join('\n')}</style>`
);

/**
 * Lays the digits out as the drum does, in tabular figures (which a canvas can't ask a font for),
 * screenshots them on a transparent background, and blurs the screenshot's alpha vertically.
 */
async function draw(family: string, sigmaEm: number) {
  const advance = await page.evaluate(
    async ({ family, pixelsPerEm, stretch }) => {
      await document.fonts.load(`${pixelsPerEm}px "${family}"`);

      const drum = document.createElement('div');

      drum.id = 'drum';
      Object.assign(drum.style, {
        color: '#fff',
        fontFamily: `"${family}"`,
        fontSize: `${pixelsPerEm}px`,
        fontStretch: stretch,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: `${pixelsPerEm}px`,
        position: 'absolute',
        whiteSpace: 'pre',
        width: 'max-content'
      });
      drum.textContent = Array.from({ length: 10 }, (_, line) => String((10 - line) % 10)).join('\n');
      document.getElementById('drum')?.remove();
      document.body.append(drum);

      return drum.getBoundingClientRect().width / pixelsPerEm;
    },
    { family, pixelsPerEm: PIXELS_PER_EM, stretch: STRETCH }
  );
  const shot = await page.locator('#drum').screenshot({ omitBackground: true });

  const url = await page.evaluate(
    async ({ pixelsPerEm, shot, sigmaEm }) => {
      const image = new Image();

      image.src = `data:image/png;base64,${shot}`;
      await image.decode();

      const width = image.width;
      const height = pixelsPerEm * 10;
      const canvas = document.createElement('canvas');

      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext('2d')!;

      context.drawImage(image, 0, 0);

      const source = context.getImageData(0, 0, width, height);
      const sigma = sigmaEm * pixelsPerEm;
      const radius = Math.ceil(sigma * 3);
      const kernel = Array.from({ length: radius * 2 + 1 }, (_, index) =>
        Math.exp(-((index - radius) ** 2) / (2 * sigma ** 2))
      );
      const total = kernel.reduce((sum, weight) => sum + weight, 0);
      const blurred = new Uint8ClampedArray(source.data.length);

      for (let x = 0; x < width; x += 1) {
        for (let y = 0; y < height; y += 1) {
          let alpha = 0;

          for (let index = 0; index < kernel.length; index += 1) {
            const from = (((y + index - radius) % height) + height) % height;

            alpha += source.data[(from * width + x) * 4 + 3]! * kernel[index]!;
          }

          const offset = (y * width + x) * 4;

          blurred[offset] = 255;
          blurred[offset + 1] = 255;
          blurred[offset + 2] = 255;
          blurred[offset + 3] = alpha / total;
        }
      }

      context.putImageData(new ImageData(blurred, width, height), 0, 0);

      return canvas.toDataURL('image/png');
    },
    { pixelsPerEm: PIXELS_PER_EM, shot: shot.toString('base64'), sigmaEm }
  );

  return { advance, url };
}

const folder = join(here, '../src/primitives/drumBlur');

mkdirSync(folder, { recursive: true });

const others: { name: string; slug: string; variable: string }[] = [];

for (const font of fonts) {
  const png = await draw(font.name, SIGMA_EM);

  if (font.name === 'Martian Mono') {
    writeFileSync(
      join(here, '../src/primitives/drumBlur.ts'),
      `/*
 * Generated by \`npm run drum-blur -w @mfdiy/instruments\` (scripts/generate-drum-blur.ts): Martian
 * Mono's digits from 0 down to 1 at 87.5 % width, one per em, blurred vertically by ${SIGMA_EM} em, as an alpha mask.
 */
export const drumBlurMask = '${png.url}';
`
    );
  } else {
    writeFileSync(join(folder, `${font.slug}.png`), Buffer.from(png.url.split(',')[1]!, 'base64'));
    others.push({
      name: font.name,
      slug: font.slug,
      variable: font.slug.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())
    });
  }

  console.log(`${font.name}: ${Math.round((png.url.length * 3) / 4 / 1024)} kB, advance ${png.advance.toFixed(3)} em`);
}

await browser.close();

writeFileSync(
  join(here, '../src/primitives/drumBlurMasks.ts'),
  `/// <reference types="vite/client" />
/*
 * Generated by \`npm run drum-blur -w @mfdiy/instruments\` (scripts/generate-drum-blur.ts): each
 * bundled font's digits but Martian Mono's (\`drumBlur.ts\`), blurred vertically by ${SIGMA_EM} em, as an
 * alpha mask in a PNG of its own, fetched only when a theme's numbers font is that font.
 */
import type { BundledFont } from '@mfdiy/schema';

${others.map(font => `import ${font.variable} from './drumBlur/${font.slug}.png';`).join('\n')}

export const drumBlurMasks: Record<Exclude<BundledFont, 'Martian Mono'>, string> = {
${others.map(font => `  '${font.name}': ${font.variable}`).join(',\n')}
};
`
);
