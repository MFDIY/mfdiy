import { describe, expect, it } from 'vitest';

import { applyTokens } from './applyTokens.js';

describe('applyTokens', () => {
  it('gives a length of 0 a unit, so it can be added to other lengths', () => {
    expect(Object.values(applyTokens({ 'corner.gap': '0' }))).toEqual(['0px']);
    expect(Object.values(applyTokens({ 'corner.gap': '0.39cqmin' }))).toEqual(['0.39cqmin']);
  });

  it('makes a colour that names a palette step follow that step', () => {
    expect(Object.values(applyTokens({ line: 'neutral.5' }))).toEqual(['var(--mfd-neutral-5)']);
  });

  it("draws a font in the family its files register, and sets the numbers font's digit width, baseline and drum blur", () => {
    expect(Object.values(applyTokens({ 'font.text': 'JetBrains Mono' }))).toEqual(["'JetBrains Mono Variable'"]);

    const [family, advance, baseline, blur] = Object.values(applyTokens({ 'font.numeric': 'Barlow Condensed' }));

    expect([family, advance, baseline]).toEqual(["'Barlow Condensed'", '0.434', '0.1']);
    expect(blur).toMatch(/^url\(".*barlow-condensed.*\.png"\)$/);
  });

  it('resets the drum blur to its default, Martian Mono’s, for Martian Mono', () => {
    expect(Object.values(applyTokens({ 'font.numeric': 'Martian Mono' }))).toEqual([
      "'Martian Mono'",
      '0.65',
      '0.1',
      'initial'
    ]);
  });

  it('drops invalid values', () => {
    expect(applyTokens({ 'corner.gap': 'red' })).toEqual({});
    expect(applyTokens({ 'corner.gap': '3px' })).toEqual({});
  });
});
