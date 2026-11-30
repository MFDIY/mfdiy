import type { TracePoints } from '../primitives/Trace.js';

/** How far back a signal's history goes, in seconds: the longest a widget can show. */
export const HISTORY_SECONDS = 300;

/** About how often the game sends a frame: a value held longer than this was held, not moving. */
const FRAME_MS = 50;

const INITIAL_CAPACITY = 256;

/** Temporary, to compare ways of drawing a history side by side; the ones not chosen go. */
export const traceMethods = ['columns', 'fixed', 'average', 'every'] as const;

/**
 * - `columns`: the lowest and highest value in each column, columns counted back from now.
 * - `fixed`: the same, in columns fixed in time, so a value stays in its column as it slides.
 * - `average`: the average in each column fixed in time, weighted by how long each value held.
 * - `every`: every value as it came, held until the next.
 */
export type TraceMethod = (typeof traceMethods)[number];

type Column = { max: number; mean: number; min: number; x: number };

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
   * The history from `from` to `to` as points for a `Trace`: `x` from 0 (`from`) to 1 (`to`), and
   * the value there, `NaN` for a gap. `count` is how many columns the column methods use.
   */
  points(from: number, to: number, method: TraceMethod = 'every', count = 120): TracePoints {
    if (method === 'every') {
      return this.#every(from, to);
    }

    const points: TracePoints = { value: [], x: [] };

    for (const column of this.#columns(from, to, count, method !== 'columns')) {
      if (method === 'average') {
        points.x.push(column.x);
        points.value.push(column.mean);
      } else {
        points.x.push(column.x, column.x);
        points.value.push(column.max, column.min);
      }
    }

    return points;
  }

  /** Every value as it came, held until just before the next. */
  #every(from: number, to: number): TracePoints {
    const span = to - from;
    const points: TracePoints = { value: [], x: [] };
    let index = this.#firstAfter(from);
    let held = index > 0 ? this.#valueAt(index - 1) : Number.NaN;
    let heldSince = from;

    points.x.push(0);
    points.value.push(held);

    for (; index < this.#length && this.#timeAt(index) <= to; index++) {
      const time = this.#timeAt(index);
      const holdUntil = Math.max(heldSince, time - FRAME_MS);

      if (holdUntil > heldSince) {
        points.x.push((holdUntil - from) / span);
        points.value.push(held);
      }

      held = this.#valueAt(index);
      heldSince = time;
      points.x.push((time - from) / span);
      points.value.push(held);
    }

    points.x.push(1);
    points.value.push(held);

    return points;
  }

  /**
   * Columns of equal time from `from` to `to`, each with its lowest, highest and average value.
   * Fixed in time, they start at whole multiples of their width, so a value stays in its column.
   */
  #columns(from: number, to: number, count: number, fixed: boolean): Column[] {
    const width = (to - from) / count;
    const first = fixed ? Math.floor(from / width) * width : from;
    const columns: Column[] = [];

    for (let start = first; start < to; start += width) {
      const end = Math.min(start + width, to);
      let min = Number.NaN;
      let max = Number.NaN;
      let sum = 0;
      let held = 0;

      this.#held(start, end, (value, duration) => {
        if (Number.isNaN(value) || duration <= 0) {
          return;
        }

        min = Number.isNaN(min) || value < min ? value : min;
        max = Number.isNaN(max) || value > max ? value : max;
        sum += value * duration;
        held += duration;
      });

      columns.push({ max, mean: held > 0 ? sum / held : Number.NaN, min, x: ((start + end) / 2 - from) / (to - from) });
    }

    return columns;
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
