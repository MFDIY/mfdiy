import type { SignalState } from '@mfdiy/schema';

import { useEffect, useState } from 'react';

import { BEAT } from '../primitives/blink.js';

/** How long before the beat a held critical alert ends, so it's gone before the clock turns it red again. */
const BEAT_LEAD = 50;

const severity: Record<SignalState, number> = { normal: 0, warning: 1, critical: 2 };

/**
 * When a held state falls back, `seconds` after `now` (both on `performance.now()`'s clock). A
 * critical alert, which blinks, holds on until just before the next beat, so it ends on its wink,
 * in step with every blinking widget, rather than mid-blink (widgets/alerts.md): at most a beat
 * later.
 */
export function holdEnds(now: number, seconds: number, held: SignalState): number {
  const end = now + seconds * 1000;

  return held === 'critical' ? Math.ceil((end + BEAT_LEAD) / BEAT) * BEAT - BEAT_LEAD : end;
}

/**
 * Steadies states (builder/connecting-data.md): a state rises at once, so a warning is never late,
 * but falls back only after the value has stayed back for that input's hold, in seconds, and a
 * critical one on the beat (`holdEnds`). Keyed by input; an input without a hold follows its state
 * directly. Only the state is held: the value stays live.
 */
export function useHeldStates(
  states: Readonly<Record<string, SignalState>>,
  holdSeconds: Readonly<Record<string, number | undefined>>
): Record<string, SignalState> {
  const [shown, setShown] = useState<Record<string, SignalState>>(states);
  const next: Record<string, SignalState> = {};

  for (const [input, state] of Object.entries(states)) {
    const previous = shown[input] ?? 'normal';
    const held = (holdSeconds[input] ?? 0) > 0 && severity[state] < severity[previous];

    next[input] = held ? previous : state;
  }

  const changed =
    Object.keys(next).length !== Object.keys(shown).length ||
    Object.entries(next).some(([input, state]) => shown[input] !== state);

  if (changed) {
    setShown(next);
  }

  const waiting = Object.entries(next)
    .filter(([input, state]) => states[input] !== state)
    .map(([input, held]) => `${input}:${states[input]}:${holdSeconds[input]}:${held}`)
    .join(',');

  useEffect(() => {
    if (waiting === '') {
      return;
    }

    const now = performance.now();
    const timers = waiting.split(',').map(entry => {
      const [input = '', state = 'normal', seconds = '0', held = 'normal'] = entry.split(':');

      return setTimeout(
        () => {
          setShown(current => ({ ...current, [input]: state as SignalState }));
        },
        holdEnds(now, Number(seconds), held as SignalState) - now
      );
    });

    return () => timers.forEach(clearTimeout);
  }, [waiting]);

  return next;
}
