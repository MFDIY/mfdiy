import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { drumBlurMask } from './drumBlur.js';
import { baselineDepth, drumBlur } from './shared.css.js';
import { FRACTION_SCALE } from './sizes.js';
import { TRANSITION } from './styleHelpers.js';

/** The colour of leading zeros, set by the widget showing the digits (`readout.zeros`, `bar.zeros`). */
export const zerosColor = createVar();

/** Leading zeros, dimmer than the digits that count (design/numbers.md). */
export const zeros = style({
  color: fallbackVar(zerosColor, token('zeros'))
});

/**
 * One digit's height on a drum: an em, rounded to whole pixels. Each drum shows its digit from a
 * line of its strip that depends on the digit, so a strip moved by fractions of a pixel left some
 * digits a pixel out of line with the rest once drawn; whole pixels keep them all in line.
 */
const step = 'round(1em, 1px)';

export const cell = style({
  height: step,
  lineHeight: step
});

/** The drum's position, in digits: the digit shown is this, modulo 10. A rising number rolls down. */
export const position = createVar();

/** Where the drum's digits end, in digits: always whole turns, so moving them changes nothing in view. */
export const offset = createVar();

/**
 * The drum's digits, moved by their own height, one `step`, rather than by a length: a length
 * changes with the size of the widget, and so rolled the drums whenever it was laid out anew, as
 * when a page or the canvas's zoom changes, and not only when the digit did.
 */
export const strip = style({
  transform: `translateY(calc(${position} * 100%))`,
  transition: `transform ${TRANSITION} ease-out`,

  '@media': {
    '(prefers-reduced-motion: reduce)': { transition: 'none' }
  }
});

/** How far a drum may lag behind its number, in digits, and so how many digits its strip holds. */
export const drumReach = 40;
export const drumLines = drumReach * 2 + 20;

export const drumDigits = style({
  transform: `translateY(calc(${step} * -1 * ${offset}))`,
  willChange: 'transform'
});

/** How strongly a drum blurs, by how fast it rolls; fixed steps, so the fades run off the main thread. */
export const blurLevels = [1, 2, 3] as const;

export type BlurLevel = (typeof blurLevels)[number];

/**
 * The drum's digits blurred only vertically, in their own colour, from the numbers font's mask
 * (Martian Mono's unless a theme names another); never drawn with reduced motion.
 */
export const blurredDigits = style({
  backgroundColor: 'currentColor',
  height: `calc(${step} * ${drumLines})`,
  maskImage: fallbackVar(drumBlur, `url(${drumBlurMask})`),
  maskPosition: '0 0',
  maskRepeat: 'repeat-y',
  maskSize: `100% calc(${step} * 10)`,

  '@media': {
    '(prefers-reduced-motion: reduce)': { display: 'none' }
  }
});

/**
 * Opacity held while a drum rolls at a level, easing back when it changes, e.g. as the drum stops.
 *
 * Never by restarting a fade with every number, which triples the time spent on styles.
 */
const blurOpacity = (opacities: Record<0 | BlurLevel, number>) =>
  styleVariants(opacities, opacity => ({
    opacity,
    transition: `opacity ${TRANSITION} ease-out`
  }));

export const blurredOpacity = blurOpacity({ 0: 0, 1: 0.5, 2: 0.8, 3: 1 });

/**
 * A number's decimals, in place of a decimal separator: smaller, by `FRACTION_SCALE`, on the whole
 * digits' baseline. Lines set solid align at the bottom, where a smaller digit's baseline sits lower,
 * so they're lifted by the difference, from the numbers font's baseline depth.
 *
 * Not inverted or underlined at full size, which reads as just more digits.
 */
export const fraction = style({
  alignSelf: 'flex-end',
  fontSize: `${FRACTION_SCALE}em`,
  transform: `translateY(calc(-1 * (1 / ${FRACTION_SCALE} - 1) * ${baselineDepth} * 1em))`
});
