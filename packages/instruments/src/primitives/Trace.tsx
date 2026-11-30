import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { useId } from 'react';

import * as styles from './Trace.css.js';

/** Temporary, to compare looks side by side; the ones not chosen go. */
export const traceAppearances = ['line', 'area', 'fading'] as const;

export type TraceAppearance = (typeof traceAppearances)[number];

/** Temporary, to compare how thresholds show; the ones not chosen go. */
export const traceThresholdLooks = ['none', 'lines', 'colour'] as const;

export type TraceThresholdLook = (typeof traceThresholdLooks)[number];

/**
 * A value's history, oldest first: where each point is across the trace, from 0 (left) to 1
 * (right), and its value there, `NaN` for a gap.
 */
export type TracePoints = {
  value: number[];
  x: number[];
};

export type TraceProps = {
  appearance?: TraceAppearance | undefined;
  /** The value at the top; higher values stay at the top. */
  max: number;
  /** The value at the bottom; lower values stay at the bottom. */
  min: number;
  points: TracePoints;
  thresholdLook?: TraceThresholdLook | undefined;
  thresholds?: Thresholds | undefined;
};

type Level = 'critical' | 'normal' | 'warning';

/** A horizontal band of the trace, from the top (0) to the bottom (1). */
type Region = { from: number; state: Level; to: number };

type Edge = { state: Exclude<Level, 'normal'>; y: number };

function edgesOf(side: Thresholds['high'], toY: (value: number) => number): Edge[] {
  return [
    ...(side?.critical === undefined ? [] : [{ state: 'critical' as const, y: toY(side.critical) }]),
    ...(side?.warning === undefined ? [] : [{ state: 'warning' as const, y: toY(side.warning) }])
  ];
}

/** Where on the trace values are normal, warning or critical, top to bottom. */
function regionsOf(thresholds: Thresholds | undefined, toY: (value: number) => number): Region[] {
  const top: Region[] = [];
  const bottom: Region[] = [];
  let from = 0;
  let to = 1;

  for (const edge of edgesOf(thresholds?.high, toY).sort((a, b) => a.y - b.y)) {
    if (edge.y > from) {
      top.push({ from, state: edge.state, to: edge.y });
      from = edge.y;
    }
  }

  for (const edge of edgesOf(thresholds?.low, toY).sort((a, b) => b.y - a.y)) {
    if (edge.y < to && edge.y > from) {
      bottom.unshift({ from: edge.y, state: edge.state, to });
      to = edge.y;
    }
  }

  return [...top, { from, state: 'normal' as const, to }, ...bottom].filter(region => region.to > region.from);
}

/** Runs of points with a value, split at gaps. */
function runsOf(points: TracePoints, toY: (value: number) => number): [number, number][][] {
  const runs: [number, number][][] = [];
  let run: [number, number][] = [];

  points.x.forEach((x, index) => {
    const value = points.value[index] ?? Number.NaN;

    if (Number.isNaN(value)) {
      if (run.length > 0) {
        runs.push(run);
        run = [];
      }

      return;
    }

    run.push([x, toY(value)]);
  });

  if (run.length > 0) {
    runs.push(run);
  }

  return runs;
}

function linePath(runs: [number, number][][]): string {
  return runs.map(run => run.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join('')).join('');
}

function areaPath(runs: [number, number][][]): string {
  return runs
    .map(run => {
      const first = run[0]?.[0] ?? 0;
      const last = run[run.length - 1]?.[0] ?? 0;

      return `M${first} 1${run.map(([x, y]) => `L${x} ${y}`).join('')}L${last} 1Z`;
    })
    .join('');
}

function bandPath(region: Region): string {
  return `M0 ${region.from}H1V${region.to}H0Z`;
}

/**
 * A value's recent history, drawn as the surface of a widget, under its value (0018). Fills its
 * container, in the container's `color`, so a widget tints it by state. On a fixed range, so a
 * steady value draws a steady line; values beyond it stay at its edge.
 */
export function Trace({ appearance = 'line', max, min, points, thresholdLook = 'none', thresholds }: TraceProps) {
  const id = useId().replaceAll(/[^\w-]/g, '');
  const span = max - min || 1;
  const toY = (value: number) => Math.min(1, Math.max(0, 1 - (value - min) / span));
  const runs = runsOf(points, toY);
  const line = linePath(runs);
  const fill = appearance === 'area' ? areaPath(runs) : '';
  const regions = regionsOf(thresholds, toY);
  const coloured = thresholdLook === 'colour' && regions.length > 1;
  const fade = `${id}-fade`;

  function drawing(state: Level, clip?: string) {
    return (
      <Box
        className={state === 'normal' ? undefined : styles.stateColour[state]}
        clipPath={clip === undefined ? undefined : `url(#${clip})`}
        key={clip ?? state}
        tagName='g'
      >
        {fill ? <Box className={styles.fill} d={fill} tagName='path' /> : null}
        <Box
          className={styles.line}
          d={line}
          stroke={appearance === 'fading' ? `url(#${fade})` : undefined}
          tagName='path'
          vectorEffect='non-scaling-stroke'
        />
      </Box>
    );
  }

  return (
    <Box aria-hidden className={styles.trace} preserveAspectRatio='none' tagName='svg' viewBox='0 0 1 1'>
      <Box tagName='defs'>
        <Box gradientUnits='userSpaceOnUse' id={fade} tagName='linearGradient' x1='0' x2='1' y1='0' y2='0'>
          <Box offset='0' stopColor='currentColor' stopOpacity='0' tagName='stop' />
          <Box offset='1' stopColor='currentColor' tagName='stop' />
        </Box>
        {coloured
          ? regions.map(region => (
              <Box id={`${id}-${region.from}`} key={region.from} tagName='clipPath'>
                <Box d={bandPath(region)} tagName='path' />
              </Box>
            ))
          : null}
      </Box>
      {thresholdLook === 'lines'
        ? [...edgesOf(thresholds?.high, toY), ...edgesOf(thresholds?.low, toY)].map(edge => (
            <Box
              className={styles.level[edge.state]}
              d={`M0 ${edge.y}H1`}
              key={`${edge.state}-${edge.y}`}
              tagName='path'
              vectorEffect='non-scaling-stroke'
            />
          ))
        : null}
      {coloured ? regions.map(region => drawing(region.state, `${id}-${region.from}`)) : drawing('normal')}
    </Box>
  );
}
