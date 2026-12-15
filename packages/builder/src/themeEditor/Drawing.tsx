import type { TokenName, TokenValues } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { applyTokens, mfdRoot, referenceVariables } from '@mfdiy/instruments';
import { Box, Text } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './Drawing.css.js';

/** How much the drawing magnifies the reference screen (themes/theme-editor.md). */
export const DRAWING_SCALE = 6;

/** Between the furthest dimension's end and the labels, in pixels, crossed by a dashed leader. */
const LABEL_SPACE = 24;

/** The room a leader leaves at its ends, in pixels. */
const LEADER_INSET = 4;

/** One length the drawing points at, from one edge to the other, in pixels from its left. */
export type Dimension = {
  from: number;
  /** The token that sets it. */
  label: TokenName;
  to: number;
};

export type DrawingProps = {
  /** Lengths in rows above the magnified MFD, from the top row down, for those that span the others. */
  above?: readonly Dimension[] | undefined;
  /** How far into the magnified MFD the line from `x`, from the rows above, runs: in pixels from its top. */
  aboveReach?: ((x: number) => number) | undefined;
  /** What's measured: the magnified MFD, cut off where the dimensions start, so its edges run into them. */
  children: ReactNode;
  /** How much of the magnified MFD shows, in pixels. */
  cropHeight: number;
  /** The lengths, from the top row down: innermost first, so the outer edges' lines run furthest down. */
  dimensions: readonly Dimension[];
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * A technical drawing of a widget (themes/theme-editor.md): part of it magnified 6×, with a row under
 * it for each length a theme sets, each dimension's ends running up into the edges it measures, and
 * the token that sets it after the dimensions, a dashed leader away. A length that spans the others
 * goes above instead, its lines running down. Drawn from the theme's values, so it changes as they
 * do, in proportion; the measuring is in the interface's colours, apart from the theme.
 */
export function Drawing({ above = [], aboveReach = () => 0, children, cropHeight, dimensions, values }: DrawingProps) {
  const ends = [...above, ...dimensions].flatMap(({ from, to }) => [from, to]);
  const labelsAt = Math.max(...ends) + LABEL_SPACE;

  return (
    <Box color='text.dim' cssVariables={assignInlineVars({ [styles.labelsAt]: `${labelsAt}px` })} inert>
      <Rows dimensions={above} labelsAt={labelsAt} toward='down' />
      <Box
        className={[mfdRoot, styles.crop]}
        cssVariables={{
          ...applyTokens(values),
          ...referenceVariables(values, DRAWING_SCALE),
          ...assignInlineVars({ [styles.cropHeight]: `${cropHeight}px` })
        }}
        overflow='hidden'
        position='relative'
      >
        {children}
        {above.length > 0 ? (
          <Box
            color='text.dim'
            height='full'
            inset='none'
            pointerEvents='none'
            position='absolute'
            tagName='svg'
            width='full'
          >
            {[...new Set(above.flatMap(({ from, to }) => [from, to]))].map(x => (
              <line className={styles.extension} key={x} x1={x + 0.5} x2={x + 0.5} y1='0' y2={aboveReach(x)} />
            ))}
          </Box>
        ) : null}
      </Box>
      <Rows dimensions={dimensions} labelsAt={labelsAt} toward='up' />
    </Box>
  );
}

type RowsProps = {
  dimensions: readonly Dimension[];
  labelsAt: number;
  /** Where the magnified MFD is, which the lines from each dimension's ends run to. */
  toward: 'down' | 'up';
};

/** A row per dimension, its ends' lines running on through the rows between it and the MFD. */
function Rows({ dimensions, labelsAt, toward }: RowsProps) {
  const touches =
    (x: number) =>
    ({ from, to }: Dimension) =>
      from === x || to === x;
  const first = (x: number) => dimensions.findIndex(touches(x));
  const last = (x: number) => dimensions.findLastIndex(touches(x));
  const lines = [...new Set(dimensions.flatMap(({ from, to }) => [from, to]))];

  return dimensions.map(({ from, label, to }, row) => (
    <Box height='5x' key={label} position='relative'>
      <Box height='full' position='absolute' tagName='svg' width='full'>
        {lines
          .filter(x => (toward === 'up' ? last(x) >= row : first(x) <= row))
          .map(x => (
            <line
              className={styles.extension}
              key={x}
              x1={x + 0.5}
              x2={x + 0.5}
              y1={toward === 'down' && first(x) === row ? '50%' : '0'}
              y2={toward === 'up' && last(x) === row ? '50%' : '100%'}
            />
          ))}
        <line className={styles.dimension} x1={from + 0.5} x2={to + 0.5} y1='50%' y2='50%' />
        <line
          className={styles.leader}
          x1={Math.max(from, to) + LEADER_INSET}
          x2={labelsAt - LEADER_INSET}
          y1='50%'
          y2='50%'
        />
        {[from, to].map((x, end) => (
          <line className={styles.dimension} key={end} x1={x + 0.5} x2={x + 0.5} y1='30%' y2='70%' />
        ))}
      </Box>
      <Box
        alignItems='center'
        bottom='none'
        className={styles.label}
        display='flex'
        position='absolute'
        top='none'
        whiteSpace='nowrap'
      >
        <Text color='text' variant='body'>
          {label}
        </Text>
      </Box>
    </Box>
  ));
}
