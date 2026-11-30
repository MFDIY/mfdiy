import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './BarSketch.css.js';
import { Frame } from './Frame.js';
import { Name } from './Name.js';
import { Trace, type TracePoints } from './Trace.js';

export const barSketchOrientations = ['vertical', 'horizontal'] as const;

export const barSketchHistoryLooks = ['none', 'range', 'afterglow', 'strip', 'behind'] as const;

export const barSketchMarks = ['off', 'lines', 'ticks', 'band', 'zones'] as const;

export const barSketchStates = ['normal', 'warning', 'critical'] as const;

export type BarSketchProps = {
  /** Labels at the low and high ends of the scale, e.g. `Empty` and `Full`. */
  ends?: readonly [low: string, high: string] | undefined;
  /** The value's recent history, drawn as `historyLook` shows it. */
  history?: TracePoints | undefined;
  /** Temporary: how the history shows, to compare the options (0018). */
  historyLook?: (typeof barSketchHistoryLooks)[number] | undefined;
  label: string;
  /** Temporary: how the thresholds show on the track, to compare the options. */
  marks?: (typeof barSketchMarks)[number] | undefined;
  max: number;
  min: number;
  orientation?: (typeof barSketchOrientations)[number] | undefined;
  state?: (typeof barSketchStates)[number] | undefined;
  thresholds?: Thresholds | undefined;
  value: number | null;
};

/** A threshold's part of the scale, and `edge`, where it starts. */
type Span = { edge: number; from: number; state: 'critical' | 'warning'; to: number };

/** The parts of the scale beyond each threshold, from the threshold to the end of the scale. */
function zonesOf(thresholds: Thresholds | undefined, at: (value: number) => number): Span[] {
  const high = (['warning', 'critical'] as const).flatMap(state => {
    const value = thresholds?.high?.[state];

    return value === undefined ? [] : [{ edge: at(value), from: at(value), state, to: 1 }];
  });
  const low = (['warning', 'critical'] as const).flatMap(state => {
    const value = thresholds?.low?.[state];

    return value === undefined ? [] : [{ edge: at(value), from: 0, state, to: at(value) }];
  });

  return [...high, ...low];
}

function lowest(values: number[]): number | undefined {
  const known = values.filter(value => !Number.isNaN(value));

  return known.length > 0 ? Math.min(...known) : undefined;
}

function highest(values: number[]): number | undefined {
  const known = values.filter(value => !Number.isNaN(value));

  return known.length > 0 ? Math.max(...known) : undefined;
}

function spanVars(from: number, to: number) {
  return assignInlineVars({ [styles.from]: String(Math.min(from, to)), [styles.to]: String(Math.max(from, to)) });
}

/**
 * The fill's recent positions, faint and fading with age, like a phosphor's afterglow: where the
 * value has been shows past where it is.
 */
function Afterglow({
  at,
  orientation,
  origin,
  points
}: {
  at: (value: number) => number;
  orientation: 'horizontal' | 'vertical';
  origin: number;
  points: TracePoints;
}) {
  const count = points.value.length;

  return (
    <Box
      aria-hidden
      className={styles.layer}
      inset='none'
      position='absolute'
      preserveAspectRatio='none'
      tagName='svg'
      viewBox='0 0 1 1'
    >
      {points.value.map((value, index) => {
        if (Number.isNaN(value)) {
          return null;
        }

        const age = (index + 1) / count;
        const from = Math.min(origin, at(value));
        const length = Math.abs(at(value) - origin);

        const d =
          orientation === 'vertical' ? `M0 ${1 - from - length}h1v${length}h-1Z` : `M${from} 0h${length}v1h-${length}Z`;

        return (
          <Box className={styles.glow} d={d} fillOpacity={0.05 * age * age} key={points.x[index]} tagName='path' />
        );
      })}
    </Box>
  );
}

/**
 * Temporary: a sketch of the Bar's redesign (0018), to compare ways to show its history and its
 * thresholds side by side. The fill runs from zero when the scale includes it, so a scale from −5 to
 * 10 fills either way from a third of the way along; otherwise from the low end.
 */
export function BarSketch({
  ends,
  history,
  historyLook = 'none',
  label,
  marks = 'off',
  max,
  min,
  orientation = 'vertical',
  state = 'normal',
  thresholds,
  value
}: BarSketchProps) {
  const span = max - min || 1;
  const at = (point: number) => Math.min(1, Math.max(0, (point - min) / span));
  const origin = at(Math.min(max, Math.max(min, 0)));
  const level = value === null ? origin : at(value);
  const look = history ? historyLook : 'none';
  const zones = marks === 'off' ? [] : zonesOf(thresholds, at);
  const side = marks === 'ticks' || marks === 'band';
  const recentLow = history ? lowest(history.value) : undefined;
  const recentHigh = history ? highest(history.value) : undefined;
  const trace = history ? <Trace max={max} min={min} points={history} thresholds={thresholds} /> : null;

  return (
    <Frame className={styles.bar} data-state={state} display='grid'>
      <Name>{label}</Name>
      <Box className={styles.plot[orientation][look]} display='grid' minHeight='none' minWidth='none'>
        {look === 'strip' ? (
          <Box
            className={styles.history}
            containerType='size'
            minHeight='none'
            minWidth='none'
            overflow='hidden'
            position='relative'
          >
            {orientation === 'vertical' ? trace : <Box className={styles.turned}>{trace}</Box>}
          </Box>
        ) : null}
        {look === 'range' ? (
          <Box className={styles.rail} position='relative'>
            {recentLow === undefined || recentHigh === undefined ? null : (
              <Box
                className={[styles.span[orientation], styles.recent]}
                cssVariables={spanVars(at(recentLow), at(recentHigh))}
                position='absolute'
              />
            )}
          </Box>
        ) : null}
        <Box
          aria-label={label}
          aria-valuemax={max}
          aria-valuemin={min}
          aria-valuenow={value ?? undefined}
          className={styles.track}
          minHeight='none'
          minWidth='none'
          overflow='hidden'
          position='relative'
          role='meter'
        >
          {marks === 'zones'
            ? zones.map(zone => (
                <Box
                  className={[styles.span[orientation], styles.zone[zone.state]]}
                  cssVariables={spanVars(zone.from, zone.to)}
                  key={`${zone.state}-${zone.from}`}
                  position='absolute'
                />
              ))
            : null}
          {look === 'afterglow' && history ? (
            <Afterglow at={at} orientation={orientation} origin={origin} points={history} />
          ) : null}
          <Box
            className={[styles.span[orientation], styles.fill, look === 'behind' ? styles.faintFill : undefined]}
            cssVariables={spanVars(origin, level)}
            position='absolute'
          />
          {look === 'behind' ? (
            <Box className={[styles.layer, styles.history]} inset='none' position='absolute'>
              {trace}
            </Box>
          ) : null}
          {origin > 0 && origin < 1 ? (
            <Box
              className={[styles.line[orientation], styles.zero]}
              cssVariables={spanVars(origin, origin)}
              position='absolute'
            />
          ) : null}
          {marks === 'lines'
            ? zones.map(zone => (
                <Box
                  className={[styles.line[orientation], styles.mark[zone.state]]}
                  cssVariables={spanVars(zone.edge, zone.edge)}
                  key={`${zone.state}-${zone.from}`}
                  position='absolute'
                />
              ))
            : null}
        </Box>
        {ends || side ? (
          <Box
            className={[styles.ends, side ? styles.endsBeside[orientation] : undefined]}
            display='flex'
            flexDirection={orientation === 'vertical' ? 'column-reverse' : 'row'}
            justifyContent='space-between'
            position='relative'
            whiteSpace='nowrap'
          >
            {marks === 'ticks'
              ? zones.map(zone => (
                  <Box
                    className={[styles.tick[orientation], styles.mark[zone.state]]}
                    cssVariables={spanVars(zone.edge, zone.edge)}
                    key={`${zone.state}-${zone.from}`}
                    position='absolute'
                  />
                ))
              : null}
            {marks === 'band'
              ? zones.map(zone => (
                  <Box
                    className={[styles.band[orientation], styles.mark[zone.state]]}
                    cssVariables={spanVars(zone.from, zone.to)}
                    key={`${zone.state}-${zone.from}`}
                    position='absolute'
                  />
                ))
              : null}
            <Box tagName='span'>{ends?.[0]}</Box>
            <Box tagName='span'>{ends?.[1]}</Box>
          </Box>
        ) : null}
      </Box>
    </Frame>
  );
}
