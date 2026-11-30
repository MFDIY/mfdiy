import type { TraceColumns } from '../primitives/Trace.js';

/** How far back a signal's history goes, in seconds: the longest a widget can show. */
export const HISTORY_SECONDS = 300;

const INITIAL_CAPACITY = 256;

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
   * The values held from `from` to `to`, in `count` columns of equal time: each column's lowest and
   * highest, so jitter still shows however long the window, and the one it ends on. `NaN` where
   * there was no value, or nothing yet.
   */
  columns(from: number, to: number, count: number): TraceColumns {
    const columns = {
      last: new Float64Array(count),
      max: new Float64Array(count),
      min: new Float64Array(count)
    };
    const step = (to - from) / count;
    let index = this.#firstAfter(from);
    let current = index > 0 ? this.#valueAt(index - 1) : Number.NaN;

    for (let column = 0; column < count; column++) {
      const start = from + column * step;
      const end = start + step;

      while (index < this.#length && this.#timeAt(index) <= start) {
        current = this.#valueAt(index);
        index++;
      }

      let min = current;
      let max = current;

      while (index < this.#length && this.#timeAt(index) < end) {
        current = this.#valueAt(index);
        min = Number.isNaN(min) || current < min ? current : min;
        max = Number.isNaN(max) || current > max ? current : max;
        index++;
      }

      columns.last[column] = current;
      columns.max[column] = max;
      columns.min[column] = min;
    }

    return columns;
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
