import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import {
  ThemeSchema,
  isValidTokenValue,
  lengthToUnits,
  resolveToken,
  toCssVariableName,
  token,
  tokenNames,
  tokens,
  unitsToLength
} from './tokens.js';

describe('isValidTokenValue', () => {
  it.each([
    ['accent.8', '#59ff9c'],
    ['accent.8', '#5f9'],
    ['accent.8', '#59ff9c80'],
    ['accent.8', '#5f98'],
    ['radius', '0.1cqmin'],
    ['radius', '0'],
    ['glow', '1.5cqmin'],
    ['border.width', '.13cqmin'],
    ['border.width', '1.cqmin'],
    ['label.tracking', '0.12em'],
    ['label.tracking', '-0.02em'],
    ['label.tracking', '1.em'],
    ['font.text', 'Martian Mono'],
    ['font.numeric', 'JetBrains Mono'],
    ['label.case', 'uppercase'],
    ['label.case', 'none'],
    ['line', 'neutral.5'],
    ['light.on', 'accent.8']
  ] as const)('accepts %s = %s', (token, value) => {
    expect(isValidTokenValue(token, value)).toBe(true);
  });

  it.each([
    ['accent.8', 'url(https://example.com/track.png)'],
    ['accent.8', 'red; background: url(x)'],
    ['accent.8', 'var(--secret)'],
    ['accent.8', 'neutral.5'],
    ['line', 'neutral.10'],
    ['line', 'background'],
    ['accent.8', '#59ff9c /* */'],
    ['accent.8', '12px'],
    // Hex only (themes/values.md).
    ['accent.8', 'oklch(0.85 0.2 150)'],
    ['accent.8', 'rgb(89 255 156 / 50%)'],
    ['accent.8', 'black'],
    ['accent.8', '#59ff9'],
    ['radius', 'red'],
    // Units only (ADR-0009): nothing in pixels or measured against anything but the screen.
    ['radius', '4px'],
    ['border.width', '1px'],
    ['gap', '1rem'],
    ['gap', '2vmin'],
    ['gap', '1.5CQMIN'],
    ['gap', '-1cqmin'],
    ['corner.width', '2cqw'],
    ['label.tracking', '1px'],
    ['label.tracking', '0.1cqmin'],
    ['radius', 'calc(1px + 2px)'],
    ['font.text', 'Arial} body { display: none'],
    // Only bundled fonts, by name (ADR-0011).
    ['font.text', '"Share Tech Mono", ui-monospace, monospace'],
    ['font.text', 'martian mono'],
    ['font.text', 'JetBrains Mono Variable'],
    ['label.case', 'lowercase'],
    ['label.case', 'UPPERCASE'],
    ['accent.8', '']
  ] as const)('rejects %s = %s', (token, value) => {
    expect(isValidTokenValue(token, value)).toBe(false);
  });
});

describe('units', () => {
  it.each([
    ['1.5cqmin', 15],
    ['0.13cqmin', 1.3],
    ['0', 0],
    ['1px', undefined]
  ] as const)('reads %s as %s units', (value, units) => {
    expect(lengthToUnits(value)).toBe(units);
  });

  // Takes many seconds, and times out, if the pattern can split a run of digits in more than one way.
  it('turns down a very long run of digits without slowing down', () => {
    expect(lengthToUnits('9'.repeat(200_000))).toBeUndefined();
  });

  it.each([
    [15, '1.5cqmin'],
    [1.3, '0.13cqmin'],
    [0, '0'],
    [-2, '0']
  ] as const)('writes %s units as %s', (units, value) => {
    expect(unitsToLength(units)).toBe(value);
    expect(isValidTokenValue('gap', value)).toBe(true);
  });
});

describe('ThemeSchema', () => {
  it('rejects unknown tokens', () => {
    const result = v.safeParse(ThemeSchema, { schema: 3, name: 'Bad', tokens: { 'not.a.token': '#fff' } });

    expect(result.success).toBe(false);
  });

  it('accepts a partial theme', () => {
    const result = v.safeParse(ThemeSchema, { schema: 3, name: 'Amber', tokens: { 'accent.8': '#ffb547' } });

    expect(result.success).toBe(true);
  });

  it('rejects an older version, which needs migrating first', () => {
    const result = v.safeParse(ThemeSchema, { schema: 1, name: 'Old', tokens: {} });

    expect(result.success).toBe(false);
  });
});

describe('tokens', () => {
  it('only falls back to tokens that exist', () => {
    for (const name of tokenNames) {
      const spec = tokens[name];

      if ('fallback' in spec) {
        expect(tokenNames).toContain(spec.fallback);
      }
    }
  });

  it('only falls back to tokens of the same type', () => {
    for (const name of tokenNames) {
      const spec = tokens[name];

      if ('fallback' in spec) {
        expect(tokens[spec.fallback as keyof typeof tokens].type, name).toBe(spec.type);
      }
    }
  });

  it('has nine steps for each of the four scales', () => {
    expect(tokenNames.filter(name => /^\w+\.[1-9]$/.test(name))).toHaveLength(36);
  });

  it('produces prefixed CSS variable names', () => {
    expect(toCssVariableName('status.on')).toBe('mfd-status-on');
  });
});

describe('token', () => {
  it('resolves the whole fallback chain where it is used', () => {
    expect(token('light.on')).toBe('var(--mfd-light-on, var(--mfd-status-on, var(--mfd-accent, var(--mfd-accent-8))))');
  });

  it('resolves a theme value along the same chain', () => {
    expect(resolveToken('light.on', { 'accent.8': '#ffffff' })).toBe('#ffffff');
    expect(resolveToken('light.on', { 'accent.8': '#ffffff', 'status.on': '#000000' })).toBe('#000000');
    expect(resolveToken('light.on', {})).toBeUndefined();
  });

  it('follows a palette step a colour names', () => {
    expect(resolveToken('line', { line: 'neutral.5', 'neutral.5': '#123456' })).toBe('#123456');
    expect(resolveToken('light.on', { 'status.on': 'warning.8', 'warning.8': '#ffaa00' })).toBe('#ffaa00');
  });

  it('reads a primitive directly', () => {
    expect(token('radius')).toBe('var(--mfd-radius)');
  });
});
