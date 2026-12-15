import type { Area, Grid } from '@mfdiy/schema';

import { Box, type BoxProps } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './Layout.css.js';

/*
 * A page's grid and the areas widgets take up in it come from the document, so they can't be style
 * props. These components keep the inline styles in one place, so pages and the canvas never set
 * `style` on a Box themselves (ADR-0032).
 */

type LayoutGridProps = Omit<BoxProps<'div'>, 'display' | 'style' | 'tagName'> & {
  grid: Grid;
  /**
   * Measures one of its cells for the widgets in it to size their spacing in (ADR-0018). Only on the
   * page's own grid, filling a screen padded by `gap`: a shared subgrid's widgets use the page's cells.
   */
  measuresCell?: boolean | undefined;
};

/** A page's grid of equal cells. Place children in it with `LayoutArea`. */
export function LayoutGrid({ className, cssVariables, grid, measuresCell = false, ...restProps }: LayoutGridProps) {
  return (
    <Box
      {...restProps}
      className={measuresCell ? [className, styles.measuresCell] : className}
      cssVariables={
        measuresCell
          ? {
              ...cssVariables,
              ...assignInlineVars({ [styles.columns]: String(grid.columns), [styles.rows]: String(grid.rows) })
            }
          : cssVariables
      }
      display='grid'
      style={{
        gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))`
      }}
    />
  );
}

type LayoutAreaProps = Omit<BoxProps<'div'>, 'style' | 'tagName'> & {
  area: Area;
  /** Moves the area away from its cells, in pixels, e.g. while it's dragged. */
  offset?: { x: number; y: number } | null | undefined;
};

/** The cells one widget (or a marker such as a drop target) takes up in a `LayoutGrid`. */
export function LayoutArea({ area, offset, ...restProps }: LayoutAreaProps) {
  return (
    <Box
      {...restProps}
      style={{
        gridColumn: `${area.column} / span ${area.columnSpan}`,
        gridRow: `${area.row} / span ${area.rowSpan}`,
        transform: offset ? `translate(${offset.x}px, ${offset.y}px)` : undefined
      }}
    />
  );
}
