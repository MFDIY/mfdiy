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

/**
 * One cell of the page's grid (from a cell's edge to the next one's), worked out in pixels where the
 * page's grid measures it (`LayoutGrid`'s `measuresCell`) and inherited as is, by shared subgrids too.
 * Widgets size their spacing in it, so neighbours of any size line up inside as their boxes do (0018).
 */
export const pageCell = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/**
 * How far the builder's canvas is zoomed in from fitting the page, which it lays out again at each
 * zoom (0024): 1 everywhere else. A widget's least and greatest sizes in pixels (`pixels`) grow with
 * it, so zooming magnifies a widget rather than laying it out anew, as its cell grows (0018).
 */
export const zoom = createVar({ syntax: '<number>', inherits: true, initialValue: '1' });

/** `pageCell`, set only on a page, so a widget outside one (a story, the library) can fall back. */
export const cell = createVar();

/**
 * The size of a value's name, which the value's own size leaves room for: the same on every widget
 * of a page, and at most 18 px, so labels line up; smaller only in a widget less than 2 cells across.
 */
export const labelFontSize = `clamp(9px * ${zoom}, min(0.48 * ${fallbackVar(cell, '25cqmin')}, 24cqmin), 18px * ${zoom})`;

export const label = style({
  color: token('text.dim'),
  fontSize: labelFontSize,
  letterSpacing: token('label.tracking'),
  textTransform: token('label.case') as 'uppercase'
});
