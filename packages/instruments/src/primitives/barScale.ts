import type { Thresholds } from '@mfdiy/schema';

import { assignInlineVars } from '@vanilla-extract/dynamic';

import { from as fromVar, to as toVar } from './Bar.css.js';

/** A threshold's part of a bar's scale, from 0 (low end) to 1 (high end). */
export type BarZone = { from: number; state: 'critical' | 'warning'; to: number };

/**
 * Where a value falls along a bar, from 0 (where it starts: bottom or left) to 1 (top or right); values
 * beyond the scale stay at its ends. A reversed bar runs its scale the other way (widgets/bar.md).
 */
export function barScale(min: number, max: number, reversed = false): (value: number) => number {
  const span = max - min || 1;

  return value => {
    const at = Math.min(1, Math.max(0, (value - min) / span));

    return reversed ? 1 - at : at;
  };
}

/**
 * Each threshold's part of the scale, warnings first, so a critical part covers the warning under it:
 * from the threshold to the scale's end, wherever `at` puts the ends.
 */
export function barZones(
  thresholds: Thresholds | undefined,
  at: (value: number) => number,
  min: number,
  max: number
): BarZone[] {
  return (['warning', 'critical'] as const).flatMap(state => {
    const high = thresholds?.high?.[state];
    const low = thresholds?.low?.[state];

    return [
      ...(high === undefined ? [] : [{ from: at(high), state, to: at(max) }]),
      ...(low === undefined ? [] : [{ from: at(min), state, to: at(low) }])
    ];
  });
}

/** Places a part along a bar, from `from` to `to` on its scale. */
export function barSpan(from: number, to: number) {
  return assignInlineVars({ [fromVar]: String(Math.min(from, to)), [toVar]: String(Math.max(from, to)) });
}
