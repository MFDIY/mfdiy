import { style } from '@vanilla-extract/css';

import { SHOWCASE_GRID } from '../social/showcase.js';

/** A screen in the showcase's proportions, so its cells are square, and a size container for its page. */
export const screen = style({
  aspectRatio: `${SHOWCASE_GRID.columns} / ${SHOWCASE_GRID.rows}`,
  containerType: 'size',
  width: '100%'
});
