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
  /** The value at the top; higher values stay at the top. */
  max: number;
  /** The value at the bottom; lower values stay at the bottom. */
  min: number;
  points: TracePoints;
  /** Parts of the trace beyond a warning or critical level, while the value was there, take its colour (0023). */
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

/**
 * Where on the trace a threshold's colour shows: its band between the levels, only while the value
 * was in it or beyond, so an area that fills up through a low level isn't coloured while the value
 * is high. Each point stands for a column as wide as the space between points.
 */
function beyondPath(region: Region, points: TracePoints, toY: (value: number) => number): string {
  const half = ((points.x[1] ?? 1) - (points.x[0] ?? 0)) / 2;
  const top = region.from === 0;
  let path = '';

  points.x.forEach((x, index) => {
    const value = points.value[index] ?? Number.NaN;

    if (!Number.isNaN(value) && (top ? toY(value) < region.to : toY(value) > region.from)) {
      path += `M${x - half} ${region.from}H${x + half}V${region.to}H${x - half}Z`;
    }
  });

  return path;
}

/**
 * A value's recent history, drawn as the surface of a widget, under its value (0018): a line over
 * a faint area, filled from zero, or from the bottom or top when the range doesn't include zero.
 * Fills its container, in the container's `color`, so a widget tints it by state; parts beyond a
 * threshold, while the value was beyond it, take its colour. On a fixed range, so a steady value draws a steady line; values beyond
 * it stay at its edge.
 */
export function Trace({ max, min, points, thresholds }: TraceProps) {
  const id = useId().replaceAll(/[^\w-]/g, '');
  const span = max - min || 1;
  const toY = (value: number) => Math.min(1, Math.max(0, 1 - (value - min) / span));
  const runs = runsOf(points, toY);
  const line = linePath(runs);
  const area = areaPath(runs, toY(0));
  const beyond = regionsOf(thresholds, toY)
    .filter(region => region.state !== 'normal')
    .map(region => ({ ...region, path: beyondPath(region, points, toY) }))
    .filter(region => region.path !== '');
  const normal = `M-1 -1H2V2H-1Z${beyond.map(region => region.path).join('')}`;

  function drawing(clip: string, state: Level) {
    return (
      <Box
        className={state === 'normal' ? undefined : styles.stateColour[state]}
        clipPath={beyond.length > 0 ? `url(#${clip})` : undefined}
        key={clip}
        tagName='g'
      >
        <Box className={styles.fill} d={area} tagName='path' />
        <Box className={styles.line} d={line} tagName='path' vectorEffect='non-scaling-stroke' />
      </Box>
    );
  }

  return (
    <Box aria-hidden className={styles.trace} preserveAspectRatio='none' tagName='svg' viewBox='0 0 1 1'>
      {beyond.length > 0 ? (
        <Box tagName='defs'>
          <Box id={`${id}-normal`} tagName='clipPath'>
            <Box clipRule='evenodd' d={normal} tagName='path' />
          </Box>
          {beyond.map(region => (
            <Box id={`${id}-${region.from}`} key={region.from} tagName='clipPath'>
              <Box d={region.path} tagName='path' />
            </Box>
          ))}
        </Box>
      ) : null}
      {drawing(`${id}-normal`, 'normal')}
      {beyond.map(region => drawing(`${id}-${region.from}`, region.state))}
    </Box>
  );
}
