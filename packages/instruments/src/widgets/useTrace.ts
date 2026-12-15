import type { TracePoints } from '../primitives/Trace.js';

import { useSyncExternalStore } from 'react';

import { useStill } from '../primitives/Still.js';

import { HISTORY_COLUMNS, type SignalHistory } from './history.js';

/** How often traces redraw, at most: one clock for all of them, so they move together. */
const REDRAWS_PER_SECOND = 15;

const listeners = new Set<() => void>();
let now = 0;
let frame: number | undefined;

function tick(time: number) {
  if (time - now >= 1000 / REDRAWS_PER_SECOND - 1) {
    now = time;

    for (const listener of listeners) {
      listener();
    }
  }

  frame = requestAnimationFrame(tick);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  frame ??= requestAnimationFrame(tick);

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0 && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
  };
}

const getNow = () => now;

const stay = () => () => undefined;

/** Now on the clock every history shares, or the moment a `Still` MFD was stilled, which never moves. */
function useHistoryTime(): number {
  const at = useStill();
  const time = useSyncExternalStore(at === undefined ? subscribe : stay, getNow, getNow);

  return at ?? time;
}

/**
 * The last `seconds` of a signal's history as points for a `Trace`, ending a column behind now, as
 * the column past its right edge ends now. Moves on with one clock shared by every trace, at most 15
 * times a second, and only while the browser shows it (widgets/history.md); in a `Still` MFD, drawn
 * once.
 */
export function useTrace(history: SignalHistory | undefined, seconds: number): TracePoints | undefined {
  const time = useHistoryTime();
  const to = time - (seconds * 1000) / HISTORY_COLUMNS;

  return history?.points(to - seconds * 1000, to);
}

/**
 * A signal's lowest and highest values over the last `seconds`, up to now, for a Bar's recent range
 * (widgets/bar.md). Moves on with the clock every history shares.
 */
export function useRecentRange(
  history: SignalHistory | undefined,
  seconds: number
): { high: number; low: number } | undefined {
  const time = useHistoryTime();

  return history?.range(time - seconds * 1000, time);
}
