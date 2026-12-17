import { isScaleTokenName, type TokenValues } from '@mfdiy/schema';

import { colourScale, hexToOklch, neutralScale, oklchToHex, scaleTokens } from './scales.js';
import { cherenkov } from './themes.js';

/**
 * What a new theme starts from: its core colours, one per scale, and whether it's dark or light. A
 * new theme is never blank, as a half-filled one looks broken and these few choices decide the rest.
 */
export type ThemeSeed = {
  /** The accent: what's lit, selected and on. Pinned as the scale's solid step, 8. */
  accent: string;
  /** Leave it out for a red that suits a dark or a light theme. */
  critical?: string | undefined;
  /** A light theme: its scales run dark from a light background (ADR-0007). */
  light?: boolean | undefined;
  /** Tints the greys; only its hue and strength count. Leave it out for a grey tinted towards the accent. */
  neutral?: string | undefined;
  /** Leave it out for an amber that suits a dark or a light theme. */
  warning?: string | undefined;
};

/**
 * The warning and critical colours a seed takes when it leaves them out, for a dark and a light
 * theme: Cherenkov's gold and red on a dark one, as in the flagship theme.
 */
export const seedDefaults = {
  dark: { critical: cherenkov['critical.8'], warning: cherenkov['warning.8'] },
  light: { critical: '#b3241b', warning: '#8c5a00' }
} as const;

const shapeTokens = Object.fromEntries(Object.entries(cherenkov).filter(([name]) => !isScaleTokenName(name)));

const MAX_NEUTRAL_CHROMA = 0.05;
const DEFAULT_NEUTRAL_CHROMA = 0.015;

/**
 * The neutral a seed takes when it leaves one out: a grey tinted towards the accent's hue, as a mid
 * step shows it, or a plain grey before there's an accent.
 */
export function defaultNeutral(accent: string | undefined, light = false): string {
  return oklchToHex({
    c: accent ? DEFAULT_NEUTRAL_CHROMA : 0,
    h: accent ? hexToOklch(accent).h : 0,
    l: light ? 0.53 : 0.54
  });
}

/**
 * A theme's palette from its seed: the nine steps of each of the four
 * scales, built in OKLCH so neighbouring steps stay distinct. The accent, warning and critical are
 * pinned at step 8; the neutral runs from background to text in the neutral's hue, at its strength up
 * to a strongly tinted grey. Every colour in the theme follows the palette. The other primitives are
 * copied from Cherenkov's, so a new theme is whole and never changes when Cherenkov does (ADR-0014).
 */
export function seedTokens(seed: ThemeSeed): TokenValues {
  const light = seed.light === true;
  const defaults = seedDefaults[light ? 'light' : 'dark'];
  const neutral = hexToOklch(seed.neutral ?? defaultNeutral(seed.accent, light));

  return {
    ...shapeTokens,
    ...scaleTokens('neutral', neutralScale(neutral.h, Math.min(neutral.c, MAX_NEUTRAL_CHROMA), { light })),
    ...scaleTokens('accent', colourScale(seed.accent, { light })),
    ...scaleTokens('warning', colourScale(seed.warning ?? defaults.warning, { light })),
    ...scaleTokens('critical', colourScale(seed.critical ?? defaults.critical, { light }))
  };
}
