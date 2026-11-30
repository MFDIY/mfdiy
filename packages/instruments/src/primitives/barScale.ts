import type { Thresholds } from '@mfdiy/schema';

import { assignInlineVars } from '@vanilla-extract/dynamic';

import { from as fromVar, to as toVar } from './Bar.css.js';

/** A threshold's part of a bar's scale, from 0 (low end) to 1 (high end). */
export type BarZone = { from: number; state: 'critical' | 'warning'; to: number };

/** Where a value falls on a scale, from 0 (low end) to 1 (high end); values beyond it stay at its ends. */
export function barScale(min: number, max: number): (value: number) => number {
  const span = max - min || 1;

  return value => Math.min(1, Math.max(0, (value - min) / span));
}

/** Each threshold's part of the scale, warnings first, so a critical part covers the warning under it. */
export function barZones(thresholds: Thresholds | undefined, at: (value: number) => number): BarZone[] {
  return (['warning', 'critical'] as const).flatMap(state => {
    const high = thresholds?.high?.[state];
    const low = thresholds?.low?.[state];

    return [
      ...(high === undefined ? [] : [{ from: at(high), state, to: 1 }]),
      ...(low === undefined ? [] : [{ from: 0, state, to: at(low) }])
    ];
  });
}

/** Places a part along a bar, from `from` to `to` on its scale. */
export function barSpan(from: number, to: number) {
  return assignInlineVars({ [fromVar]: String(Math.min(from, to)), [toVar]: String(Math.max(from, to)) });
}
