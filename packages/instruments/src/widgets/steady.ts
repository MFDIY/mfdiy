/**
 * Ways to keep a fast-changing number readable without lagging what it says (0018, "Steadier
 * numbers"). Both are off unless asked for, and can be combined.
 */
export type SteadyOptions = {
  /** Changes the number shown only once the value has moved at least this far from it, in the signal's unit. */
  deadband?: number | undefined;
  /** Shows a new number at most this often, in milliseconds. */
  interval?: number | undefined;
};

export type SteadyState = {
  /** When the value last arrived. */
  at: number;
  raw: number;
  shown: number;
  shownAt: number;
};

/** Whether any way of steadying is turned on. */
export function isSteadied({ deadband, interval }: SteadyOptions): boolean {
  return (deadband !== undefined && deadband > 0) || (interval !== undefined && interval > 0);
}

/** What to show after a new value arrives at `now`, or after time passes with the same value. */
export function nextSteady(
  previous: SteadyState | undefined,
  raw: number,
  now: number,
  { deadband = 0, interval = 0 }: SteadyOptions
): SteadyState {
  if (!previous) {
    return { at: now, raw, shown: raw, shownAt: now };
  }

  const moved = deadband <= 0 || Math.abs(raw - previous.shown) >= deadband;
  const due = now - previous.shownAt >= interval;
  const show = moved && due && raw !== previous.shown;

  return { at: now, raw, shown: show ? raw : previous.shown, shownAt: show ? now : previous.shownAt };
}

/** When to look again with no new value: to show the latest once an interval has passed. */
export function steadyWakeAt(state: SteadyState, { deadband = 0, interval = 0 }: SteadyOptions): number | undefined {
  const waiting = state.shown !== state.raw && (deadband <= 0 || Math.abs(state.raw - state.shown) >= deadband);

  return interval > 0 && waiting && state.shownAt + interval > state.at ? state.shownAt + interval : undefined;
}
