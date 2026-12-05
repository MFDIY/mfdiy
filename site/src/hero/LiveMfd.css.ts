import { token } from '@mfdiy/instruments';
import { style, styleVariants } from '@vanilla-extract/css';

/** A 16:10 screen, or 10:16 held upright, and a size container, so the page's `cqmin` resolves against it as on a device. */
export const screen = styleVariants({
  landscape: { aspectRatio: '16 / 10', containerType: 'size', width: '100%' },
  portrait: { aspectRatio: '10 / 16', containerType: 'size', width: '100%' }
});

/** Spacing comes from the theme (`gap`), as in the app. */
export const page = style({
  gap: token('gap'),
  padding: token('gap')
});

/** A shared subgrid's own grid: the theme's gap between its widgets, no padding, as in the app. */
export const subgrid = style({
  gap: token('gap')
});
