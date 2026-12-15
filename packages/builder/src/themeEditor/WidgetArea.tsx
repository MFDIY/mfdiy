import type { TokenValues } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { applyTokens, lengthPixels, mfdRoot, REFERENCE_CELL, referenceVariables } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './WidgetArea.css.js';
import { withReferenceGap } from './reference.js';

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
 * A widget as it looks on the reference screen (themes/theme-editor.md), on a patch of page with the
 * gap around it. Cherenkov's gap, so the theme's moves nothing here. Inert: it shows the theme and
 * can't be pressed.
 */
export function ReferenceWidget({ children, size, values }: ReferenceWidgetProps) {
  return (
    <ReferencePage columns={1} size={size} values={values}>
      {[children]}
    </ReferencePage>
  );
}

export type ReferencePageProps = {
  /** The widgets, in reading order. */
  children: readonly ReactNode[];
  /** How many widgets to a row. */
  columns: number;
  /** Each widget's size, in cells. */
  size: Size;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * Widgets as they look on the reference screen (themes/theme-editor.md), side by side on a patch of
 * page, `columns` to a row, with the gap around them. Cherenkov's gap, so the theme's moves nothing
 * here. Inert: it shows the theme and can't be pressed.
 */
export function ReferencePage({ children, columns, size, values }: ReferencePageProps) {
  const shown = withReferenceGap(values);
  const gap = lengthPixels('gap', shown);
  const page = { columns: size.columns * columns, rows: size.rows * Math.ceil(children.length / columns) };

  return (
    <Box
      className={[mfdRoot, styles.page]}
      cssVariables={pageVariables(page, shown)}
      flexShrink='0'
      inert
      position='relative'
    >
      {children.map((child, index) => (
        <WidgetArea
          key={index}
          place={{
            left: gap + (index % columns) * size.columns * REFERENCE_CELL,
            top: gap + Math.floor(index / columns) * size.rows * REFERENCE_CELL
          }}
          scale={1}
          size={size}
          values={shown}
        >
          {child}
        </WidgetArea>
      ))}
    </Box>
  );
}

export type ReferenceGridProps = {
  /** The widgets, in reading order: top left, top right, bottom left, bottom right. */
  children: readonly ReactNode[];
  /** Each widget's size, in cells. */
  size: Size;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * Four widgets as they look on the reference screen (themes/theme-editor.md), two by two as on a
 * page, seen through a patch of page one widget in size, centred where they meet, so the gap between
 * them shows. The patch keeps its size, as a `ReferenceWidget`'s does; only the widgets in it follow
 * the theme's gap. Inert: it shows the theme and can't be pressed.
 */
export function ReferenceGrid({ children, size, values }: ReferenceGridProps) {
  const gap = lengthPixels('gap', values);
  const patch = patchSize(size, values);
  const area = { height: size.rows * REFERENCE_CELL - gap, width: size.columns * REFERENCE_CELL - gap };
  const centre = { x: patch.width / 2, y: patch.height / 2 };
  const lefts = [centre.x - gap / 2 - area.width, centre.x + gap / 2];
  const tops = [centre.y - gap / 2 - area.height, centre.y + gap / 2];

  return (
    <Box
      className={[mfdRoot, styles.page]}
      cssVariables={pageVariables(size, values)}
      flexShrink='0'
      inert
      overflow='hidden'
      position='relative'
    >
      {children.slice(0, 4).map((child, index) => (
        <WidgetArea
          key={index}
          place={{ left: lefts[index % 2] ?? 0, top: tops[Math.floor(index / 2)] ?? 0 }}
          scale={1}
          size={size}
          values={values}
        >
          {child}
        </WidgetArea>
      ))}
    </Box>
  );
}

/** A patch of page one widget of `size` in size with Cherenkov's gap around it, in pixels, whatever the theme's gap. */
function patchSize(size: Size, values: TokenValues) {
  const gap = lengthPixels('gap', withReferenceGap(values));

  return { height: size.rows * REFERENCE_CELL + gap, width: size.columns * REFERENCE_CELL + gap };
}

/** The theme and the reference screen on a patch of page one widget of `size` in size (`patchSize`). */
function pageVariables(size: Size, values: TokenValues) {
  const patch = patchSize(size, values);

  return {
    ...applyTokens(values),
    ...referenceVariables(values),
    ...assignInlineVars({
      [styles.pageHeight]: `${patch.height}px`,
      [styles.pageWidth]: `${patch.width}px`
    })
  };
}
