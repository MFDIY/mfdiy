import { createVar, fallbackVar, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { LABEL, LABEL_IN_SMALL } from './sizes.js';

/**
 * The theme's radius in pixels, worked out where a widget sets it (`vars: { [radius]: token('radius') }`)
 * and inherited as is: a radius in `cqmin` would otherwise measure whichever container a part sits
 * in, such as a bar's track, and come out a different size on every part of one widget.
 */
export const radius = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/**
 * The width of a widget's outline in pixels, set where a widget sets its own (`readout.line.width`,
 * 0018) and inherited by its parts, which leave room for it. A widget also sets it on the corner
 * box around it, so a press's ripple stays inside the outline.
 */
export const outline = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/**
 * How wide the numeric font's digits are, as a share of its size, for values sized to fill a width.
 * Each font has its own, set with the theme's numbers font (`applyTokens`); unless set, Martian
 * Mono's at the MFD's width (87.5 %).
 */
export const digitAdvance = createVar();

/**
 * The numbers font's digits blurred vertically, as a mask for a drum rolling fast (`url(…)`), set
 * with the theme's numbers font (`applyTokens`); unless set, or set to `initial`, Martian Mono's.
 */
export const drumBlur = createVar();

/** `digitAdvance`, or Martian Mono's. */
export const advance = fallbackVar(digitAdvance, '0.65');

/**
 * How far the numeric font's baseline sits above the bottom of a line set solid, as a share of its
 * size, set with the theme's numbers font (`applyTokens`); unless set, Martian Mono's.
 */
export const digitBaseline = createVar();

/** `digitBaseline`, or Martian Mono's. */
export const baselineDepth = fallbackVar(digitBaseline, '0.1');

/**
 * One cell of the page's grid (from a cell's edge to the next one's), worked out in pixels where the
 * page's grid measures it (`LayoutGrid`'s `measuresCell`) and inherited as is, by shared subgrids too.
 * Widgets size their spacing in it, so neighbours of any size line up inside as their boxes do (0018).
 */
export const pageCell = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/** `pageCell`, set only on a page, so a widget outside one (a story, the library) can fall back. */
export const cell = createVar();

/**
 * How many steps of the beat a widget is red while critical blinks, and how many it then takes to
 * fade into the wink: each widget sets them from its own tokens (`readout.blink.on`, …), and the
 * blink's clock reads them from the element (0018).
 */
export const blinkOn = createVar();

export const blinkFade = createVar();

/**
 * How long a blinking widget's colours take to change, set by the blink's clock from the fade, so a
 * wink cuts or fades as the theme says; unset, a change takes `transition` (0018).
 */
export const stateDuration = createVar();

/**
 * The size of a value's name, which the value's own size leaves room for: the same on every widget
 * of a page, so labels line up; smaller only in a widget less than 1.25 cells across. A share of the
 * cell, never pixels, so a page looks the same at any size, on the canvas as on the MFD (0018).
 */
export const labelFontSize = `min(${LABEL} * ${fallbackVar(cell, '25cqmin')}, ${LABEL_IN_SMALL * 100}cqmin)`;

export const label = style({
  color: token('text.dim'),
  fontSize: labelFontSize,
  letterSpacing: token('label.tracking'),
  textTransform: token('label.case') as 'uppercase'
});
