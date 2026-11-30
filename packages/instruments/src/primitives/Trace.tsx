import type { Thresholds } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';
import { useId } from 'react';

import * as styles from './Trace.css.js';

/** Temporary, to compare looks side by side; the ones not chosen go. */
export const traceAppearances = ['line', 'area', 'columns', 'fading'] as const;

export type TraceAppearance = (typeof traceAppearances)[number];

/** Temporary, to compare how thresholds show; the ones not chosen go. */
export const traceThresholdLooks = ['none', 'lines', 'bands', 'colour'] as const;

export type TraceThresholdLook = (typeof traceThresholdLooks)[number];

/** A value's history in columns of equal time, oldest first: lowest, highest and last value in each, `NaN` for none. */
export type TraceColumns = {
  last: ArrayLike<number>;
  max: ArrayLike<number>;
  min: ArrayLike<number>;
};

export type TraceProps = {
  appearance?: TraceAppearance | undefined;
  columns: TraceColumns;
  /** The value at the top; higher values stay at the top. */
  max: number;
  /** The value at the bottom; lower values stay at the bottom. */
  min: number;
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

function linePath(columns: TraceColumns, toY: (value: number) => number): string {
  let path = '';
  let drawing = false;

  for (let index = 0; index < columns.last.length; index++) {
    const low = columns.min[index] ?? Number.NaN;
    const high = columns.max[index] ?? Number.NaN;
    const last = columns.last[index] ?? Number.NaN;
    const x = index + 0.5;

    if (Number.isNaN(high)) {
      drawing = false;
      continue;
    }

    path += `${drawing ? 'L' : 'M'}${x} ${toY(high)}`;

    if (low !== high) {
      path += `L${x} ${toY(low)}`;
    }

    drawing = !Number.isNaN(last);

    if (drawing) {
      path += `L${x} ${toY(last)}`;
    }
  }

  return path;
}

function areaPath(columns: TraceColumns, toY: (value: number) => number): string {
  let path = '';
  let start: number | undefined;

  for (let index = 0; index <= columns.last.length; index++) {
    const high = columns.max[index] ?? Number.NaN;

    if (Number.isNaN(high)) {
      if (start !== undefined) {
        path += `L${index} 1L${start} 1Z`;
        start = undefined;
      }

      continue;
    }

    if (start === undefined) {
      start = index;
      path += `M${index} 1L${index} ${toY(high)}`;
    }

    path += `L${index + 1} ${toY(high)}`;
  }

  return path;
}

function columnsPath(columns: TraceColumns, toY: (value: number) => number): string {
  let path = '';

  for (let index = 0; index < columns.last.length; index++) {
    const high = columns.max[index] ?? Number.NaN;

    if (!Number.isNaN(high)) {
      path += `M${index + 0.15} 1V${toY(high)}H${index + 0.85}V1Z`;
    }
  }

  return path;
}

function bandPath(region: Region, width: number): string {
  return `M0 ${region.from}H${width}V${region.to}H0Z`;
}

/**
 * A value's recent history, drawn as the surface of a widget, under its value (0018). Fills its
 * container, in the container's `color`, so a widget tints it by state. On a fixed range, so a
 * steady value draws a steady line; values beyond it stay at its edge.
 */
export function Trace({ appearance = 'line', columns, max, min, thresholdLook = 'none', thresholds }: TraceProps) {
  const id = useId().replaceAll(/[^\w-]/g, '');
  const count = columns.last.length;
  const span = max - min || 1;
  const toY = (value: number) => Math.min(1, Math.max(0, 1 - (value - min) / span));
  const line = appearance === 'columns' ? '' : linePath(columns, toY);
  const fill =
    appearance === 'area' ? areaPath(columns, toY) : appearance === 'columns' ? columnsPath(columns, toY) : '';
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
        {line ? (
          <Box
            className={styles.line}
            d={line}
            stroke={appearance === 'fading' ? `url(#${fade})` : undefined}
            tagName='path'
            vectorEffect='non-scaling-stroke'
          />
        ) : null}
      </Box>
    );
  }

  return (
    <Box aria-hidden className={styles.trace} preserveAspectRatio='none' tagName='svg' viewBox={`0 0 ${count} 1`}>
      <Box tagName='defs'>
        <Box gradientUnits='userSpaceOnUse' id={fade} tagName='linearGradient' x1='0' x2={count} y1='0' y2='0'>
          <Box offset='0' stopColor='currentColor' stopOpacity='0' tagName='stop' />
          <Box offset='1' stopColor='currentColor' tagName='stop' />
        </Box>
        {coloured
          ? regions.map(region => (
              <Box id={`${id}-${region.from}`} key={region.from} tagName='clipPath'>
                <Box d={bandPath(region, count)} tagName='path' />
              </Box>
            ))
          : null}
      </Box>
      {thresholdLook === 'bands'
        ? regions
            .filter(region => region.state !== 'normal')
            .map(region => (
              <Box
                className={styles.band[region.state as Exclude<Level, 'normal'>]}
                d={bandPath(region, count)}
                key={region.from}
                tagName='path'
              />
            ))
        : null}
      {thresholdLook === 'lines'
        ? [...edgesOf(thresholds?.high, toY), ...edgesOf(thresholds?.low, toY)].map(edge => (
            <Box
              className={styles.level[edge.state]}
              d={`M0 ${edge.y}H${count}`}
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
