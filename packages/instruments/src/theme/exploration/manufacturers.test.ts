import { resolveToken, scaleNames, scaleSteps, ThemeSchema, type TokenName } from '@mfdiy/schema';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { phosphor } from '../themes.js';

import { manufacturerThemes } from './manufacturers.js';
import { contrast, distance, hexToOklch } from './scales.js';

/** What's drawn and what it's drawn on, with the least contrast it needs (WCAG: 4.5 for text, 3 for large text or shapes). */
const pairs: [front: TokenName, back: TokenName, least: number][] = [
  ['text', 'surface', 4.5],
  ['readout.value', 'surface', 4.5],
  ['bar.value', 'surface', 4.5],
  ['text.dim', 'surface', 3],
  ['readout.label', 'surface', 3],
  ['status.warning', 'surface', 3],
  ['status.critical.text', 'status.critical', 4.5],
  ['light.on.text', 'light.on', 4.5],
  ['light.warning.text', 'light.warning', 4.5],
  ['light.critical.text', 'light.critical', 4.5],
  ['light.off.text', 'light.off', 3],
  ['light.on', 'background', 3],
  ['light.warning', 'background', 3],
  ['light.critical', 'background', 3],
  ['bar.fill', 'bar.track', 2],
  ['press.cue', 'background', 3]
];

/** Colours that must never be mistaken for each other. */
const apart: [TokenName, TokenName][] = [
  ['light.on', 'light.warning'],
  ['light.on', 'light.critical'],
  ['light.warning', 'light.critical'],
  ['status.warning', 'status.critical']
];

describe.each(manufacturerThemes)('$name', theme => {
  const values = { ...phosphor, ...theme.tokens };
  const value = (name: TokenName) => resolveToken(name, values) ?? '';

  it('is a valid theme', () => {
    expect(v.safeParse(ThemeSchema, theme).success).toBe(true);
  });

  it.each(pairs)('%s on %s is readable', (front, back, least) => {
    expect(contrast(value(front), value(back))).toBeGreaterThanOrEqual(least);
  });

  it.each(apart)('%s and %s are clearly different', (first, second) => {
    expect(distance(value(first), value(second))).toBeGreaterThanOrEqual(0.12);
  });

  it.each(scaleNames)('keeps the steps of %s distinct', scale => {
    const lightness = scaleSteps.map(step => hexToOklch(values[`${scale}.${step}`]).l);

    for (const [index, step] of lightness.slice(1).entries()) {
      expect(Math.abs(step - (lightness[index] ?? 0))).toBeGreaterThan(0.03);
    }
  });
});
