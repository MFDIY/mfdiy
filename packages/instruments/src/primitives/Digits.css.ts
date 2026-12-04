import { createVar, fallbackVar, globalStyle, style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { drumBlurMask } from './drumBlur.js';
import { drumBlur } from './shared.css.js';
import { FRACTION_SCALE } from './sizes.js';
import { TRANSITION } from './styleHelpers.js';

/** The colour of leading zeros, set by the widget showing the digits (`readout.zeros`, `bar.zeros`). */
export const zerosColor = createVar();

/** Leading zeros, dimmer than the digits that count (0022). */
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

export const strip = style({
  transform: `translateY(calc(${step} * ${position}))`,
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

/** Opacity held while a drum rolls at a level, easing back when it changes, e.g. as the drum stops. */
const blurOpacity = (opacities: Record<0 | BlurLevel, number>) =>
  styleVariants(opacities, opacity => ({
    opacity,
    transition: `opacity ${TRANSITION} ease-out`
  }));

export const blurredOpacity = blurOpacity({ 0: 0, 1: 0.5, 2: 0.8, 3: 1 });

/**
 * How far a digit's baseline sits above the bottom of its line, in ems: Martian Mono's, measured.
 * Other fonts differ a little; if the baseline look is chosen, it becomes the font's own, as its
 * digit width is (`digitAdvance`).
 */
const BASELINE_DEPTH = 0.2;

/** The whole digits' line, in the decimals' ems, rounded to whole pixels as a drum's step is. */
const wholeLine = `round(calc(1em / ${FRACTION_SCALE}), 1px)`;

/** In the window look, how much of the line above and below a decimal its neighbours show in. */
const peek = `calc((${wholeLine} - ${step}) / 2)`;

/**
 * A number's decimals, set apart from its whole digits in place of a decimal separator (0018):
 * smaller, by `FRACTION_SCALE`. Where they sit is on trial (`DecimalsLook`): raised to the whole
 * digits' top; on their baseline; or in a window as tall as the whole digits, centred, the digits
 * above and below peeking in and fading out, as on an altimeter's drum.
 */
export const fraction = style({
  fontSize: `${FRACTION_SCALE}em`,

  selectors: {
    '&[data-look="raised"]': { alignSelf: 'flex-start' },
    '&[data-look="baseline"]': {
      alignSelf: 'flex-end',
      transform: `translateY(calc(-1 * (1 / ${FRACTION_SCALE} - 1) * ${BASELINE_DEPTH}em))`
    },
    '&[data-look="window"]': { alignSelf: 'flex-end' }
  }
});

globalStyle(`${fraction}[data-look="window"] > ${cell}`, {
  height: wholeLine,
  maskImage: `linear-gradient(to bottom, transparent, rgb(0 0 0 / 0.45) ${peek}, #000 ${peek}, #000 calc(100% - ${peek}), rgb(0 0 0 / 0.45) calc(100% - ${peek}), transparent)`
});

globalStyle(`${fraction}[data-look="window"] > ${cell} > ${strip}`, {
  top: peek
});
