import { describe, expect, it } from 'vitest';

import { formatNumber, formatNumberText, longestValue } from './format.js';

const en = (value: number, options: { decimals?: number; digits?: number } = {}) =>
  formatNumber(value, { ...options, locale: 'en' });

describe('formatNumber', () => {
  it('has no leading zeros unless asked', () => {
    expect(en(212)).toEqual({ digits: '212', fraction: '', sign: '', value: 212, zeros: '' });
  });

  it('pads with zeros to the digits asked for, apart from the digits that count', () => {
    expect(en(212, { digits: 3 })).toMatchObject({ digits: '212', zeros: '' });
    expect(en(42, { digits: 3 })).toMatchObject({ digits: '42', zeros: '0' });
    expect(en(7, { digits: 3 })).toMatchObject({ digits: '7', zeros: '00' });
  });

  it('keeps the last whole digit of zero as one that counts', () => {
    expect(en(0, { digits: 4 })).toMatchObject({ digits: '0', zeros: '000' });
    expect(en(0.5, { decimals: 1, digits: 2 })).toMatchObject({ digits: '0', fraction: '5', zeros: '0' });
  });

  it('never groups digits, in any locale (design/numbers.md)', () => {
    expect(en(1234, { digits: 6 })).toMatchObject({ digits: '1234', zeros: '00' });
    expect(formatNumber(1234567.5, { decimals: 1, locale: 'de' })).toMatchObject({ digits: '1234567', fraction: '5' });
  });

  it('puts the sign before the zeros', () => {
    expect(en(-12, { digits: 3 })).toEqual({ digits: '12', fraction: '', sign: '-', value: -12, zeros: '0' });
  });

  it('has no sign on a value that shows as zero', () => {
    expect(en(-0)).toMatchObject({ digits: '0', sign: '' });
    expect(en(-0.4)).toMatchObject({ digits: '0', sign: '' });
    expect(en(-0.04, { decimals: 1, digits: 3 })).toMatchObject({ digits: '0', fraction: '0', sign: '', zeros: '00' });
    expect(en(-0.5)).toMatchObject({ digits: '1', sign: '-' });
    expect(en(-0.4, { decimals: 1 })).toMatchObject({ digits: '0', fraction: '4', sign: '-' });
  });

  it('never pads past what the value already has', () => {
    expect(en(12345, { digits: 2 })).toMatchObject({ digits: '12345', zeros: '' });
  });

  it('keeps the decimals apart, without the separator (widgets/digits.md)', () => {
    expect(en(-2.45, { decimals: 2 })).toEqual({ digits: '2', fraction: '45', sign: '-', value: -2.45, zeros: '' });
    expect(en(10, { decimals: 1 })).toMatchObject({ digits: '10', fraction: '0' });
  });
});

describe('formatNumberText', () => {
  it("keeps the locale's decimal separator, for text such as a bar's end labels", () => {
    expect(formatNumberText(-2.5, { decimals: 1, locale: 'en' })).toBe('-2.5');
    expect(formatNumberText(1234.5, { decimals: 1, locale: 'de' })).toBe('1234,5');
    expect(formatNumberText(7, { digits: 3, locale: 'en' })).toBe('007');
  });

  it('never writes -0', () => {
    expect(formatNumberText(-0.4, { locale: 'en' })).toBe('0');
    expect(formatNumberText(-0.04, { decimals: 1, locale: 'de' })).toBe('0,0');
  });
});

describe('longestValue', () => {
  const speed = { group: 'Flight', id: 'speed', kind: 'number', label: 'Speed', max: 1400, min: 0 } as const;

  it("takes the longer end of a number's range, as formatted", () => {
    expect(longestValue(speed, { locale: 'en' })).toBe('1400'.length);
    expect(longestValue({ ...speed, max: 15, min: -10 }, { locale: 'en' })).toBe('-10'.length);
    expect(longestValue({ ...speed, max: 15, min: -10 }, { decimals: 1, locale: 'en' })).toBeCloseTo(
      '-10'.length + 0.6
    );
  });

  it('counts the zeros a number is padded with', () => {
    expect(longestValue({ ...speed, max: 100 }, { digits: 5, locale: 'en' })).toBe('00100'.length);
  });

  it('takes the longest option of a list of values', () => {
    const options = [
      { label: 'SCM', value: 'scm' },
      { label: 'Quantum', value: 'quantum' }
    ];

    expect(longestValue({ group: 'Flight', id: 'mode', kind: 'enum', label: 'Mode', options })).toBe(7);
  });

  it('has no longest for free text', () => {
    expect(longestValue({ group: 'Player', id: 'location', kind: 'string', label: 'Location' })).toBeUndefined();
  });
});
