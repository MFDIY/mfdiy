import { createVar, fallbackVar, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { cells, pixels } from './styleHelpers.js';

/** How much the legend is shrunk so its widest word fits, and it fits on two lines (0018). */
export const scale = createVar();

/** The padding of a frame that holds a legend, which the legend's size leaves room for. */
export const legendFramePadding = cells(0.24);

const insideHeight = `(100cqh - 2 * ${legendFramePadding} - 2 * ${token('border.width')})`;

/** Grows with the cell, up to two lines' height, like a Readout's value. */
const legendSize = `max(${pixels(9)}, min(26cqmin, ${insideHeight} / 2.3))`;

/**
 * The legend, on at most two lines. Centred, the tracking after each line's last letter is
 * balanced by as much before its first, so the legend sits in the middle.
 */
export const legend = style({
  fontSize: `max(${pixels(6)}, ${legendSize} * ${fallbackVar(scale, '1')})`,
  letterSpacing: token('label.tracking'),
  lineHeight: 1.15,
  textTransform: token('label.case') as 'uppercase',
  textWrap: 'balance',

  selectors: {
    '&[data-align="center"]': { paddingInlineStart: token('label.tracking'), textAlign: 'center' },
    '&[data-align="start"]': { textAlign: 'start' },
    '&[data-align="end"]': { textAlign: 'end' }
  }
});
