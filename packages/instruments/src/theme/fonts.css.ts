import { globalFontFace } from '@vanilla-extract/css';

import { VT323_SIZE } from './fontSize.js';

/**
 * VT323 (the VT323 Project Authors, SIL Open Font License; see `./fonts/VT323-OFL.txt`), a copy of
 * a DEC VT320 terminal's font, for the CRT themes (themes/fonts.md). Its letters are small for its
 * size, so it's drawn at 125 %, its capitals as tall as other fonts' (0.70 em), and a label is as
 * large in it as in any other font; its width and baseline in `fonts.ts` are measured at that size.
 * Bundled here rather than through Fontsource, whose faces can't be resized.
 */
const vt323 = [
  {
    file: 'VT323-vietnamese.woff2',
    range:
      'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB'
  },
  {
    file: 'VT323-latin-ext.woff2',
    range:
      'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'
  },
  {
    file: 'VT323-latin.woff2',
    range:
      'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
  }
];

for (const { file, range } of vt323) {
  globalFontFace('VT323', {
    fontDisplay: 'swap',
    fontStyle: 'normal',
    fontWeight: '400',
    sizeAdjust: VT323_SIZE,
    src: `url('./fonts/${file}') format('woff2')`,
    unicodeRange: range
  });
}
