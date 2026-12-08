import {
  isScaleTokenName,
  isValidTokenValue,
  oklchLightness,
  resolveToken,
  scaleNames,
  scaleSteps,
  tokenNames,
  tokens,
  type TokenName
} from '@mfdiy/schema';
import { mfdiy } from '@mfdiy/ui';
import { describe, expect, it } from 'vitest';

import { contrast, distance } from './scales.js';
import {
  amberCrt,
  candidateThemeOptions,
  cherenkov,
  kittyCat,
  kittyCatBlueAccent,
  paper,
  phosphorCrt,
  safelight,
  shownTheme,
  themeOptions
} from './themes.js';

/** Neighbouring steps closer than this read as the same colour, and the scale stops being useful (0022). */
const MINIMUM_STEP_GAP = 0.04;

const themes = {
  mfdiy,
  Cherenkov: cherenkov,
  'Phosphor CRT': phosphorCrt.tokens,
  'Amber CRT': amberCrt.tokens,
  Paper: paper.tokens,
  Safelight: safelight.tokens,
  'Kitty Cat': kittyCat.tokens,
  'Kitty Cat, blue accent': kittyCatBlueAccent.tokens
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

/** What's drawn and what it's drawn on, with the least contrast it needs (WCAG: 4.5 for text, 3 for large text or shapes). */
const pairs: [front: TokenName, back: TokenName, least: number][] = [
  ['text', 'surface', 4.5],
  ['readout.value', 'surface', 4.5],
  ['bar.value', 'surface', 4.5],
  ['text.dim', 'surface', 3],
  ['readout.label', 'surface', 3],
  ['status.warning', 'surface', 3],
  ['status.critical.text', 'status.critical', 4.5],
  ['light.on.text', 'light.off.surface', 3],
  ['light.warning.text', 'light.off.surface', 3],
  ['light.critical.text', 'light.critical', 4.5],
  ['light.on', 'background', 3],
  ['light.warning', 'background', 3],
  ['light.critical', 'background', 3],
  ['bar.fill', 'bar.track', 2],
  ['surface', 'bar.fill', 4.5],
  ['surface', 'bar.fill.warning', 4.5],
  ['surface', 'bar.critical', 4.5],
  ['bar.critical', 'status.critical.text', 4.5],
  ['press.cue', 'background', 3]
];

/** Read on a filled warning, in a theme that fills what warns (`warning.fill`). */
const filledPairs: [front: TokenName, back: TokenName, least: number][] = [
  ['status.warning.text', 'status.warning', 4.5],
  ['light.fill.text', 'light.warning', 4.5]
];

/**
 * What tells two states apart besides their colour (0022): a filled warning from what's lit, and
 * critical's blink from warning, so a monochrome theme can give them one colour.
 */
type Apart = 'fill' | 'blink';

/** Colours that must never be mistaken for each other, unless something else tells them apart. */
const apart: [TokenName, TokenName, Apart][] = [
  ['light.on', 'light.warning', 'fill'],
  ['light.on', 'light.critical', 'blink'],
  ['light.warning', 'light.critical', 'blink'],
  ['status.warning', 'status.critical', 'blink']
];

const { mfdiy: _brand, ...checkedThemes } = themes;

describe.each(Object.entries(checkedThemes))('%s on an MFD', (_, values) => {
  const value = (name: TokenName) => resolveToken(name, values) ?? '';
  const told: Record<Apart, boolean> = {
    blink: Number(value('blink.on')) < 12,
    fill: value('warning.fill') === 'on'
  };

  it.each(pairs)('%s on %s is readable', (front, back, least) => {
    expect(contrast(value(front), value(back))).toBeGreaterThanOrEqual(least);
  });

  it.each(filledPairs)('where warning fills, %s on %s is readable', (front, back, least) => {
    if (told.fill) {
      expect(contrast(value(front), value(back))).toBeGreaterThanOrEqual(least);
    }
  });

  it.each(apart)('%s and %s are clearly different, or told apart by their %s', (first, second, by) => {
    if (!told[by]) {
      expect(distance(value(first), value(second))).toBeGreaterThanOrEqual(0.12);
    }
  });
});

describe.each([...themeOptions, ...candidateThemeOptions].map(option => [option.theme.name, option.theme] as const))(
  '%s',
  (_, theme) => {
    // A standard theme is one the theme editor could make: a colour that isn't a step follows one (0028).
    // Whole, so it never changes when another theme does, and a copy of it is whole too (0028).
    it('sets every primitive', () => {
      for (const name of tokenNames.filter(name => tokens[name].tier === 'primitive')) {
        expect(theme.tokens[name], name).toBeDefined();
      }
    });

    it('takes every colour from its palette', () => {
      for (const [name, value] of Object.entries(theme.tokens)) {
        if (tokens[name as TokenName].type === 'color' && !isScaleTokenName(name)) {
          expect(isScaleTokenName(value ?? ''), `${name}: ${value}`).toBe(true);
        }
      }
    });
  }
);

describe('shownTheme', () => {
  it("wears the page's own theme first", () => {
    expect(shownTheme({ pages: { 'page-1': 'paper' }, profile: 'amber-crt' }, 'page-1').id).toBe('paper');
  });

  it("falls back to the profile's", () => {
    expect(shownTheme({ pages: { 'page-1': 'paper' }, profile: 'amber-crt' }, 'page-2').id).toBe('amber-crt');
  });

  it('falls back to Cherenkov', () => {
    expect(shownTheme(undefined, 'page-1').theme.name).toBe('Cherenkov');
  });

  it("skips a theme that doesn't exist", () => {
    expect(shownTheme({ pages: { 'page-1': 'gone' }, profile: 'paper' }, 'page-1').id).toBe('paper');
  });
});
