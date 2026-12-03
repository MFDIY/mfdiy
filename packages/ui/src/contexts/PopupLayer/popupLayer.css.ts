import { style } from '@vanilla-extract/css';

/**
 * Above everything the page lifts (a sticky header, a scroll edge, a toggletip's button, the
 * canvas's handles) and the sheets and backdrops that open in later layers.
 */
export const positioner = style({
  zIndex: 10
});
