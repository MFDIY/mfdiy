import { token } from '@mfdiy/instruments';
import { style } from '@vanilla-extract/css';

/** The screen, padded by the theme's gap, as on the MFD. */
export const screen = style({
  padding: token('gap')
});

export const page = style({
  gap: token('gap')
});
