import { createVar, style } from '@vanilla-extract/css';

/** The magnified patch's height, in pixels. */
export const cropHeight = createVar();

export const crop = style({
  height: cropHeight
});

/** A dimension's line and its ends. */
export const dimension = style({
  stroke: 'currentColor',
  strokeWidth: 1
});

/** The lines up from a dimension's ends to the edges it measures. */
export const extension = style({
  stroke: 'currentColor',
  strokeWidth: 1
});

/** The dashed line from a dimension to its token's name. */
export const leader = style({
  stroke: 'currentColor',
  strokeDasharray: '2 2',
  strokeWidth: 1
});

/** Where the labels start, after the furthest dimension, in pixels. */
export const labelsAt = createVar();

export const label = style({
  left: labelsAt
});
