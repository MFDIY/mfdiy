import type { TokenValues } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';

import { LayoutArea, LayoutGrid } from '../layout/Layout.js';
import { REFERENCE_CELL, referenceTheme } from '../layout/referenceScreen.js';
import { root } from '../theme/root.css.js';
import { findStorybookTheme } from '../theme/storybookThemes.js';
import { token } from '../theme/token.js';

import * as styles from './Comparison.css.js';

type ComparisonProps = {
  columns: readonly string[];
  rows: readonly { cells: readonly ReactNode[]; name: string }[];
  /** Each widget's size, in the page's cells (`STORY_CELL`); a new widget's, 5 × 3, unless set. */
  size?: { columns: number; rows: number } | undefined;
  themeName: string;
  /** Token values set over the theme's, such as `light.fill`. */
  tokens?: TokenValues | undefined;
};

/**
 * Stories only: the page's cell in the instruments' Storybook, in pixels: the reference screen's, as in
 * the theme editor (`REFERENCE_CELL`, widgets/sizing.md). Set on every story by `storyCell`; a story
 * that draws a page of its own measures its own. Stories that lay out their own theme take its
 * lengths on the reference screen too (`referenceTheme`).
 */
export const STORY_CELL = REFERENCE_CELL;

/** The size in pixels of a widget that takes up this many of the story's cells, as on a page. */
export const inCells = (count: number) => `calc(${count * STORY_CELL}px - ${token('gap')})`;

/**
 * Stories only: a table of widgets on an MFD in the theme picked in the toolbar, one row per look
 * being compared, each widget in a grid area of `size` cells of the story's page (`STORY_CELL`), as on a page.
 */
export function Comparison({ columns, rows, size = { columns: 5, rows: 3 }, themeName, tokens }: ComparisonProps) {
  const theme = findStorybookTheme(themeName);
  const template = `minmax(72px, 112px) repeat(${columns.length}, minmax(0, ${inCells(size.columns)}))`;

  return (
    <Box className={root} cssVariables={referenceTheme({ ...theme?.tokens, ...tokens })} padding='4x'>
      <div
        style={{
          display: 'grid',
          gap: '12px',
          gridAutoRows: inCells(size.rows),
          gridTemplateColumns: template,
          gridTemplateRows: '16px'
        }}
      >
        <div />
        {columns.map(column => (
          <div key={column} style={{ alignSelf: 'end', font: '12px monospace', opacity: 0.7 }}>
            {column}
          </div>
        ))}
        {rows.map(row => [
          <div key={row.name} style={{ alignSelf: 'center', font: '12px monospace', opacity: 0.7 }}>
            {row.name}
          </div>,
          ...row.cells.map((content, index) => (
            <LayoutGrid className={styles.grid} grid={size} height='full' key={`${row.name}-${index}`}>
              <LayoutArea
                area={{ column: 1, columnSpan: size.columns, row: 1, rowSpan: size.rows }}
                minHeight='none'
                minWidth='none'
              >
                {content}
              </LayoutArea>
            </LayoutGrid>
          ))
        ])}
      </div>
    </Box>
  );
}
