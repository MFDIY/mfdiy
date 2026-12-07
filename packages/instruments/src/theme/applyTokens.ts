import {
  isScaleTokenName,
  type BundledFont,
  isValidTokenValue,
  tokens,
  type ScaleTokenName,
  type TokenName,
  type TokenValues
} from '@mfdiy/schema';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import { lightFill } from '../primitives/Light.css.js';
import { drumBlurMasks } from '../primitives/drumBlurMasks.js';
import { digitAdvance, digitBaseline, drumBlur, textBloom, warningFill } from '../primitives/shared.css.js';

import { vars } from './contract.css.js';
import { bundledFontFaces } from './fonts.js';

/**
 * Turns theme token values into inline CSS variables for a document, page or widget element: pass
 * the result to `Box`'s `cssVariables`. Invalid or unsafe values are dropped as a last line of
 * defence; themes should already have been validated with `ThemeSchema` when they were loaded. A
 * length of `0` becomes `0px`, which, unlike a bare `0`, can be added to other lengths in `calc()`.
 * A colour that names a palette step (`neutral.5`) becomes that step's variable, so it follows it.
 * A font becomes the family its files register, and the numbers font sets its digits' width and the
 * mask a drum blurs with too (Martian Mono's by resetting it, as it's the default). `light.fill` sets
 * how much a lit Light fills, and `warning.fill` how much what warns fills, 1 or 0, which styles can
 * mix by, and `text.glow` whether letters and digits bloom at all.
 */
export function applyTokens(values: TokenValues | undefined): Record<`--${string}`, string> {
  if (!values) {
    return {};
  }

  const assignments: Record<string, string> = {};

  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined && isValidTokenValue(name as TokenName, value)) {
      assignments[vars[name as TokenName]] = cssValue(name as TokenName, value.trim());
    }
  }

  const numeric = values['font.numeric'];

  if (numeric !== undefined && isValidTokenValue('font.numeric', numeric)) {
    const font = numeric.trim() as BundledFont;

    assignments[digitAdvance] = String(bundledFontFaces[font].advance);
    assignments[digitBaseline] = String(bundledFontFaces[font].baseline);
    assignments[drumBlur] = font === 'Martian Mono' ? 'initial' : `url("${drumBlurMasks[font]}")`;
  }

  const fill = values['light.fill'];

  if (fill !== undefined && isValidTokenValue('light.fill', fill)) {
    assignments[lightFill] = fill.trim() === 'on' ? '1' : '0';
  }

  const warning = values['warning.fill'];

  if (warning !== undefined && isValidTokenValue('warning.fill', warning)) {
    assignments[warningFill] = warning.trim() === 'on' ? '1' : '0';
  }

  const bloom = values['text.glow'];

  if (bloom !== undefined && isValidTokenValue('text.glow', bloom)) {
    assignments[textBloom] = parseFloat(bloom) === 0 ? 'none' : 'initial';
  }

  return assignInlineVars(assignments) as Record<`--${string}`, string>;
}

function cssValue(name: TokenName, value: string): string {
  if (isScaleTokenName(value)) {
    return vars[value as ScaleTokenName];
  }

  switch (tokens[name].type) {
    case 'font':
      return bundledFontFaces[value as BundledFont].family;
    case 'length':
      return value === '0' ? '0px' : value;
    default:
      return value;
  }
}
