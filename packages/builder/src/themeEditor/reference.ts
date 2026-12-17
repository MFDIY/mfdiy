import type { TokenValues } from '@mfdiy/schema';

import { cherenkov } from '@mfdiy/instruments';

/**
 * The theme with Cherenkov's `gap`, for widgets shown on their own: they keep their size and place
 * as the theme's gap changes, which only the Spacing section's widgets follow,
 * so nothing else moves.
 */
export function withReferenceGap(values: TokenValues): TokenValues {
  return { ...values, gap: cherenkov.gap };
}
