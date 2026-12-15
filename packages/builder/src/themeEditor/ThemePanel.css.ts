import { scaleSteps } from '@mfdiy/schema';
import { uiVars } from '@mfdiy/ui';
import { style } from '@vanilla-extract/css';

/** Where a section's head moves beside its fields: two columns fit (`size.columns`, themes/theme-editor.md). */
export const BESIDE = '700';

/**
 * A section's title and head. In one column, no box of its own, so the title sticks for the whole
 * section, as its fields scroll under it; beside the fields, a column that sticks while they scroll,
 * a panel wide and a third of the rest, leaving the fields two thirds.
 */
export const aside = style({
  display: 'contents',

  '@container': {
    [`(inline-size >= ${BESIDE}px)`]: {
      display: 'flex',
      position: 'sticky',
      top: 0,
      width: `calc(${uiVars['size.panel']} + (100% - ${uiVars['size.panel']} - ${uiVars['spacing.4x']}) / 3)`
    }
  }
});

/** The palette's columns: the scales' names, then one equal column per step. */
export const palette = style({
  gridTemplateColumns: `max-content repeat(${scaleSteps.length}, minmax(0, 1fr))`
});

/** A row of the palette, its cells laid out by the palette's columns. */
export const row = style({
  display: 'contents'
});
