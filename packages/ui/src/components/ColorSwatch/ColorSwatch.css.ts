import { createVar, style } from '@vanilla-extract/css';

/** The colour shown, from the value: not a style prop, as any colour can be picked. */
export const color = createVar();

export const fill = style({
  backgroundColor: color
});
