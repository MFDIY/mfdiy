import { createVar, fallbackVar, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

/**
 * The theme's radius in pixels, worked out where a widget sets it (`vars: { [radius]: token('radius') }`)
 * and inherited as is: a radius in `cqmin` would otherwise measure whichever container a part sits
 * in, such as a bar's track, and come out a different size on every part of one widget.
 */
export const radius = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/**
 * How wide the numeric font's digits are, as a share of its size, for values sized to fill a width.
 * Each font has its own; unless set, Martian Mono's at the MFD's width (87.5 %).
 */
export const digitAdvance = createVar();

/** `digitAdvance`, or Martian Mono's. */
export const advance = fallbackVar(digitAdvance, '0.65');

/** The size of a value's name, which the value's own size leaves room for. */
export const labelFontSize = 'clamp(9px, 12cqmin, 18px)';

export const label = style({
  color: token('text.dim'),
  fontSize: labelFontSize,
  letterSpacing: token('label.tracking'),
  textTransform: token('label.case') as 'uppercase'
});
