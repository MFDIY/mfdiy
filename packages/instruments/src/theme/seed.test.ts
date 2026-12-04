import { scaleNames, scaleSteps, tokenNames, tokens } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { hexToOklch } from './scales.js';
import { defaultNeutral, seedDefaults, seedTokens } from './seed.js';

const accent = '#3fa9ff';

describe('seedTokens', () => {
  it('gives every step of every scale', () => {
    const tokens = seedTokens({ accent });

    for (const scale of scaleNames) {
      for (const step of scaleSteps) {
        expect(tokens[`${scale}.${step}`]).toMatch(/^#[0-9a-f]{6}$/);
      }
    }
  });

  it('gives every primitive, so a new theme is whole', () => {
    const seeded = seedTokens({ accent });

    for (const name of tokenNames.filter(name => tokens[name].tier === 'primitive')) {
      expect(seeded[name], name).toBeDefined();
    }
  });

  it('pins the accent, warning and critical at step 8', () => {
    const tokens = seedTokens({ accent, critical: '#ff0055', warning: '#ffcc00' });

    expect(tokens['accent.8']).toBe(accent);
    expect(tokens['warning.8']).toBe('#ffcc00');
    expect(tokens['critical.8']).toBe('#ff0055');
  });

  it('takes defaults for what it leaves out, for a dark and a light theme', () => {
    expect(seedTokens({ accent })['warning.8']).toBe(seedDefaults.dark.warning);
    expect(seedTokens({ accent, light: true })['critical.8']).toBe(seedDefaults.light.critical);
    expect(seedTokens({ accent })).toEqual(seedTokens({ accent, neutral: defaultNeutral(accent) }));
  });

  it('runs dark from the background in a light theme, and light in a dark one', () => {
    const lightness = (hex: string | undefined) => hexToOklch(hex ?? '').l;
    const dark = seedTokens({ accent });
    const light = seedTokens({ accent, light: true });

    expect(lightness(dark['neutral.1'])).toBeLessThan(lightness(dark['neutral.9']));
    expect(lightness(light['neutral.1'])).toBeGreaterThan(lightness(light['neutral.9']));
  });

  it('tints the greys in the neutral’s hue', () => {
    const hue = hexToOklch(seedTokens({ accent, neutral: '#c08040' })['neutral.6'] ?? '').h;

    expect(Math.abs(hue - hexToOklch('#c08040').h)).toBeLessThan(5);
  });
});
