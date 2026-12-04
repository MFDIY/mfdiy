import type { TokenValues } from '@mfdiy/schema';

import { ice } from '@mfdiy/instruments';

/**
 * The theme with Ice's `gap`, for widgets shown on their own: they keep their size and place
 * as the theme's gap changes, which only the Spacing section's widgets follow (0028).
 */
export function withReferenceGap(values: TokenValues): TokenValues {
  return { ...values, gap: ice.gap };
}
