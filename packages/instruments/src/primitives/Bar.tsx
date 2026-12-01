import type { Thresholds } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { memo } from 'react';

import * as styles from './Bar.css.js';
import { zeros } from './Digits.css.js';
import { Digits, type ReadoutNumber } from './Digits.js';
import { Frame } from './Frame.js';
import { Name } from './Name.js';
import { barScale, barSpan, barZones } from './barScale.js';

export const barOrientations = ['vertical', 'horizontal'] as const;

export type BarOrientation = (typeof barOrientations)[number];

export const barStates = ['normal', 'warning', 'critical'] as const;

export type BarState = (typeof barStates)[number];

export type BarProps = {
  /** How many characters the value is sized for, e.g. the most its signal can show. */
  characters?: number | undefined;
  /** Labels at the low and high ends of the scale, e.g. `0` and `100`, or `Empty` and `Full`. */
  ends?: readonly [low: string, high: string] | undefined;
  label: string;
  /** The value at the high end of the scale. */
  max: number;
  /** The value at the low end of the scale. */
  min: number;
  /** The value as shown, steadied and padded as its binding and options ask (0018), or `null`. */
  number: ReadoutNumber | null;
  orientation?: BarOrientation | undefined;
  /** The value's recent history, on a rail beside the bar: a `RecentRange` (0018). */
  recent?: ReactNode | undefined;
  /** Fills from the top or the right, such as a value counting down; the scale runs the other way. */
  reversed?: boolean | undefined;
  /**
   * How many segments the bar shows, one per thing a counting signal counts, such as missiles (0018);
   * they only show while each is long enough to see at the bar's size.
   */
  segments?: number | undefined;
  state?: BarState | undefined;
  /** Shown as a band on a track of its own beside the bar, over each threshold's part of the scale. */
  thresholds?: Thresholds | undefined;
  unit?: string | undefined;
  /** The value, for the fill, or `null` with no value yet. */
  value: number | null;
};

/** The label and unit on the top line; apart from the value, so a new value doesn't redraw them. */
const Header = memo(function Header({ label, unit }: { label: string; unit: string | undefined }) {
  return (
    <Name
      alignItems='center'
      gap='1x'
      label={label}
      labelClassName={styles.label}
      unit={unit}
      unitClassName={styles.unit}
    />
  );
});

/** The end labels, whose rows keep their room when there are none. */
const Ends = memo(function Ends({
  high,
  low,
  orientation
}: {
  /** The label at the end the bar fills towards: the top or the right. */
  high: string | undefined;
  /** The label at the end the bar fills from: the bottom or the left. */
  low: string | undefined;
  orientation: BarOrientation;
}) {
  return (
    <>
      <Box className={[styles.end, styles.high[orientation]]} tagName='span' whiteSpace='nowrap'>
        {high || '\u00a0'}
      </Box>
      <Box className={[styles.end, styles.low[orientation]]} tagName='span' whiteSpace='nowrap'>
        {low || '\u00a0'}
      </Box>
    </>
  );
});

/** The thresholds' band on its own track, over each threshold's part of the scale. */
const Band = memo(function Band({
  max,
  min,
  orientation,
  reversed,
  thresholds
}: {
  max: number;
  min: number;
  orientation: BarOrientation;
  reversed: boolean;
  thresholds: Thresholds | undefined;
}) {
  const zones = barZones(thresholds, barScale(min, max, reversed), min, max);

  return zones.length > 0 ? (
    <Box className={[styles.track, styles.band[orientation]]} overflow='hidden' position='relative'>
      {zones.map(zone => (
        <Box
          className={[styles.threshold[orientation], styles.mark[zone.state]]}
          cssVariables={barSpan(zone.from, zone.to)}
          inset='none'
          key={`${zone.state}-${zone.from}`}
          position='absolute'
        />
      ))}
    </Box>
  ) : null;
});

/** Where each side's window touches the track: across it, and at the end it fills towards. */
const windowInsets = {
  vertical: { ahead: { insetX: 'none', top: 'none' }, behind: { bottom: 'none', insetX: 'none' } },
  horizontal: { ahead: { insetY: 'none', right: 'none' }, behind: { insetY: 'none', left: 'none' } }
} as const;

const across = { vertical: { insetX: 'none' }, horizontal: { insetY: 'none' } } as const;

/**
 * The fill on one side of zero, in a window that cuts it off at zero, so only its leading end is
 * rounded. Drawn on both sides, as either can hold the fill, and slid out of sight on the other.
 */
const FillSide = memo(function FillSide({
  orientation,
  side
}: {
  orientation: BarOrientation;
  side: 'ahead' | 'behind';
}) {
  return (
    <Box
      className={styles.windowPlace[orientation][side]}
      {...windowInsets[orientation][side]}
      overflow='hidden'
      position='absolute'
    >
      <Box
        className={[styles.fill, styles.fillPlace[orientation][side]]}
        {...(side === 'behind' ? windowInsets[orientation][side] : across[orientation])}
        position='absolute'
      />
    </Box>
  );
});

function lengthOf(number: ReadoutNumber | null): number {
  return number ? (number.sign + number.zeros + number.digits).length : 0;
}

/**
 * A linear gauge (0018): how much of its range a value uses, at a glance. The label and unit share
 * the top line, the label cut short when it doesn't fit, and the value sits under them on drums, as
 * on a Readout. The fill runs from zero when the scale includes it, cut by a hairline there, so a
 * scale from −5 to 10 fills either way from a third of the way along; otherwise from the low end. A
 * vertical bar's end labels sit above and below it, right-aligned with the value; a horizontal bar's
 * at the ends they name. Their rows, and the lanes for the recent range and the thresholds, are kept
 * whether they show or not, so bars of one size line up and are equally thick. Warning and critical
 * turn the fill amber or red and tint the empty track; critical fills the whole widget red, as on a Readout. A reversed bar runs the other way; segments
 * are cut out of the track while each is at least 8 px long.
 */
export function Bar({
  characters,
  ends,
  label,
  max,
  min,
  number,
  orientation = 'vertical',
  recent,
  reversed = false,
  segments,
  state = 'normal',
  thresholds,
  unit,
  value
}: BarProps) {
  const at = barScale(min, max, reversed);
  const origin = at(Math.min(max, Math.max(min, 0)));
  const level = value === null ? origin : at(value);
  const size = Math.max(characters ?? 0, lengthOf(number), 1);
  const cut = origin > 0 && origin < 1;

  return (
    <Frame className={[styles.bar, styles.minimum[orientation]]} data-state={state} display='grid'>
      <Header label={label} unit={unit} />
      <Box
        className={styles.value}
        cssVariables={assignInlineVars({ [styles.characters]: String(size) })}
        display='flex'
        justifyContent='flex-end'
        overflow='hidden'
        whiteSpace='nowrap'
      >
        {number ? (
          <Digits number={number} />
        ) : (
          <Box className={zeros} tagName='span'>
            {'-'.repeat(size)}
          </Box>
        )}
      </Box>
      <Box className={styles.plot[orientation]} display='grid' minHeight='none' minWidth='none'>
        <Ends
          high={reversed ? ends?.[0] : ends?.[1]}
          low={reversed ? ends?.[1] : ends?.[0]}
          orientation={orientation}
        />
        {recent ? (
          <Box className={[styles.track, styles.rail[orientation]]} overflow='hidden' position='relative'>
            {recent}
          </Box>
        ) : null}
        <Box
          aria-label={label}
          aria-valuemax={max}
          aria-valuemin={min}
          aria-valuenow={value ?? undefined}
          className={[styles.main, cut ? styles.cut[orientation] : undefined]}
          containerType='size'
          cssVariables={assignInlineVars({ [styles.zero]: String(origin) })}
          minHeight='none'
          minWidth='none'
          overflow='hidden'
          position='relative'
          role='meter'
        >
          <Box
            className={[styles.track, segments && segments > 1 ? styles.segmented[orientation] : undefined]}
            cssVariables={assignInlineVars({
              [styles.ahead]: String(Math.max(origin, level)),
              [styles.behind]: String(Math.min(origin, level)),
              ...(segments && segments > 1 ? { [styles.segments]: String(segments) } : {})
            })}
            inset='none'
            overflow='hidden'
            position='absolute'
          >
            <FillSide orientation={orientation} side='behind' />
            <FillSide orientation={orientation} side='ahead' />
          </Box>
        </Box>
        <Band max={max} min={min} orientation={orientation} reversed={reversed} thresholds={thresholds} />
      </Box>
    </Frame>
  );
}
