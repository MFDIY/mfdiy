import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useRef } from 'react';

import { Dashes, Digits, numberWidth, type ReadoutNumber } from './Digits.js';
import { Frame } from './Frame.js';
import { Name } from './Name.js';
import * as styles from './Readout.css.js';
import { useBlink } from './useBlink.js';

export type { ReadoutNumber } from './Digits.js';

export const readoutStates = ['normal', 'warning', 'critical'] as const;

export type ReadoutState = (typeof readoutStates)[number];

export type ReadoutProps = {
  /** In a hairline box; without one, only the value and its label show. */
  boxed?: boolean | undefined;
  /**
   * How many characters the value is sized for, e.g. the most its signal can show, so it fills the
   * width without shrinking or growing as the value changes. A longer value still fits; it shrinks.
   */
  characters?: number | undefined;
  /** How many of a number's places are decimals, so with no value yet those dashes are smaller too. */
  decimals?: number | undefined;
  label: string;
  state?: ReadoutState | undefined;
  /** Drawn as the readout's surface, under its label and value, e.g. the value's history (`Trace`). */
  surface?: ReactNode | undefined;
  unit?: string | undefined;
  /**
   * Text, left-aligned; a number, right-aligned so its last digit stays put (design/numbers.md); or
   * `null` for a number with no value yet, shown as a dash in each place.
   */
  value: ReadoutNumber | string | null;
};

function lengthOf(value: ReadoutNumber | string | null): number {
  if (value === null) {
    return 1;
  }

  return typeof value === 'string' ? value.length : numberWidth(value);
}

/**
 * A labelled value, e.g. speed or aUEC balance. The label and unit share the top line, so the value
 * gets the whole width, and the value sits at the bottom, so a row of readouts lines up; in a wide,
 * low cell the label moves to its left. Digits roll into place on drums; critical blinks.
 *
 * Critical fills it, as digits in critical's colour on a dark screen are the hardest to read at a
 * glance.
 */
export function Readout({
  boxed = false,
  characters,
  decimals,
  label,
  state = 'normal',
  surface,
  unit,
  value
}: ReadoutProps) {
  const size = Math.max(characters ?? 0, lengthOf(value), 1);
  const kind = value === null || typeof value === 'object' ? 'number' : 'text';
  const frame = useRef<HTMLDivElement>(null);

  useBlink(frame, state === 'critical');

  return (
    <Frame
      className={styles.readout}
      data-boxed={boxed}
      data-state={state}
      display='flex'
      justifyContent='space-between'
      ref={frame}
    >
      {surface ? <Box className={styles.surface}>{surface}</Box> : null}
      <Name
        className={styles.header}
        label={label}
        labelClassName={styles.label}
        position={surface ? 'relative' : undefined}
        unit={unit}
        unitClassName={styles.unit}
      />
      <Box
        alignItems='flex-end'
        className={styles.value}
        cssVariables={assignInlineVars({ [styles.characters]: String(size) })}
        display='flex'
        justifyContent={kind === 'number' ? 'flex-end' : 'flex-start'}
        minHeight='none'
        minWidth='none'
        overflow='hidden'
        position={surface ? 'relative' : undefined}
        whiteSpace='nowrap'
      >
        {value === null ? (
          <Dashes decimals={decimals} width={characters ?? 1} />
        ) : typeof value === 'string' ? (
          <Box minWidth='none' overflow='hidden' tagName='span' textOverflow='ellipsis'>
            {value}
          </Box>
        ) : (
          <Digits number={value} />
        )}
      </Box>
    </Frame>
  );
}
