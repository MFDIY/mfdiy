import { lengthToUnits, resolveToken, tokenNames, tokens, type TokenName, type TokenValues } from '@mfdiy/schema';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import { applyTokens } from '../theme/applyTokens.js';
import { vars } from '../theme/contract.css.js';
import { cherenkov } from '../theme/themes.js';

import { cellVariables } from './cellVariables.js';

/*
 * The screen widgets are shown on outside a page, in the theme editor (themes/theme-editor.md) and in
 * the stories (widgets/sizing.md): the same everywhere, so a widget looks the same while a theme is
 * made on a phone or a PC, and in Storybook as in the theme editor. 40 px is about what a cell comes
 * out as on average when a new profile is seeded with roughly square cells, whatever the screen
 * (builder/shapes-and-grids.md): a 16:10 screen of 1024 × 640 px with the default 24 × 16 grid; a
 * unit, a thousandth of its shorter side (ADR-0009), is 0.64 px.
 */

/** A cell of the reference screen's page, in pixels. */
export const REFERENCE_CELL = 40;

/** A unit on the reference screen, in pixels. */
export const REFERENCE_UNIT = 0.64;

const lengthTokens = tokenNames.filter(name => tokens[name].type === 'length');

/** A length token of the theme in pixels on the reference screen, magnified by `scale`; Cherenkov's where the theme sets none. */
export function lengthPixels(name: TokenName, values: TokenValues, scale = 1): number {
  return (lengthToUnits(resolveToken(name, { ...cherenkov, ...values }) ?? '') ?? 0) * REFERENCE_UNIT * scale;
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

/**
 * Every length of the theme as on the reference screen, in proportion to a cell of `cell` (any CSS
 * length, such as `33cqmin`): for a picture of widgets that scales with what holds it, such as
 * `ThemePreview`. Pass the result to `Box`'s `cssVariables`.
 */
export function lengthsByCell(values: TokenValues, cell: string): Record<`--${string}`, string> {
  return assignInlineVars(
    Object.fromEntries(
      lengthTokens.map(name => [vars[name], `calc(${lengthPixels(name, values) / REFERENCE_CELL} * ${cell})`])
    )
  ) as Record<`--${string}`, string>;
}

/**
 * A theme, its lengths in pixels on the reference screen (`referenceVariables`), for widgets shown
 * outside a page, as in a story. Pass the result to `Box`'s `cssVariables`.
 */
export function referenceTheme(values: TokenValues | undefined): Record<`--${string}`, string> {
  return { ...applyTokens(values), ...referenceVariables(values ?? {}) };
}
