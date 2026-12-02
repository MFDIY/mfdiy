import { style } from '@vanilla-extract/css';

/** Where a section's head moves beside its fields: two columns fit (`size.columns`, 0028). */
export const BESIDE = '700';

/**
 * A section's title and head. In one column, no box of its own, so the title sticks for the whole
 * section, as its fields scroll under it; beside the fields, a column that sticks while they scroll.
 */
export const aside = style({
  display: 'contents',

  '@container': {
    [`(inline-size >= ${BESIDE}px)`]: {
      display: 'flex',
      position: 'sticky',
      top: 0
    }
  }
});
