import {
  isScaleTokenName,
  isValidTokenValue,
  tokens,
  type ScaleTokenName,
  type TokenName,
  type TokenValues
} from '@mfdiy/schema';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import { vars } from './contract.css.js';

/**
 * Turns theme token values into inline CSS variables for a document, page or widget element: pass
 * the result to `Box`'s `cssVariables`. Invalid or unsafe values are dropped as a last line of
 * defence; themes should already have been validated with `ThemeSchema` when they were loaded. A
 * length of `0` becomes `0px`, which, unlike a bare `0`, can be added to other lengths in `calc()`.
 * A colour that names a palette step (`neutral.5`) becomes that step's variable, so it follows it.
 */
export function applyTokens(values: TokenValues | undefined): Record<`--${string}`, string> {
  if (!values) {
    return {};
  }

  const assignments: Record<string, string> = {};

  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined && isValidTokenValue(name as TokenName, value)) {
      assignments[vars[name as TokenName]] = isScaleTokenName(value.trim())
        ? vars[value.trim() as ScaleTokenName]
        : tokens[name as TokenName].type === 'length' && value.trim() === '0'
          ? '0px'
          : value;
    }
  }

  return assignInlineVars(assignments) as Record<`--${string}`, string>;
}
