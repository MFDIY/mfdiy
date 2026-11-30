/**
 * Keeps a fast-changing number readable without lagging what it says (0018, "Steady numbers").
 * Both settings are off unless given, and can be combined.
 */
export type SteadyOptions = {
  /**
   * Steady numbers: the furthest the number shown may be from the value, in the signal's unit.
   * Below it, the deadband narrows to the jitter measured on the value, and a number keeps moving
   * the way it moves by a `step`; only turning back needs the deadband.
   */
  limit?: number | undefined;
  /** Shows a new number at most this many times a second. */
  perSecond?: number | undefined;
  /** The smallest change shown, one unit of the last digit; 1 unless given. */
  step?: number | undefined;
};

export type SteadyState = {
  /** When the value last changed. */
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

function interval({ perSecond }: SteadyOptions): number {
  return perSecond !== undefined && perSecond > 0 ? 1000 / perSecond : 0;
}

/** Whether either setting is turned on. */
export function isSteadied(options: SteadyOptions): boolean {
  return (options.limit !== undefined && options.limit > 0) || interval(options) > 0;
}

/** The deadband in force: the jitter measured on the value, up to the limit. */
export function steadyBand(state: SteadyState, { limit = 0 }: SteadyOptions): number {
  return Math.min(limit, state.jitter * JITTER_TO_BAND);
}

function hasMoved(state: SteadyState, options: SteadyOptions): boolean {
  const delta = state.raw - state.shown;
  const band = steadyBand(state, options);
  const need = Math.sign(delta) === state.direction ? Math.min(options.step ?? 1, band) : band;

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

  if (now - previous.shownAt < interval(options) || !hasMoved(state, options)) {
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

/** When to look again with no new value: to show the latest once it's time for a new number. */
export function steadyWakeAt(state: SteadyState, options: SteadyOptions): number | undefined {
  const wait = interval(options);

  return wait > 0 && hasMoved(state, options) && state.shownAt + wait > state.at ? state.shownAt + wait : undefined;
}
