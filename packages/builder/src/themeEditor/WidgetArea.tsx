import type { TokenValues } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { applyTokens, mfdRoot } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './WidgetArea.css.js';
import { lengthPixels, REFERENCE_CELL, referenceVariables } from './reference.js';

type Size = { columns: number; rows: number };

export type WidgetAreaProps = {
  children: ReactNode;
  /**
   * Where the area sits in what holds it, in pixels, from its top left corner.
   * Unless set, the page's gap from the top left corner, as the first widget on a page sits.
   */
  place?: { left: number; top: number } | undefined;
  /** How much the reference screen is magnified. */
  scale: number;
  /** The widget's size, in cells. */
  size: Size;
  /** The theme being edited. */
  values: TokenValues;
};

/** A widget in its area of `size` cells on a page of the reference screen, magnified by `scale`. */
export function WidgetArea({ children, place, scale, size, values }: WidgetAreaProps) {
  const gap = lengthPixels('gap', values, scale);
  const cell = REFERENCE_CELL * scale;

  return (
    <Box
      className={styles.area}
      cssVariables={assignInlineVars({
        [styles.areaHeight]: `${size.rows * cell - gap}px`,
        [styles.areaWidth]: `${size.columns * cell - gap}px`,
        ...(place
          ? { [styles.areaLeft]: `${place.left}px`, [styles.areaTop]: `${place.top}px` }
          : { [styles.areaLeft]: `${gap}px`, [styles.areaTop]: `${gap}px` })
      })}
      position='absolute'
    >
      {children}
    </Box>
  );
}

export type ReferenceWidgetProps = {
  children: ReactNode;
  /** The widget's size, in cells. */
  size: Size;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * A widget as it looks on the reference screen (0028), on a patch of page with the gap around it.
 * Inert: it shows the theme and can't be pressed.
 */
export function ReferenceWidget({ children, size, values }: ReferenceWidgetProps) {
  const gap = lengthPixels('gap', values);

  return (
    <Box
      className={[mfdRoot, styles.page]}
      cssVariables={{
        ...applyTokens(values),
        ...referenceVariables(values),
        ...assignInlineVars({
          [styles.pageHeight]: `${size.rows * REFERENCE_CELL + gap}px`,
          [styles.pageWidth]: `${size.columns * REFERENCE_CELL + gap}px`
        })
      }}
      flexShrink='0'
      inert
      position='relative'
    >
      <WidgetArea scale={1} size={size} values={values}>
        {children}
      </WidgetArea>
    </Box>
  );
}
