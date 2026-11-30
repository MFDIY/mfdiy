import { createVar, globalStyle, style, styleVariants } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { fill as traceFill } from './Trace.css.js';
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
/** The value's size, and so its height: the most characters it's sized for across, up to the height under the label. */
const valueSize = `min(${insideWidth} / (${ADVANCE} * ${characters}), ${insideHeight} - ${gap} - 1.2 * ${labelFontSize})`;
/** The value's size in a wide cell, next to the label. */
const wideValueSize = `min((${insideWidth} - ${labelShare} - ${gap}) / (${ADVANCE} * ${characters}), ${insideHeight})`;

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

/**
 * Behind the value, exactly as high as its digits, inside the same margins as the label and digits,
 * so the label and unit always stay clear of it. In a wide cell it starts after the label.
 */
export const surface = style({
  bottom: padding,
  color: token('history'),
  height: valueSize,
  left: padding,
  opacity: 0.85,
  position: 'absolute',
  right: padding,
  transition: transition('color'),

  '@container': {
    [WIDE]: {
      bottom: 'auto',
      height: wideValueSize,
      left: `calc(${padding} + ${labelShare} + ${gap})`,
      top: `calc(50% - ${wideValueSize} / 2)`
    }
  },

  selectors: {
    [`${readout}[data-state="critical"] &`]: { color: token('status.critical.text') }
  }
});

/** Temporary: from the top of the digits down to the readout's bottom edge, and out to its sides. */
export const surfaceToEdges = style({
  bottom: 0,
  height: `calc(${valueSize} + ${padding})`,
  left: 0,
  right: 0,

  '@container': {
    [WIDE]: {
      bottom: 0,
      height: 'auto',
      left: `calc(${padding} + ${labelShare} + ${gap})`,
      right: 0
    }
  }
});

/** On a critical readout's red, the whole surface takes the readout's text colour, as red on red can't be seen. */
globalStyle(`${readout}[data-state="critical"] ${surface} *`, { color: 'inherit' });

/** A critical readout shows only its history's line, never an area that would dim its red (0018). */
globalStyle(`${readout}[data-state="critical"] ${surface} .${traceFill}`, { display: 'none' });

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
  fontSize: valueSize,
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
      fontSize: wideValueSize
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

/** How strongly a drum blurs, by how fast it rolls; fixed steps, so the fades run off the main thread. */
export const blurLevels = [1, 2, 3] as const;

export type BlurLevel = (typeof blurLevels)[number];

/** The drum's digits blurred only vertically, in their own colour; never drawn with reduced motion. */
export const blurredDigits = style({
  backgroundColor: 'currentColor',
  height: `${drumLines}em`,
  maskImage: `url(${drumBlurMask})`,
  maskPosition: '0 0',
  maskRepeat: 'repeat-y',
  maskSize: '100% 10em',

  '@media': {
    '(prefers-reduced-motion: reduce)': { display: 'none' }
  }
});

/** Opacity held while a drum rolls at a level, easing back when it changes, e.g. as the drum stops. */
const blurOpacity = (opacities: Record<0 | BlurLevel, number>) =>
  styleVariants(opacities, opacity => ({
    opacity,
    transition: `opacity ${token('duration')} ease-out`
  }));

export const blurredOpacity = blurOpacity({ 0: 0, 1: 0.5, 2: 0.8, 3: 1 });
