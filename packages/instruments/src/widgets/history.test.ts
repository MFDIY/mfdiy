import { describe, expect, it } from 'vitest';

import { HISTORY_SECONDS, SignalHistory } from './history.js';

/** The columns inside the window, without the one past each edge. */
const inside = (values: number[]) => values.slice(1, -1);

function history(changes: [number, number | null][]): SignalHistory {
  const result = new SignalHistory();

  for (const [time, value] of changes) {
    result.push(time, value);
  }

  return result;
}

describe('SignalHistory', () => {
  it('finds the lowest and highest values held in a window, gaps aside', () => {
    const changes = history([
      [0, 50],
      [100, 80],
      [200, null],
      [300, 20],
      [400, 60]
    ]);

    expect(changes.range(50, 450)).toEqual({ high: 80, low: 20 });
    expect(changes.range(320, 450)).toEqual({ high: 60, low: 20 });
    expect(changes.range(210, 290)).toBeUndefined();
  });

  it('keeps only changes', () => {
    expect(
      history([
        [0, 5],
        [50, 5],
        [100, 6],
        [150, null],
        [200, null]
      ]).length
    ).toBe(3);
  });

  it('averages each column by how long each value held', () => {
    const points = history([
      [0, 10],
      [750, 20]
    ]).points(0, 1000, 1);

    expect(inside(points.value)).toEqual([12.5]);
    expect(inside(points.x)).toEqual([0.5]);
  });

  it('averages a column past each edge, so the line runs past both', () => {
    const points = history([[0, 1]]).points(1000, 2000, 4);

    expect(points.x[0]).toBeLessThan(0);
    expect(points.x.at(-1)).toBeGreaterThan(1);
    expect(points.x).toHaveLength(6);
  });

  it('holds a value until the next change, with nothing before the first', () => {
    const points = history([
      [1000, 10],
      [3000, 20]
    ]).points(0, 4000, 4);

    expect(inside(points.value)).toEqual([Number.NaN, 10, 10, 20]);
  });

  it('averages only the time with a value, and shows a column without one as a gap', () => {
    const points = history([
      [0, 10],
      [500, null],
      [2000, 20]
    ]).points(0, 3000, 3);

    expect(inside(points.value)).toEqual([10, Number.NaN, 20]);
  });

  it('keeps a value in its column as the window slides', () => {
    const recorded = history([
      [0, 1],
      [1050, 5],
      [1150, 1]
    ]);
    const before = recorded.points(0, 4000, 4);
    const after = recorded.points(30, 4030, 4);

    expect(after.value.slice(0, 5)).toEqual(before.value.slice(0, 5));
    expect(after.x[2]).toBeCloseTo((before.x[2] ?? 0) - 30 / 4000);
  });

  it('forgets what is older than its window, keeping the value that holds into it', () => {
    const window = HISTORY_SECONDS * 1000;
    const recorded = history([
      [0, 1],
      [1000, 2],
      [window + 2000, 3]
    ]);

    expect(recorded.length).toBe(2);
    expect(inside(recorded.points(window + 1000, window + 3000, 2).value)).toEqual([2, 3]);
  });

  it('keeps its order after forgetting and growing', () => {
    const recorded = new SignalHistory();

    for (let index = 0; index < 20_000; index++) {
      recorded.push(index * 50, index % 2 === 0 ? 0 : 10);
    }

    const end = 20_000 * 50;

    expect(recorded.length).toBeLessThanOrEqual(HISTORY_SECONDS * 20 + 1);
    expect(inside(recorded.points(end - 2000, end - 1000, 1).value)).toEqual([5]);
  });
});
