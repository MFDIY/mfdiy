import type { TracePoints } from '../primitives/Trace.js';

import { historyWindows } from '@mfdiy/schema';

/** How far back a signal's history goes, in seconds: the longest window a widget can show (widgets/history.md). */
export const HISTORY_SECONDS = Math.max(...historyWindows);

const INITIAL_CAPACITY = 256;

/** How many columns a history is averaged in, whatever its window (widgets/history.md). */
export const HISTORY_COLUMNS = 120;

/**
 * The recent history of one number signal, as the moments it changed: a value holds until the next
 * one, as frames only carry what changed, and `null` (no value) is a gap. Kept in a ring that grows
 * as needed and forgets what's older than `HISTORY_SECONDS`, so a signal that holds still costs
 * nothing. Times are the receiving device's, in milliseconds (`performance.now()`), so a history
 * never depends on the gaming PC's clock.
 */
export class SignalHistory {
  #times = new Float64Array(INITIAL_CAPACITY);
  #values = new Float64Array(INITIAL_CAPACITY);
  #start = 0;
  #length = 0;

  /** How many changes are kept. */
  get length(): number {
    return this.#length;
  }

  push(time: number, value: number | null) {
    const next = value ?? Number.NaN;

    if (this.#length > 0) {
      const last = this.#valueAt(this.#length - 1);

      if (last === next || (Number.isNaN(last) && Number.isNaN(next))) {
        return;
      }
    }

    this.#forget(time - HISTORY_SECONDS * 1000);

    if (this.#length === this.#times.length) {
      this.#grow();
    }

    const index = (this.#start + this.#length) % this.#times.length;

    this.#times[index] = time;
    this.#values[index] = next;
    this.#length++;
  }

  /**
   * The history from `from` to `to` as points for a `Trace`: `x` from 0 (`from`) to 1 (`to`), and the
   * value there, `NaN` for a gap. Each point is the average of a column of equal time, weighted by how
   * long each value held in it. Columns are fixed in time, starting at whole multiples of their width,
   * so a value stays in its column as the window slides and the line already drawn never changes
   * (widgets/history.md). At 10 s a column is under two of the game's frames, so it shows every
   * value. One more column is averaged on each side, so the line always runs past both edges and its
   * ends never show; the one after `to` ends a column after it, which must not be in the future.
   */
  points(from: number, to: number, count = HISTORY_COLUMNS): TracePoints {
    const width = (to - from) / count;
    const points: TracePoints = { value: [], x: [] };

    for (let start = Math.floor(from / width) * width - width; start < to + width; start += width) {
      const end = Math.min(start + width, to + width);
      let sum = 0;
      let held = 0;

      this.#held(start, end, (value, duration) => {
        if (!Number.isNaN(value) && duration > 0) {
          sum += value * duration;
          held += duration;
        }
      });

      points.x.push(((start + end) / 2 - from) / (to - from));
      points.value.push(held > 0 ? sum / held : Number.NaN);
    }

    return points;
  }

  /** The lowest and highest values held between `from` and `to`, or `undefined` without any (widgets/bar.md). */
  range(from: number, to: number): { high: number; low: number } | undefined {
    let high = Number.NEGATIVE_INFINITY;
    let low = Number.POSITIVE_INFINITY;

    this.#held(from, to, (value, duration) => {
      if (!Number.isNaN(value) && duration > 0) {
        high = Math.max(high, value);
        low = Math.min(low, value);
      }
    });

    return high >= low ? { high, low } : undefined;
  }

  /** Each value held between `from` and `to`, with how long it held there. */
  #held(from: number, to: number, visit: (value: number, duration: number) => void) {
    let index = this.#firstAfter(from);
    let value = index > 0 ? this.#valueAt(index - 1) : Number.NaN;
    let since = from;

    for (; index < this.#length && this.#timeAt(index) < to; index++) {
      const time = this.#timeAt(index);

      visit(value, time - since);
      value = this.#valueAt(index);
      since = time;
    }

    visit(value, to - since);
  }

  #timeAt(index: number): number {
    return this.#times[(this.#start + index) % this.#times.length] ?? Number.NaN;
  }

  #valueAt(index: number): number {
    return this.#values[(this.#start + index) % this.#values.length] ?? Number.NaN;
  }

  /** The first change after `time`, or `length` if none. */
  #firstAfter(time: number): number {
    let low = 0;
    let high = this.#length;

    while (low < high) {
      const middle = (low + high) >>> 1;

      if (this.#timeAt(middle) <= time) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }

    return low;
  }

  /** Drops changes before `time`, keeping the last of them, as it holds into the window. */
  #forget(time: number) {
    while (this.#length > 1 && this.#timeAt(1) <= time) {
      this.#start = (this.#start + 1) % this.#times.length;
      this.#length--;
    }
  }

  #grow() {
    const times = new Float64Array(this.#times.length * 2);
    const values = new Float64Array(this.#values.length * 2);

    for (let index = 0; index < this.#length; index++) {
      times[index] = this.#timeAt(index);
      values[index] = this.#valueAt(index);
    }

    this.#times = times;
    this.#values = values;
    this.#start = 0;
  }
}
