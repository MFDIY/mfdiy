import { useEffect, useState } from 'react';

import { isSteadied, nextSteady, steadyWakeAt, type SteadyOptions, type SteadyState } from './steady.js';

/**
 * The number to show for a fast-changing value, steadied as `options` ask
 * (widgets/steady-numbers.md). With neither setting on, it's the value itself. Thresholds are never
 * judged on what this returns, only on the value.
 */
export function useSteadyNumber(value: number | null, options: SteadyOptions): number | null {
  const { limit, perSecond, step } = options;
  const steadied = isSteadied(options);
  const [state, setState] = useState<SteadyState | undefined>(undefined);

  useEffect(() => {
    if (value === null || !steadied) {
      return;
    }

    const current = { limit, perSecond, step };
    const wakeAt = state?.raw === value ? steadyWakeAt(state, current) : performance.now();

    if (wakeAt === undefined) {
      return;
    }

    const timer = setTimeout(
      () => setState(previous => nextSteady(previous, value, performance.now(), current)),
      Math.max(0, wakeAt - performance.now())
    );

    return () => clearTimeout(timer);
  }, [limit, perSecond, state, steadied, step, value]);

  if (value === null || !steadied) {
    return value;
  }

  return state?.shown ?? value;
}
