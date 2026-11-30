import type { TracePoints } from './Trace.js';
import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './BarSketch.css.js';
import { zeros } from './Digits.css.js';
import { Digits, type ReadoutNumber } from './Digits.js';
import { Frame } from './Frame.js';
import { Name } from './Name.js';

export const barSketchOrientations = ['vertical', 'horizontal'] as const;

export const barSketchStates = ['normal', 'warning', 'critical'] as const;

export type BarSketchProps = {
  /** How many characters the value is sized for, e.g. the most its signal can show. */
  characters?: number | undefined;
  /** Labels at the low and high ends of the scale, e.g. `Empty` and `Full`. */
  ends?: readonly [low: string, high: string] | undefined;
  label: string;
  /** A band on a track of its own beside the bar, over each threshold's part of the scale. */
  marks?: boolean | undefined;
  max: number;
  min: number;
  /** The value as shown, steadied and padded as its binding and options ask (0018), or `null`. */
  number: ReadoutNumber | null;
  orientation?: (typeof barSketchOrientations)[number] | undefined;
  /** The value's recent history, shown as its range on a rail beside the track. */
  recent?: TracePoints | undefined;
  state?: (typeof barSketchStates)[number] | undefined;
  thresholds?: Thresholds | undefined;
  unit?: string | undefined;
  /** The value, for the fill, or `null` with no value yet. */
  value: number | null;
};

type Level = 'critical' | 'warning';

/** A threshold's part of the scale, from 0 (low end) to 1 (high end). */
type Zone = { from: number; state: Level; to: number };

/** Each threshold's part of the scale, warnings first, so a critical part covers the warning under it. */
function zonesOf(thresholds: Thresholds | undefined, at: (value: number) => number): Zone[] {
  return (['warning', 'critical'] as const).flatMap(state => {
    const high = thresholds?.high?.[state];
    const low = thresholds?.low?.[state];

    return [
      ...(high === undefined ? [] : [{ from: at(high), state, to: 1 }]),
      ...(low === undefined ? [] : [{ from: 0, state, to: at(low) }])
    ];
  });
}

/** The recent low and high, on the scale. */
function rangeOf(points: TracePoints, at: (value: number) => number): { high: number; low: number } | undefined {
  const known = points.value.filter(value => !Number.isNaN(value)).map(at);

  return known.length > 0 ? { high: Math.max(...known), low: Math.min(...known) } : undefined;
}

function spanVars(from: number, to: number) {
  return assignInlineVars({ [styles.from]: String(Math.min(from, to)), [styles.to]: String(Math.max(from, to)) });
}

function lengthOf(number: ReadoutNumber | null): number {
  return number ? (number.sign + number.zeros + number.digits).length : 0;
}

/** The unit's size after the value, as a share of the value's. */
const UNIT_SIZE = 0.5;

/**
 * Temporary: a sketch of the Bar's redesign (0018). The label is on the top line, cut short when it
 * doesn't fit, and the value sits under it on drums, as on a Readout. The unit shares the label's
 * line on a horizontal bar and follows the value on a vertical one, except a narrow one, which has no
 * room for it. The
 * fill runs from zero when the scale includes it, cut by a hairline there, so a scale from −5 to 10
 * fills either way from a third of the way along; otherwise from the low end. A vertical bar's end
 * labels sit above and below it, right-aligned with the value, and room for the recent range and the
 * thresholds is kept on either side whether they show or not, so bars of one size are equally thick,
 * whatever their labels say and whatever they show.
 */
export function BarSketch({
  characters,
  ends,
  label,
  marks = false,
  max,
  min,
  number,
  orientation = 'vertical',
  recent,
  state = 'normal',
  thresholds,
  unit,
  value
}: BarSketchProps) {
  const span = max - min || 1;
  const at = (point: number) => Math.min(1, Math.max(0, (point - min) / span));
  const origin = at(Math.min(max, Math.max(min, 0)));
  const level = value === null ? origin : at(value);
  const zones = zonesOf(thresholds, at);
  const range = recent ? rangeOf(recent, at) : undefined;
  const size = Math.max(characters ?? 0, lengthOf(number), 1);
  const cut = origin > 0 && origin < 1;
  const unitAfter = unit !== undefined && orientation === 'vertical';
  const unitShare = unitAfter ? (unit.length + 1) * UNIT_SIZE : 0;

  return (
    <Frame className={styles.bar} data-state={state} display='grid'>
      <Box alignItems='center' display='flex' gap='1x' justifyContent='space-between' minWidth='none'>
        <Name>{label}</Name>
        {unit && !unitAfter ? (
          <Box className={styles.unitOnLabel} flexShrink='0' tagName='span' whiteSpace='nowrap'>
            {unit}
          </Box>
        ) : null}
      </Box>
      <Box
        alignItems='flex-end'
        className={styles.value}
        cssVariables={assignInlineVars({
          [styles.characters]: String(size),
          [styles.unitShare]: String(unitShare)
        })}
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
        {unitAfter ? (
          <Box className={styles.unit} tagName='span'>
            {unit}
          </Box>
        ) : null}
      </Box>
      <Box className={styles.plot[orientation]} display='grid' minHeight='none' minWidth='none'>
        {ends ? (
          <>
            <Box className={[styles.end, styles.high[orientation]]} tagName='span' whiteSpace='nowrap'>
              {ends[1]}
            </Box>
            <Box className={[styles.end, styles.low[orientation]]} tagName='span' whiteSpace='nowrap'>
              {ends[0]}
            </Box>
          </>
        ) : null}
        {recent ? (
          <Box className={[styles.track, styles.rail[orientation]]} position='relative'>
            {range ? (
              <>
                <Box
                  className={[styles.span[orientation], styles.recent]}
                  cssVariables={spanVars(range.low, range.high)}
                  position='absolute'
                />
                {zones.map(zone => {
                  const from = Math.max(range.low, zone.from);
                  const to = Math.min(range.high, zone.to);

                  return to > from ? (
                    <Box
                      className={[styles.span[orientation], styles.mark[zone.state]]}
                      cssVariables={spanVars(from, to)}
                      key={`${zone.state}-${zone.from}`}
                      position='absolute'
                    />
                  ) : null;
                })}
              </>
            ) : null}
          </Box>
        ) : null}
        <Box
          aria-label={label}
          aria-valuemax={max}
          aria-valuemin={min}
          aria-valuenow={value ?? undefined}
          className={[styles.track, styles.main, cut ? styles.cut[orientation] : undefined]}
          cssVariables={assignInlineVars({ [styles.zero]: String(origin) })}
          minHeight='none'
          minWidth='none'
          overflow='hidden'
          position='relative'
          role='meter'
        >
          <Box
            className={[styles.span[orientation], styles.fill]}
            cssVariables={spanVars(origin, level)}
            position='absolute'
          />
        </Box>
        {marks ? (
          <Box className={[styles.track, styles.band[orientation]]} position='relative'>
            {zones.map(zone => (
              <Box
                className={[styles.span[orientation], styles.mark[zone.state]]}
                cssVariables={spanVars(zone.from, zone.to)}
                key={`${zone.state}-${zone.from}`}
                position='absolute'
              />
            ))}
          </Box>
        ) : null}
      </Box>
    </Frame>
  );
}
