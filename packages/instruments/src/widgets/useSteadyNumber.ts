import { useEffect, useState } from 'react';

import { isSteadied, nextSteady, steadyWakeAt, type SteadyOptions, type SteadyState } from './steady.js';

/**
 * The number to show for a fast-changing value, steadied as `options` ask (0018). With no options
 * set, it's the value itself. Thresholds are never judged on what this returns, only on the value.
 */
export function useSteadyNumber(value: number | null, options: SteadyOptions): number | null {
  const { adaptive, deadband, interval, ratchet, step } = options;
  const steadied = isSteadied(options);
  const [state, setState] = useState<SteadyState | undefined>(undefined);

  useEffect(() => {
    if (value === null || !steadied) {
      return;
    }

    const current = { adaptive, deadband, interval, ratchet, step };
    const wakeAt = state?.raw === value ? steadyWakeAt(state, current) : performance.now();

    if (wakeAt === undefined) {
      return;
    }

    const timer = setTimeout(
      () => setState(previous => nextSteady(previous, value, performance.now(), current)),
      Math.max(0, wakeAt - performance.now())
    );

    return () => clearTimeout(timer);
  }, [adaptive, deadband, interval, ratchet, state, steadied, step, value]);

  if (value === null || !steadied) {
    return value;
  }

  return state?.shown ?? value;
}
