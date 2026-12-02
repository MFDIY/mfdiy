import { style } from '@vanilla-extract/css';

/** As many cards to a row as fit at a readable size, at least one. */
export const cards = style({
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 112px), 1fr))'
});
