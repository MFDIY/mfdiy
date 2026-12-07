import { globalStyle, style } from '@vanilla-extract/css';

/**
 * A still MFD's root: nothing inside it transitions or animates, so a change of theme shows at once
 * rather than starting a transition on every part of every widget.
 */
export const still = style({});

globalStyle(`${still} *, ${still} *::before, ${still} *::after`, {
  animation: 'none !important',
  transition: 'none !important'
});
