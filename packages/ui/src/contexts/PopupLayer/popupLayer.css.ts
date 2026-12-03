import { style } from '@vanilla-extract/css';

/**
 * Above everything the page lifts (a sticky header, a scroll edge, a toggletip's button, the
 * canvas's handles) and the sheets and backdrops that open in later layers.
 */
export const positioner = style({
  zIndex: 10
});

/**
 * Sheets and their backdrops: above everything the page lifts, so a sticky head or a toggletip's
 * button never shows through one, and under popups, so a menu or toggletip in a sheet shows above it.
 */
export const sheetLayer = style({
  zIndex: 5
});
