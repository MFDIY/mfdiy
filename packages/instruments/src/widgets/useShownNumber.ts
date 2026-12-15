import type { ResolvedInput } from './manifest.js';
import type { ReadoutNumber } from '../primitives/Digits.js';

import { formatNumber } from './format.js';
import { useSteadyNumber } from './useSteadyNumber.js';

/**
 * A number input's value as a widget shows it (widgets/steady-numbers.md): steadied and limited to
 * its updates per second as its binding asks, then formatted with its decimals and padding. Every
 * widget that shows a number goes through here, so the Readout and the Bar can't drift apart. `null`
 * without a number value.
 */
export function useShownNumber(
  input: ResolvedInput | undefined,
  format: { decimals: number; digits: number }
): ReadoutNumber | null {
  const shown = useSteadyNumber(typeof input?.value === 'number' ? input.value : null, {
    limit: input?.steadyUpTo,
    perSecond: input?.updatesPerSecond,
    step: 10 ** -format.decimals
  });

  return shown === null ? null : formatNumber(shown, format);
}
