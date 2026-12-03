import { createVar, style } from '@vanilla-extract/css';

import { uiVars } from '../../styles/vars.css.js';

/** A swatch's colour, from the palette: not a style prop, as a theme may hold any colour. */
export const color = createVar();

/** A hairline inside every swatch, so a colour as dark as the field still shows its edge. */
const frame = `inset 0 0 0 1px ${uiVars['line']}`;

/** How many colours a group has: the grid's columns. */
export const steps = createVar();

/** A square of a colour, as tall as what holds it. */
export const swatch = style({
  aspectRatio: '1',
  backgroundColor: color,
  boxShadow: frame,
  height: '100%'
});

/** The list is at least as wide as the control, and scrolls within the room the page leaves. */
export const popup = style({
  maxHeight: 'var(--available-height)',
  minWidth: 'var(--anchor-width)',
  overflowY: 'auto'
});

/** The grid's columns: one per step, each a swatch as wide as it is tall. */
export const grid = style({
  gridTemplateColumns: `repeat(${steps}, 28px)`
});

/** A group's label runs across the grid, above its row of swatches. */
export const groupLabel = style({
  gridColumn: '1 / -1'
});

/** A group lays its swatches out in the grid's columns. */
export const group = style({
  display: 'contents'
});

/** A swatch in the grid: ringed in the focus colour while highlighted, and marked while chosen. */
export const tile = style({
  aspectRatio: '1',
  backgroundColor: color,
  boxShadow: frame,
  outlineOffset: '1px',

  selectors: {
    '&[data-highlighted]': { outline: `2px solid ${uiVars['focus']}` },
    '&[data-selected]': { boxShadow: `${frame}, inset 0 0 0 3px ${uiVars['surface.raised']}` }
  }
});
