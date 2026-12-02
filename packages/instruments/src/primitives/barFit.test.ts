import { describe, expect, it } from 'vitest';

import { barFits, fitHorizontalBar, type BarRoom } from './barFit.js';

/** A bar 5 cells wide and `rows` cells tall, with everything shown, padded as in Phosphor. */
const room = (rows: number, shown: Partial<BarRoom> = {}): BarRoom => ({
  band: true,
  columns: 5,
  ends: true,
  padding: 0.12,
  rail: true,
  rows,
  ...shown
});

const order = (rows: readonly number[], shown?: Partial<BarRoom>) =>
  rows.map(height => barFits.indexOf(fitHorizontalBar(room(height, shown))));

describe('fitHorizontalBar', () => {
  it('keeps the value under the top line on a new bar, 5 × 3 cells', () => {
    expect(fitHorizontalBar(room(3))).toBe('below');
  });

  it('collapses in order as the bar gets shorter, to one line', () => {
    const steps = order([3, 2.6, 2.4, 2.2, 2, 1.8, 1.6, 1.4, 1, 0.6]);

    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(new Set(steps)).toEqual(new Set([0, 1, 2, 3, 4]));
  });

  it('skips dropping the end labels when there are none', () => {
    expect(order([3, 2.5, 2, 1.5, 1], { ends: false })).not.toContain(barFits.indexOf('noEnds'));
  });

  it('keeps more on a bar without lanes or end labels', () => {
    expect(fitHorizontalBar(room(2, { band: false, ends: false, rail: false }))).toBe('below');
  });
});
