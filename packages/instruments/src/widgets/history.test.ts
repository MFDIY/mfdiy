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

  describe('every value', () => {
    it('holds a value until just before the next, with nothing before the first', () => {
      const points = history([
        [1000, 10],
        [3000, 20]
      ]).points(0, 4000, 'every');

      expect(points.x).toEqual([0, 0.2375, 0.25, 0.7375, 0.75, 1]);
      expect(points.value).toEqual([Number.NaN, Number.NaN, 10, 10, 20, 20]);
    });

    it('joins values a frame apart directly', () => {
      const points = history([
        [0, 1],
        [50, 2],
        [100, 3]
      ]).points(0, 100, 'every');

      expect(points.value).toEqual([1, 2, 3, 3]);
    });

    it('starts from the value held into the window', () => {
      const points = history([
        [0, 7],
        [5000, 8]
      ]).points(1000, 2000, 'every');

      expect(points.value).toEqual([7, 7]);
    });

    it('shows no value as a gap', () => {
      const points = history([
        [0, 10],
        [1000, null],
        [3000, 20]
      ]).points(0, 4000, 'every');

      expect(points.value.some(value => Number.isNaN(value))).toBe(true);
      expect(points.value.at(-1)).toBe(20);
    });
  });

  describe('columns', () => {
    it('averages each column by how long each value held', () => {
      const points = history([
        [0, 10],
        [750, 20]
      ]).points(0, 1000, 'average', 1);

      expect(points.value).toEqual([12.5]);
    });

    it('keeps the lowest and highest value in each column', () => {
      const points = history([
        [0, 10],
        [100, 14],
        [200, 8],
        [300, 11]
      ]).points(0, 1000, 'columns', 1);

      expect(points.value).toEqual([14, 8]);
    });

    it('keeps a value in its column as the window slides, when fixed in time', () => {
      const recorded = history([
        [0, 1],
        [1050, 5],
        [1150, 1]
      ]);
      const before = recorded.points(0, 4000, 'fixed', 4);
      const after = recorded.points(30, 4030, 'fixed', 4);

      expect(before.value.slice(2, 4)).toEqual([5, 1]);
      expect(after.value.slice(2, 4)).toEqual([5, 1]);
      expect(after.x[2]).toBeCloseTo((before.x[2] ?? 0) - 30 / 4000);
    });
  });

  it('forgets what is older than its window, keeping the value that holds into it', () => {
    const window = HISTORY_SECONDS * 1000;
    const recorded = history([
      [0, 1],
      [1000, 2],
      [window + 2000, 3]
    ]);

    expect(recorded.length).toBe(2);
    expect(recorded.points(window + 1000, window + 3000, 'every').value).toEqual([2, 2, 3, 3]);
  });

  it('keeps its order after forgetting and growing', () => {
    const recorded = new SignalHistory();

    for (let index = 0; index < 20_000; index++) {
      recorded.push(index * 50, index % 7);
    }

    const end = 20_000 * 50;
    const points = recorded.points(end - 1000, end, 'columns', 1);

    expect(recorded.length).toBeLessThanOrEqual(HISTORY_SECONDS * 20 + 1);
    expect(points.value).toEqual([6, 0]);
  });
});
