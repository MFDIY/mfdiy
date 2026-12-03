import { cellVariables, phosphor, vars } from '@mfdiy/instruments';
import { lengthToUnits, tokenNames, tokens, type TokenName, type TokenValues } from '@mfdiy/schema';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import { resolvedValue } from './TokenField.js';

/*
 * The screen the theme editor shows a theme on (0028): the same on every device, so a theme looks
 * the same while it's made on a phone or a PC. A 16:10 screen of 1024 × 640 px with the default
 * 24 × 16 grid gives a cell of about 40 px, as the instruments' stories use; a unit, a thousandth of
 * its shorter side (0022), is 0.64 px.
 */

/** A cell of the reference screen's page, in pixels. */
export const REFERENCE_CELL = 40;

/** A unit on the reference screen, in pixels. */
export const REFERENCE_UNIT = 0.64;

const lengthTokens = tokenNames.filter(name => tokens[name].type === 'length');

/** A length token of the theme in pixels on the reference screen, magnified by `scale`. */
export function lengthPixels(name: TokenName, values: TokenValues, scale = 1): number {
  return (lengthToUnits(resolvedValue(name, values)) ?? 0) * REFERENCE_UNIT * scale;
}

/**
 * The theme with Phosphor's `gap`, for widgets shown on their own: they keep their size and place
 * as the theme's gap changes, which only the Spacing section's widgets follow (0028).
 */
export function withReferenceGap(values: TokenValues): TokenValues {
  return { ...values, gap: phosphor.gap };
}

/**
 * Lays out widgets inside an element as on the reference screen, magnified by `scale`: the cell and
 * every length of the theme in pixels, so a widget at 3 is the same widget, three times the size.
 * With `applyTokens` for the rest of the theme; pass both to `Box`'s `cssVariables`.
 */
export function referenceVariables(values: TokenValues, scale = 1): Record<`--${string}`, string> {
  return {
    ...cellVariables(REFERENCE_CELL * scale),
    ...(assignInlineVars(
      Object.fromEntries(lengthTokens.map(name => [vars[name], `${lengthPixels(name, values, scale)}px`]))
    ) as Record<`--${string}`, string>)
  };
}
