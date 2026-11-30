import { describe, expect, it } from 'vitest';

import { HISTORY_SECONDS, SignalHistory } from './history.js';

const values = (array: ArrayLike<number>) => Array.from(array);

describe('SignalHistory', () => {
  it('keeps only changes', () => {
    const history = new SignalHistory();

    history.push(0, 5);
    history.push(50, 5);
    history.push(100, 6);
    history.push(150, null);
    history.push(200, null);

    expect(history.length).toBe(3);
  });

  it('holds a value until the next change, with nothing before the first', () => {
    const history = new SignalHistory();

    history.push(1000, 10);
    history.push(3000, 20);

    const columns = history.columns(0, 4000, 4);

    expect(values(columns.last)).toEqual([Number.NaN, 10, 10, 20]);
    expect(values(columns.min)).toEqual([Number.NaN, 10, 10, 20]);
  });

  it('keeps the lowest and highest value in each column', () => {
    const history = new SignalHistory();

    history.push(0, 10);
    history.push(100, 14);
    history.push(200, 8);
    history.push(300, 11);

    const columns = history.columns(0, 1000, 1);

    expect(values(columns.min)).toEqual([8]);
    expect(values(columns.max)).toEqual([14]);
    expect(values(columns.last)).toEqual([11]);
  });

  it('shows no value as a gap', () => {
    const history = new SignalHistory();

    history.push(0, 10);
    history.push(1000, null);
    history.push(3000, 20);

    expect(values(history.columns(0, 4000, 4).last)).toEqual([10, Number.NaN, Number.NaN, 20]);
  });

  it('forgets what is older than its window, keeping the value that holds into it', () => {
    const history = new SignalHistory();
    const window = HISTORY_SECONDS * 1000;

    history.push(0, 1);
    history.push(1000, 2);
    history.push(window + 2000, 3);

    expect(history.length).toBe(2);
    expect(values(history.columns(window + 1000, window + 3000, 2).last)).toEqual([2, 3]);
  });

  it('grows past its first capacity in order', () => {
    const history = new SignalHistory();

    for (let index = 0; index < 1000; index++) {
      history.push(index * 50, index);
    }

    expect(history.length).toBe(1000);
    expect(values(history.columns(0, 50_000, 10).last)).toEqual([99, 199, 299, 399, 499, 599, 699, 799, 899, 999]);
  });

  it('keeps its order after forgetting and growing', () => {
    const history = new SignalHistory();

    for (let index = 0; index < 20_000; index++) {
      history.push(index * 50, index % 7);
    }

    const end = 20_000 * 50;
    const columns = history.columns(end - 1000, end, 1);

    expect(history.length).toBeLessThanOrEqual(HISTORY_SECONDS * 20 + 1);
    expect(values(columns.min)).toEqual([0]);
    expect(values(columns.max)).toEqual([6]);
    expect(values(columns.last)).toEqual([19_999 % 7]);
  });
});
