import { createVar, fallbackVar, globalStyle, style } from '@vanilla-extract/css';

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
 * widgets/sizing.md) and inherited by its parts, which leave room for it. A widget also sets it on
 * the corner box around it, so a press's ripple stays inside the outline.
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

const devicePixelVar = createVar();

/**
 * One device pixel in CSS pixels, rounded up to the screen's resolution step (1×, 1.25×, 1.5×, 2×,
 * 2.5×, 3×, 4×), so a length at least this long is never too thin to draw (widgets/sizing.md).
 */
export const devicePixel = fallbackVar(devicePixelVar, '1px');

const resolutions = [
  [1.25, '0.8px'],
  [1.5, '0.667px'],
  [2, '0.5px'],
  [2.5, '0.4px'],
  [3, '0.334px'],
  [4, '0.25px']
] as const;

globalStyle(':root', {
  vars: { [devicePixelVar]: '1px' },
  '@media': Object.fromEntries(
    resolutions.map(([dppx, length]) => [`(min-resolution: ${dppx}dppx)`, { vars: { [devicePixelVar]: length } }])
  )
});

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
 * Widgets size their spacing in it, so neighbours of any size line up inside as their boxes do
 * (ADR-0018).
 */
export const pageCell = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/** `pageCell`, set only on a page, so a widget outside one (a story, the library) can fall back. */
export const cell = createVar();

/**
 * How many steps of the beat a widget is red while critical blinks, and how many it then takes to
 * fade into the wink: each widget sets them from its own tokens (`readout.blink.on`, …), and the
 * blink's clock reads them from the element (widgets/alerts.md).
 */
export const blinkOn = createVar();

export const blinkFade = createVar();

/**
 * 1 when a theme fills what warns (`warning.fill`), written by `applyTokens`; 0 otherwise. A widget
 * mixes its fill by it at warning only, never while critical winks, so the wink stays unfilled and
 * critical is told from a filled warning by its blink (widgets/alerts.md, ADR-0008).
 */
export const warningFill = createVar();

/**
 * `none` where a theme's letters and digits don't bloom (`text.glow` of 0, and by default), so they
 * aren't drawn twice; `initial` where they do, which lets `bloom()` draw it. Written by `applyTokens`.
 */
export const textBloom = createVar();

/**
 * How long a blinking widget's colours take to change, set by the blink's clock from the fade, so a
 * wink cuts or fades as the theme says; unset, a change takes `transition` (widgets/alerts.md).
 */
export const stateDuration = createVar();

/**
 * The size of a value's name, which the value's own size leaves room for: the same on every widget
 * of a page, so labels line up; smaller only in a widget less than 1.25 cells across. A share of the
 * cell, never pixels, so a page looks the same at any size, on the canvas as on the MFD (ADR-0018).
 */
export const labelFontSize = `min(${LABEL} * ${fallbackVar(cell, '25cqmin')}, ${LABEL_IN_SMALL * 100}cqmin)`;

export const label = style({
  color: token('text.dim'),
  fontSize: labelFontSize,
  letterSpacing: token('label.tracking'),
  textTransform: token('label.case') as 'uppercase'
});
