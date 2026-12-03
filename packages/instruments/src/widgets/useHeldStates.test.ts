import { describe, expect, it } from 'vitest';

import { holdEnds } from './useHeldStates.js';

describe('holdEnds', () => {
  it('ends a warning after its hold, whenever that is', () => {
    expect(holdEnds(1234, 2, 'warning')).toBe(3234);
  });

  it('ends a critical alert just before the beat after its hold', () => {
    expect(holdEnds(1234, 2, 'critical')).toBe(3950);
  });

  it('never ends a critical alert before its hold', () => {
    expect(holdEnds(1000, 2.95, 'critical')).toBe(3950);
    expect(holdEnds(1000, 2.951, 'critical')).toBe(4950);
  });

  it('adds less than a beat, and always ends just before one', () => {
    for (let now = 0; now < 2000; now += 37) {
      const end = holdEnds(now, 0.5, 'critical');

      expect(end).toBeGreaterThanOrEqual(now + 500);
      expect(end - (now + 500)).toBeLessThan(1000);
      expect((end + 50) % 1000).toBe(0);
    }
  });
});
