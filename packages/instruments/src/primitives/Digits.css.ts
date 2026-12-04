import { createVar, fallbackVar, globalStyle, style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { drumBlurMask } from './drumBlur.js';
import { drumBlur } from './shared.css.js';
import { transition, TRANSITION } from './styleHelpers.js';

/** The colour of leading zeros, set by the widget showing the digits (`readout.zeros`, `bar.zeros`). */
export const zerosColor = createVar();

/** Leading zeros, dimmer than the digits that count (0022). */
export const zeros = style({
  color: fallbackVar(zerosColor, token('zeros'))
});

/**
 * What the digits are drawn on, so inverted decimals can take it as their ink: the surface unless
 * the widget showing them sets it, e.g. its critical red or, over a bar's track, the track's colour.
 */
export const behindColor = createVar();

/**
 * A number's decimals, set apart from its whole digits in place of a decimal separator (0018). Their
 * look is on trial (`DecimalsLook`): inverted, in the digits' colour with the digits in what's
 * behind them, as an odometer's tenths wheel; underlined; or smaller and raised.
 */
export const fraction = style({
  transition: transition('background-color', 'box-shadow'),

  selectors: {
    '&[data-look="inverted"]': { backgroundColor: 'currentColor' },
    '&[data-look="underlined"]': { boxShadow: 'inset 0 -0.08em currentColor' },
    '&[data-look="smaller"]': { alignSelf: 'flex-start', fontSize: '0.6em' }
  }
});

/** Each drum of inverted decimals, inked in what's behind the number. */
export const invertedDecimal = `${fraction}[data-look="inverted"] > *`;

globalStyle(invertedDecimal, {
  color: fallbackVar(behindColor, token('surface')),
  transition: transition('color')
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
