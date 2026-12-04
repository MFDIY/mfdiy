import { describe, expect, it } from 'vitest';

import { barFits, fitHorizontalBar, fitVerticalBar, type BarRoom } from './barFit.js';

/** A bar 5 cells wide and `rows` cells tall, with everything shown, padded as in Cherenkov. */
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

/** A bar 6 cells tall and `columns` cells wide, with everything shown, padded as in Cherenkov. */
const upright = (columns: number, shown: Partial<BarRoom> = {}): BarRoom => ({
  ...room(6, shown),
  columns,
  rows: 6
});

describe('fitVerticalBar', () => {
  it('stays upright while it is wide enough', () => {
    expect(fitVerticalBar(upright(3))).toBe('upright');
  });

  it('turns and gives way as a horizontal bar as tall as it is wide', () => {
    for (const columns of [2.5, 2, 1.8, 1.4, 1, 0.6]) {
      const fit = fitHorizontalBar({ ...room(columns), columns: 6 });

      expect(fitVerticalBar(upright(columns))).toBe(fit === 'below' ? 'upright' : fit);
    }
  });

  it('turns on a narrow bar of 2 cells, its value on the top line', () => {
    expect(fitVerticalBar(upright(2))).toBe('line');
  });

  it('ends as one line on a bar a cell wide', () => {
    expect(fitVerticalBar(upright(1))).toBe('single');
  });
});
