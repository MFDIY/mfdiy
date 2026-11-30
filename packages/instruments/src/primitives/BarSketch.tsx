import type { TracePoints } from './Trace.js';
import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './BarSketch.css.js';
import { Frame } from './Frame.js';
import { Name } from './Name.js';

export const barSketchOrientations = ['vertical', 'horizontal'] as const;

export const barSketchStates = ['normal', 'warning', 'critical'] as const;

/** How long a recent high or low holds before it falls back, in seconds. */
const HOLD_SECONDS = 1;
/** How fast a recent high or low falls back, as a share of the scale a second. */
const FALL_PER_SECOND = 0.1;

export type BarSketchProps = {
  /** Labels at the low and high ends of the scale, e.g. `Empty` and `Full`. */
  ends?: readonly [low: string, high: string] | undefined;
  /** Temporary: the recent high and low fall back after a moment, like an audio meter's peaks. */
  falling?: boolean | undefined;
  label: string;
  /** Temporary: a band beside the track over each threshold's part of the scale. */
  marks?: boolean | undefined;
  max: number;
  min: number;
  orientation?: (typeof barSketchOrientations)[number] | undefined;
  /** The value's recent history, shown as its range on a rail beside the track. */
  recent?: TracePoints | undefined;
  /** How many seconds `recent` covers. */
  recentSeconds?: number | undefined;
  state?: (typeof barSketchStates)[number] | undefined;
  thresholds?: Thresholds | undefined;
  value: number | null;
  /** The value as text on the top line, e.g. `34%` or `6.6 g`. */
  valueText?: string | undefined;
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

/**
 * The recent low and high, on the scale. Falling, each point counts for less with its age once it
 * has held a moment, so an extreme falls back towards the value instead of dropping out at once.
 */
function rangeOf(
  points: TracePoints,
  seconds: number,
  falling: boolean,
  at: (value: number) => number
): { high: number; low: number } | undefined {
  let high = Number.NEGATIVE_INFINITY;
  let low = Number.POSITIVE_INFINITY;

  points.value.forEach((value, index) => {
    if (Number.isNaN(value)) {
      return;
    }

    const age = (1 - (points.x[index] ?? 1)) * seconds;
    const fall = falling ? Math.max(0, age - HOLD_SECONDS) * FALL_PER_SECOND : 0;
    const point = at(value);

    high = Math.max(high, point - fall);
    low = Math.min(low, point + fall);
  });

  return high >= low ? { high, low } : undefined;
}

function spanVars(from: number, to: number) {
  return assignInlineVars({ [styles.from]: String(Math.min(from, to)), [styles.to]: String(Math.max(from, to)) });
}

/**
 * Temporary: a sketch of the Bar's redesign (0018). The fill runs from zero when the scale includes
 * it, so a scale from −5 to 10 fills either way from a third of the way along; otherwise from the
 * low end. A vertical bar's end labels sit above and below it, and room for the recent range and
 * the thresholds is kept on either side whether they show or not, so bars of one size are equally
 * thick, whatever their labels say and whatever they show.
 */
export function BarSketch({
  ends,
  falling = false,
  label,
  marks = false,
  max,
  min,
  orientation = 'vertical',
  recent,
  recentSeconds = 10,
  state = 'normal',
  thresholds,
  value,
  valueText
}: BarSketchProps) {
  const span = max - min || 1;
  const at = (point: number) => Math.min(1, Math.max(0, (point - min) / span));
  const origin = at(Math.min(max, Math.max(min, 0)));
  const level = value === null ? origin : at(value);
  const zones = zonesOf(thresholds, at);
  const range = recent ? rangeOf(recent, recentSeconds, falling, at) : undefined;

  return (
    <Frame className={styles.bar} data-state={state} display='grid'>
      <Box alignItems='center' display='flex' gap='1x' justifyContent='space-between' minWidth='none'>
        <Name>{label}</Name>
        {valueText ? (
          <Box className={styles.value} flexShrink='0' tagName='span' whiteSpace='nowrap'>
            {valueText}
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
          className={[styles.track, styles.main]}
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
          {origin > 0 && origin < 1 ? (
            <Box
              className={[styles.line[orientation], styles.zero]}
              cssVariables={spanVars(origin, origin)}
              position='absolute'
            />
          ) : null}
        </Box>
        {marks ? (
          <Box className={styles.band[orientation]} position='relative'>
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
