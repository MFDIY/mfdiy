/**
 * Ways to keep a fast-changing number readable without lagging what it says (0018, "Steadier
 * numbers"). All are off unless asked for, and can be combined; being compared before choosing.
 */
export type SteadyOptions = {
  /** Narrows the deadband to the jitter measured on the value, up to `deadband`. */
  adaptive?: boolean | undefined;
  /** Changes the number shown only once the value has moved at least this far from it, in the signal's unit. */
  deadband?: number | undefined;
  /** Shows a new number at most this often, in milliseconds. */
  interval?: number | undefined;
  /** Lets the number keep moving the way it last moved by `step`; only turning back needs the deadband. */
  ratchet?: boolean | undefined;
  /** The smallest change shown, one unit of the last digit; 1 unless given. */
  step?: number | undefined;
};

export type SteadyState = {
  /** When the value last arrived. */
  at: number;
  /** Which way the number shown last moved: -1, 0 or 1. */
  direction: number;
  /** How far the value strays from its trend each time it changes, smoothed. */
  jitter: number;
  raw: number;
  shown: number;
  shownAt: number;
  /** How fast the value moves, per millisecond, smoothed. */
  slope: number;
};

const ESTIMATE_TIME_CONSTANT_MS = 500;
const JITTER_TO_BAND = 3;

/** Whether any way of steadying is turned on. */
export function isSteadied({ deadband, interval }: SteadyOptions): boolean {
  return (deadband !== undefined && deadband > 0) || (interval !== undefined && interval > 0);
}

/** The deadband in force: the one asked for, or, adapting, the measured jitter up to it. */
export function steadyBand(state: SteadyState, { adaptive = false, deadband = 0 }: SteadyOptions): number {
  return adaptive ? Math.min(deadband, state.jitter * JITTER_TO_BAND) : deadband;
}

function hasMoved(state: SteadyState, options: SteadyOptions): boolean {
  const delta = state.raw - state.shown;
  const band = steadyBand(state, options);
  const need = options.ratchet && Math.sign(delta) === state.direction ? Math.min(options.step ?? 1, band) : band;

  return delta !== 0 && (band <= 0 || Math.abs(delta) >= need);
}

/** What to show after a new value arrives at `now`, or after time passes with the same value. */
export function nextSteady(
  previous: SteadyState | undefined,
  raw: number,
  now: number,
  options: SteadyOptions
): SteadyState {
  if (!previous) {
    return { at: now, direction: 0, jitter: 0, raw, shown: raw, shownAt: now, slope: 0 };
  }

  const elapsed = Math.max(1, now - previous.at);
  const change = raw - previous.raw;
  const weight = change === 0 ? 0 : Math.min(1, elapsed / ESTIMATE_TIME_CONSTANT_MS);
  const residual = Math.abs(change - previous.slope * elapsed);
  const state: SteadyState = {
    ...previous,
    at: change === 0 ? previous.at : now,
    jitter: previous.jitter + (residual - previous.jitter) * weight,
    raw,
    slope: previous.slope + (change / elapsed - previous.slope) * weight
  };
  const due = now - previous.shownAt >= (options.interval ?? 0);

  if (!due || !hasMoved(state, options)) {
    return state;
  }

  const delta = raw - previous.shown;

  return {
    ...state,
    direction: Math.abs(delta) >= (options.step ?? 1) / 2 ? Math.sign(delta) : previous.direction,
    shown: raw,
    shownAt: now
  };
}

/** When to look again with no new value: to show the latest once an interval has passed. */
export function steadyWakeAt(state: SteadyState, options: SteadyOptions): number | undefined {
  const interval = options.interval ?? 0;

  return interval > 0 && hasMoved(state, options) && state.shownAt + interval > state.at
    ? state.shownAt + interval
    : undefined;
}
