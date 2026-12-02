import { style } from '@vanilla-extract/css';

/* Only what the design system's classes can't express: the whole row is the switch's hit area. */

/** Stretches the label's hit area over the whole row, so pressing anywhere on it toggles the switch. */
export const label = style({
  selectors: {
    '&::after': {
      content: '""',
      inset: 0,
      position: 'absolute'
    }
  }
});
