import { style } from '@vanilla-extract/css';

import { chromeTokens } from '../../styles/themes/chrome.js';
import { uiVars } from '../../styles/vars.css.js';

/** The colour the logomark takes, set by `Logomark`'s `color`. */
export const colorProperty = '--logomark-color';

/**
 * The least contrast a colour needs on the chrome to be taken, as for large text and lit legends
 * on a standard theme (`themes.test.ts`).
 */
const leastContrast = 3;

const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);

/** A `#rrggbb` colour in CIE XYZ (D65), whose Y is the relative luminance WCAG's contrast counts. */
const toXyz = (hex: string): [number, number, number] => {
  const [r, g, b] = [1, 3, 5].map(index => toLinear(Number.parseInt(hex.slice(index, index + 2), 16) / 255)) as [
    number,
    number,
    number
  ];

  return [
    0.4124 * r + 0.3576 * g + 0.1805 * b,
    0.2126 * r + 0.7152 * g + 0.0722 * b,
    0.0193 * r + 0.1192 * g + 0.9505 * b
  ];
};

const [, surfaceLuminance] = toXyz(chromeTokens.surface);
const leastLuminance = leastContrast * (surfaceLuminance + 0.05) - 0.05;
const brand = toXyz(chromeTokens.accent);

/** 1 when the colour taken is light enough on the chrome, else 0. */
const legible = `clamp(0, (y - ${leastLuminance.toFixed(5)}) * 1000000, 1)`;

/**
 * The colour taken, or the brand's where it's too dark to read on the chrome (e.g. Paper's ink).
 * Worked out in CSS, so it holds for any colour a theme can give.
 */
const legibleColor = `color(from var(${colorProperty}, ${uiVars['accent']}) xyz-d65 ${(['x', 'y', 'z'] as const)
  .map((channel, index) => `calc(${channel} * ${legible} + ${brand[index]?.toFixed(5)} * (1 - ${legible}))`)
  .join(' ')})`;

/**
 * Wide, bold and tracked, with a faint glow in its own colour, as in the chrome's design
 * (design/brand.md). Its padding is part of it; the tracking after the last letter counts towards the
 * padding at the end.
 */
export const root = style({
  color: `var(${colorProperty}, ${uiVars['accent']})`,
  fontSize: uiVars['font.size.heading'],
  fontStretch: '112.5%',
  fontWeight: uiVars['font.weight.bold'],
  letterSpacing: '0.2em',
  lineHeight: 1,
  paddingInlineEnd: `calc(${uiVars['spacing.4x']} - 0.2em)`,
  paddingInlineStart: uiVars['spacing.4x'],
  textShadow: '0 0 10px color-mix(in srgb, currentColor 33%, transparent)',
  transitionDuration: uiVars['duration.long'],
  transitionProperty: 'color',
  transitionTimingFunction: 'ease-out',
  whiteSpace: 'nowrap',

  '@media': {
    '(prefers-reduced-motion: reduce)': {
      transitionDuration: '0s'
    }
  },

  '@supports': {
    '(color: color(from red xyz-d65 x y z))': {
      color: legibleColor
    }
  }
});
