import { describe, expect, it } from 'vitest';

import { barScale, barZones } from './barScale.js';

describe('barScale', () => {
  it('places a value along the bar, keeping values beyond the scale at its ends', () => {
    const at = barScale(-5, 10);

    expect(at(0)).toBeCloseTo(1 / 3);
    expect(at(10)).toBe(1);
    expect(at(-20)).toBe(0);
  });

  it('runs the other way on a reversed bar', () => {
    const at = barScale(0, 100, true);

    expect(at(0)).toBe(1);
    expect(at(25)).toBe(0.75);
    expect(at(100)).toBe(0);
  });
});

describe('barZones', () => {
  const thresholds = { high: { warning: 70, critical: 85 }, low: { warning: 25 } };

  it('runs each threshold to its end of the scale, warnings first', () => {
    expect(barZones(thresholds, barScale(0, 100), 0, 100)).toEqual([
      { from: 0.7, state: 'warning', to: 1 },
      { from: 0, state: 'warning', to: 0.25 },
      { from: 0.85, state: 'critical', to: 1 }
    ]);
  });

  it('turns round with a reversed bar', () => {
    expect(barZones({ high: { critical: 85 } }, barScale(0, 100, true), 0, 100)).toEqual([
      { from: expect.closeTo(0.15) as number, state: 'critical', to: 0 }
    ]);
  });
});
