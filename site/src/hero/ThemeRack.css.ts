import { token } from '@mfdiy/instruments';
import { style, styleVariants } from '@vanilla-extract/css';

/** The rack's shape, width to height: one row of six keys, or two rows of three on a narrow page. */
export const RACK_RATIO = { narrow: 2.25, wide: 9 } as const;

/** A size container, so the keys' `cqmin` resolves against the rack, as the MFD's against its screen. */
export const rack = styleVariants(RACK_RATIO, ratio => ({
  aspectRatio: `${ratio} / 1`,
  containerType: 'size',
  width: '100%'
}));

export const keys = style({
  gap: token('gap'),
  padding: token('gap')
});
