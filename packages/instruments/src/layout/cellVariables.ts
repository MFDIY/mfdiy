import { assignInlineVars } from '@vanilla-extract/dynamic';

import { cell, pageCell } from '../primitives/shared.css.js';

/**
 * Lays out the widgets inside an element as if on a page whose cell is `cellPixels` across
 * (ADR-0018). For widgets drawn outside a page, such as the theme editor's (themes/theme-editor.md).
 * Pass the result to `Box`'s `cssVariables`.
 */
export function cellVariables(cellPixels: number): Record<`--${string}`, string> {
  const size = `${cellPixels}px`;

  return assignInlineVars({ [cell]: size, [pageCell]: size }) as Record<`--${string}`, string>;
}
