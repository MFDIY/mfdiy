import { createVar, keyframes, style } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { drumBlurMask } from './drumBlur.js';
import { labelFontSize } from './shared.css.js';
import { glow, transition } from './styleHelpers.js';

/** How many characters the value is sized for, so it fills the width without changing size as it changes. */
export const characters = createVar();

/** Martian Mono's advance at the MFD's width (87.5 %), as a share of its size. */
const ADVANCE = 0.65;
const WIDE = '(min-aspect-ratio: 3 / 1)';
const padding = '6cqmin';
const gap = '4cqmin';
const insideWidth = `(100cqi - 2 * ${padding} - 2 * ${token('border.width')})`;
const insideHeight = `(100cqh - 2 * ${padding} - 2 * ${token('border.width')})`;
const labelShare = '40cqi';

export const readout = style({
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  flexDirection: 'column',
  gap,
  padding,
  transition: transition('background-color', 'border-color', 'box-shadow'),

  selectors: {
    '&[data-boxed="false"]': { borderColor: 'transparent' },
    '&[data-state="critical"]': {
      backgroundColor: token('status.critical'),
      borderColor: token('status.critical'),
      boxShadow: glow(token('status.critical'))
    }
  },

  '@container': {
    [WIDE]: { alignItems: 'center', flexDirection: 'row' }
  }
});

export const header = style({
  alignItems: 'center',
  fontSize: labelFontSize,
  gap: '0.6em',

  '@container': {
    [WIDE]: { alignItems: 'flex-start', flexDirection: 'column', gap: 0, maxWidth: labelShare }
  }
});

export const label = style({
  color: token('readout.label'),
  transition: transition('color'),

  selectors: {
    [`${readout}[data-state="critical"] &`]: { color: token('status.critical.text') }
  }
});

export const unit = style({
  color: token('readout.unit'),
  transition: transition('color'),

  selectors: {
    [`${readout}[data-state="critical"] &`]: { color: token('status.critical.text') }
  }
});

export const value = style({
  color: token('readout.value'),
  flex: '0 1 auto',
  fontFamily: fontFamily('font.numeric'),
  fontSize: `min(${insideWidth} / (${ADVANCE} * ${characters}), ${insideHeight} - ${gap} - 1.2 * ${labelFontSize})`,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1,
  transition: transition('color'),

  selectors: {
    [`${readout}[data-state="warning"] &`]: { color: token('status.warning') },
    [`${readout}[data-state="critical"] &`]: { color: token('status.critical.text') }
  },

  '@container': {
    [WIDE]: {
      flex: '1 1 0',
      fontSize: `min((${insideWidth} - ${labelShare} - ${gap}) / (${ADVANCE} * ${characters}), ${insideHeight})`
    }
  }
});

export const zeros = style({
  color: token('readout.zeros'),

  selectors: {
    [`${readout}:is([data-state="warning"], [data-state="critical"]) &`]: { color: 'inherit', opacity: 0.5 }
  }
});

export const cell = style({
  height: '1em'
});

/** The drum's position, in digits: the digit shown is this, modulo 10. */
export const position = createVar();

/** Where the drum's digits start, in digits: always whole turns, so moving them changes nothing in view. */
export const offset = createVar();

export const strip = style({
  transform: `translateY(calc(-1em * ${position}))`,
  transition: `transform ${token('duration')} ease-out`,

  '@media': {
    '(prefers-reduced-motion: reduce)': { transition: 'none' }
  }
});

/** How far a drum may lag behind its number, in digits, and so how many digits its strip holds. */
export const drumReach = 40;
export const drumLines = drumReach * 2 + 20;

export const drumDigits = style({
  transform: `translateY(calc(1em * ${offset}))`,
  willChange: 'transform'
});

/** How strongly a roll blurs, by how far it went; fixed values, so the blur runs off the main thread. */
export const blurLevels = [1, 2, 3] as const;

export type BlurLevel = (typeof blurLevels)[number];

const fade = (level: BlurLevel) =>
  style({
    animation: `${keyframes({
      from: { filter: `blur(${(0.017 * level).toFixed(3)}em)` },
      to: { filter: 'blur(0)' }
    })} ${token('duration')} ease-out`,

    '@media': {
      '(prefers-reduced-motion: reduce)': { animation: 'none' }
    }
  });

/*
 * Two identical animations per level, swapped on every roll, so a new roll restarts the fade without
 * remounting anything.
 */
export const blurFade = Object.fromEntries(
  blurLevels.flatMap(level => [
    [`${level}-even`, fade(level)],
    [`${level}-odd`, fade(level)]
  ])
) as Record<`${BlurLevel}-${'even' | 'odd'}`, string>;

export const blurredDigits = style({
  backgroundColor: 'currentColor',
  height: `${drumLines}em`,
  maskImage: `url(${drumBlurMask})`,
  maskPosition: '0 0',
  maskRepeat: 'repeat-y',
  maskSize: '100% 10em',
  opacity: 0
});

const opacityFade = (from: number, to: number) =>
  style({
    animation: `${keyframes({ from: { opacity: from }, to: { opacity: to } })} ${token('duration')} ease-out`,

    '@media': {
      '(prefers-reduced-motion: reduce)': { animation: 'none' }
    }
  });

const opacityFades = (from: (level: BlurLevel) => number, to: number) =>
  Object.fromEntries(
    blurLevels.flatMap(level => [
      [`${level}-even`, opacityFade(from(level), to)],
      [`${level}-odd`, opacityFade(from(level), to)]
    ])
  ) as Record<`${BlurLevel}-${'even' | 'odd'}`, string>;

export const blurredFade = opacityFades(level => level / blurLevels.length, 0);
export const sharpFade = opacityFades(level => 1 - (0.85 * level) / blurLevels.length, 1);
