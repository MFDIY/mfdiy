import { describe, expect, it } from 'vitest';

import { HISTORY_SECONDS, SignalHistory } from './history.js';

function history(changes: [number, number | null][]): SignalHistory {
  const result = new SignalHistory();

  for (const [time, value] of changes) {
    result.push(time, value);
  }

  return result;
}

describe('SignalHistory', () => {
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

    expect(points.value).toEqual([12.5]);
    expect(points.x).toEqual([0.5]);
  });

  it('holds a value until the next change, with nothing before the first', () => {
    const points = history([
      [1000, 10],
      [3000, 20]
    ]).points(0, 4000, 4);

    expect(points.value).toEqual([Number.NaN, 10, 10, 20]);
  });

  it('averages only the time with a value, and shows a column without one as a gap', () => {
    const points = history([
      [0, 10],
      [500, null],
      [2000, 20]
    ]).points(0, 3000, 3);

    expect(points.value).toEqual([10, Number.NaN, 20]);
  });

  it('keeps a value in its column as the window slides', () => {
    const recorded = history([
      [0, 1],
      [1050, 5],
      [1150, 1]
    ]);
    const before = recorded.points(0, 4000, 4);
    const after = recorded.points(30, 4030, 4);

    expect(after.value.slice(0, 4)).toEqual(before.value);
    expect(after.x[1]).toBeCloseTo((before.x[1] ?? 0) - 30 / 4000);
  });

  it('forgets what is older than its window, keeping the value that holds into it', () => {
    const window = HISTORY_SECONDS * 1000;
    const recorded = history([
      [0, 1],
      [1000, 2],
      [window + 2000, 3]
    ]);

    expect(recorded.length).toBe(2);
    expect(recorded.points(window + 1000, window + 3000, 2).value).toEqual([2, 3]);
  });

  it('keeps its order after forgetting and growing', () => {
    const recorded = new SignalHistory();

    for (let index = 0; index < 20_000; index++) {
      recorded.push(index * 50, index % 2 === 0 ? 0 : 10);
    }

    const end = 20_000 * 50;

    expect(recorded.length).toBeLessThanOrEqual(HISTORY_SECONDS * 20 + 1);
    expect(recorded.points(end - 1000, end, 1).value).toEqual([5]);
  });
});
