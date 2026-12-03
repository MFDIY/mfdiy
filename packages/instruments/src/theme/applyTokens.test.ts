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

  it('drops invalid values', () => {
    expect(applyTokens({ 'corner.gap': 'red' })).toEqual({});
    expect(applyTokens({ 'corner.gap': '3px' })).toEqual({});
  });
});
