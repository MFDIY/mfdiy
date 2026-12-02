import { isValidTokenValue, oklchLightness, scaleNames, scaleSteps, type TokenName } from '@mfdiy/schema';
import { mfdiy } from '@mfdiy/ui';
import { describe, expect, it } from 'vitest';

import { amberCrt, paper, phosphor, shownTheme } from './themes.js';

/** Neighbouring steps closer than this read as the same colour, and the scale stops being useful (0022). */
const MINIMUM_STEP_GAP = 0.04;

const themes = {
  mfdiy,
  Phosphor: phosphor,
  // A partial theme: whatever it leaves out comes from the defaults.
  'Amber CRT': { ...phosphor, ...amberCrt.tokens },
  Paper: { ...phosphor, ...paper.tokens }
} as Record<string, Partial<Record<TokenName, string>>>;

describe.each(Object.entries(themes))('%s', (_, values) => {
  it('has only valid values', () => {
    for (const [name, value] of Object.entries(values)) {
      expect(isValidTokenValue(name as TokenName, value ?? ''), name).toBe(true);
    }
  });

  // Steps count contrast away from the background, so a light theme's scales run dark (0022).
  it.each(scaleNames)('keeps the steps of %s clearly distinct', scale => {
    const lightness = scaleSteps.map(step => oklchLightness(values[`${scale}.${step}`] ?? ''));
    const direction = Math.sign(lightness.at(-1)! - lightness[0]!);

    for (let step = 1; step < lightness.length; step++) {
      expect(
        direction * (lightness[step]! - lightness[step - 1]!),
        `${scale}.${step} → ${scale}.${step + 1}`
      ).toBeGreaterThanOrEqual(MINIMUM_STEP_GAP);
    }
  });
});

describe('shownTheme', () => {
  it("wears the page's own theme first", () => {
    expect(shownTheme({ pages: { 'page-1': 'paper' }, profile: 'amber-crt' }, 'page-1').id).toBe('paper');
  });

  it("falls back to the profile's", () => {
    expect(shownTheme({ pages: { 'page-1': 'paper' }, profile: 'amber-crt' }, 'page-2').id).toBe('amber-crt');
  });

  it('falls back to Phosphor', () => {
    expect(shownTheme(undefined, 'page-1').theme.name).toBe('Phosphor');
  });

  it("skips a theme that doesn't exist", () => {
    expect(shownTheme({ pages: { 'page-1': 'gone' }, profile: 'paper' }, 'page-1').id).toBe('paper');
  });
});
