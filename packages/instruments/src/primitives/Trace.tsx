import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { useId } from 'react';

import * as styles from './Trace.css.js';

/**
 * A value's history, oldest first: where each point is across the trace, from 0 (left) to 1
 * (right), and its value there, `NaN` for a gap.
 */
export type TracePoints = {
  value: number[];
  x: number[];
};

export type TraceProps = {
  /** Fills the area between the line and zero, or the bottom or top when the range doesn't include zero. */
  fill?: boolean | undefined;
  /** The value at the top; higher values stay at the top. */
  max: number;
  /** The value at the bottom; lower values stay at the bottom. */
  min: number;
  points: TracePoints;
  /** The parts of the trace in a warning or critical band take its colour. */
  thresholds?: Thresholds | undefined;
};

type Level = 'critical' | 'normal' | 'warning';

/** A horizontal band of the trace, from the top (0) to the bottom (1). */
type Region = { from: number; state: Level; to: number };

type Edge = { state: Exclude<Level, 'normal'>; y: number };

type Point = [x: number, y: number];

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
function runsOf(points: TracePoints, toY: (value: number) => number): Point[][] {
  const runs: Point[][] = [];
  let run: Point[] = [];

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

function linePath(runs: Point[][]): string {
  return runs.map(run => run.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join('')).join('');
}

/** The area between each run and `base`, so a range that runs below zero fills up and down from it. */
function areaPath(runs: Point[][], base: number): string {
  return runs
    .map(run => {
      const first = run[0]?.[0] ?? 0;
      const last = run.at(-1)?.[0] ?? 0;

      return `M${first} ${base}${run.map(([x, y]) => `L${x} ${y}`).join('')}L${last} ${base}Z`;
    })
    .join('');
}

function bandPath(region: Region): string {
  return `M-1 ${region.from}H2V${region.to}H-1Z`;
}

/**
 * A value's recent history, drawn as the surface of a widget, under its value: a line, over a faint
 * area if filled, from zero, or from the bottom or top when the range doesn't include zero. Fills its
 * container, in the container's `color`, so a widget tints it by state; the parts in a threshold's
 * band take its colour. On a fixed range, so a steady value draws a steady line; values beyond it
 * stay at its edge. Points beyond either side are clipped, so a line that runs past both edges never
 * shows its ends.
 *
 * Never fitted to the values in view, which makes a steady value's jitter look like wild swings.
 *
 * Not a dashed line at each threshold, nor bands across the whole trace: only the trace itself takes
 * their colour.
 */
export function Trace({ fill = false, max, min, points, thresholds }: TraceProps) {
  const id = useId().replaceAll(/[^\w-]/g, '');
  const span = max - min || 1;
  const toY = (value: number) => Math.min(1, Math.max(0, 1 - (value - min) / span));
  const runs = runsOf(points, toY);
  const line = linePath(runs);
  const area = fill ? areaPath(runs, toY(0)) : '';
  const regions = regionsOf(thresholds, toY);
  const clipped = regions.length > 1;

  return (
    <Box aria-hidden className={styles.trace} preserveAspectRatio='none' tagName='svg' viewBox='0 0 1 1'>
      {clipped ? (
        <Box tagName='defs'>
          {regions.map(region => (
            <Box id={`${id}-${region.from}`} key={region.from} tagName='clipPath'>
              <Box d={bandPath(region)} tagName='path' />
            </Box>
          ))}
        </Box>
      ) : null}
      {regions.map(region => (
        <Box
          className={region.state === 'normal' ? undefined : styles.stateColour[region.state]}
          clipPath={clipped ? `url(#${id}-${region.from})` : undefined}
          key={region.from}
          tagName='g'
        >
          {area ? <Box className={styles.fill} d={area} tagName='path' /> : null}
          <Box className={styles.line} d={line} tagName='path' vectorEffect='non-scaling-stroke' />
        </Box>
      ))}
    </Box>
  );
}
