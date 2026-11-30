import type { SignalHistory } from './history.js';
import type { TraceColumns } from '../primitives/Trace.js';

import { useSyncExternalStore } from 'react';

/** How often traces redraw, at most: one clock for all of them, so they move together. */
const REDRAWS_PER_SECOND = 15;
/** How many columns a trace is drawn in, whatever its size or window. */
export const TRACE_COLUMNS = 120;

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

/**
 * The last `seconds` of a signal's history in columns for a `Trace`, moving on with one clock shared
 * by every trace, at most 15 times a second, and only while the browser shows it (0018).
 */
export function useTrace(history: SignalHistory | undefined, seconds: number): TraceColumns | undefined {
  const time = useSyncExternalStore(subscribe, getNow, getNow);

  return history?.columns(time - seconds * 1000, time, TRACE_COLUMNS);
}
