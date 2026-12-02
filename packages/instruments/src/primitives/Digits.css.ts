import { createVar, style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { drumBlurMask } from './drumBlur.js';

/** Leading zeros, dimmer than the digits that count (0022). */
export const zeros = style({
  color: token('readout.zeros')
});

export const cell = style({
  height: '1em'
});

/** The drum's position, in digits: the digit shown is this, modulo 10. A rising number rolls down. */
export const position = createVar();

/** Where the drum's digits end, in digits: always whole turns, so moving them changes nothing in view. */
export const offset = createVar();

export const strip = style({
  transform: `translateY(calc(1em * ${position}))`,
  transition: `transform ${token('duration')} ease-out`,

  '@media': {
    '(prefers-reduced-motion: reduce)': { transition: 'none' }
  }
});

/** How far a drum may lag behind its number, in digits, and so how many digits its strip holds. */
export const drumReach = 40;
export const drumLines = drumReach * 2 + 20;

export const drumDigits = style({
  transform: `translateY(calc(-1em * ${offset}))`,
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
