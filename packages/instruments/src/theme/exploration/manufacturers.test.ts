import { resolveToken, scaleNames, scaleSteps, ThemeSchema, type TokenName } from '@mfdiy/schema';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { phosphor } from '../themes.js';

import { manufacturerThemes } from './manufacturers.js';
import { contrast, hexToOklch } from './scales.js';

/** Text and what it's drawn on, with the least contrast it needs (WCAG: 4.5 for text, 3 for large or dim). */
const pairs: [text: TokenName, background: TokenName, least: number][] = [
  ['text', 'surface', 7],
  ['text.dim', 'surface', 3],
  ['accent.text', 'accent', 4.5],
  ['status.on.text', 'status.on', 4.5],
  ['status.off.text', 'status.off', 3],
  ['status.warning.text', 'status.warning', 4.5],
  ['status.critical.text', 'status.critical', 4.5],
  ['status.on', 'surface', 3],
  ['status.warning', 'surface', 3],
  ['status.critical', 'surface', 3]
];

describe.each(manufacturerThemes)('$name', theme => {
  const values = { ...phosphor, ...theme.tokens };

  it('is a valid theme', () => {
    expect(v.safeParse(ThemeSchema, theme).success).toBe(true);
  });

  it.each(pairs)('%s on %s is readable', (text, background, least) => {
    expect(contrast(resolveToken(text, values) ?? '', resolveToken(background, values) ?? '')).toBeGreaterThanOrEqual(
      least
    );
  });

  it.each(scaleNames)('keeps the steps of %s distinct', scale => {
    const lightness = scaleSteps.map(step => hexToOklch(values[`${scale}.${step}`]).l);

    for (const [index, value] of lightness.slice(1).entries()) {
      expect(Math.abs(value - (lightness[index] ?? 0))).toBeGreaterThan(0.03);
    }
  });
});
