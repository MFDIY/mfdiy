import { describe, expect, it } from 'vitest';

import { BEAT, blinkAt, readBlinkTiming, winkOf } from './blink.js';

const STEP = BEAT / 12;
const fiveSixths = { fade: 0, on: 10 };

describe('blinkAt', () => {
  it('winks for the steps after the ones it stays on, and turns red again on the beat', () => {
    const since = -10 * BEAT;

    expect(blinkAt(5 * BEAT + 9 * STEP, since, fiveSixths)).toEqual({ next: 5 * BEAT + 10 * STEP, winking: false });
    expect(blinkAt(5 * BEAT + 10 * STEP, since, fiveSixths)).toEqual({ next: 6 * BEAT, winking: true });
    expect(blinkAt(5 * BEAT + 11.9 * STEP, since, fiveSixths).winking).toBe(true);
    expect(blinkAt(6 * BEAT, since, fiveSixths).winking).toBe(false);
  });

  it('shows critical at once: a wink starting before it has been red for a wink’s length is skipped whole', () => {
    const wink = 5 * BEAT + 10 * STEP;

    expect(blinkAt(wink, wink - STEP, fiveSixths).winking).toBe(false);
    expect(blinkAt(wink + STEP, wink + 0.5 * STEP, fiveSixths)).toEqual({ next: 6 * BEAT, winking: false });
    expect(blinkAt(wink + BEAT, wink + 0.5 * STEP, fiveSixths).winking).toBe(true);
    expect(blinkAt(wink, wink - 2 * STEP, fiveSixths).winking).toBe(true);
  });

  it('keeps widgets that stay on for different steps in step: every wink ends on the beat', () => {
    const since = -10 * BEAT;
    const ends = [6, 9, 11].map(on => blinkAt(5 * BEAT + 11.5 * STEP, since, { fade: 0, on }));

    expect(ends.every(({ next, winking }) => winking && next === 6 * BEAT)).toBe(true);
  });

  it('starts fading back before the beat, so a faded wink is red again on it', () => {
    const timing = { fade: 1, on: 10 };

    expect(winkOf(timing).out).toBeCloseTo(STEP);
    expect(blinkAt(5 * BEAT + 10.5 * STEP, -BEAT * 10, timing)).toEqual({ next: 6 * BEAT - STEP, winking: true });
    expect(blinkAt(5 * BEAT + 11.5 * STEP, -BEAT * 10, timing).winking).toBe(false);
  });

  it('decays over the end of the red time and is red again at once on the beat', () => {
    const timing = { fade: 0.4, model: 'decay' as const, on: 10 };
    const wink = winkOf(timing);

    expect(wink.out).toBeCloseTo(0.4 * 10 * STEP);
    expect(wink.back).toBe(0);
    expect(blinkAt(5 * BEAT + 6 * STEP, -BEAT * 10, timing)).toEqual({ next: 6 * BEAT, winking: true });
    expect(blinkAt(6 * BEAT, -BEAT * 10, timing).winking).toBe(false);
  });

  it('fades both ways, back in after the beat, always leaving a moment off the wink', () => {
    expect(winkOf({ fade: 1, model: 'both', on: 10 })).toEqual({
      back: 5 * STEP,
      end: BEAT,
      out: 5 * STEP,
      start: 5 * STEP
    });
    expect(winkOf({ fade: 1, model: 'decay', on: 10 }).start).toBeCloseTo(STEP);
  });

  it('never blinks when on for all twelve steps', () => {
    expect(blinkAt(5 * BEAT + 11.5 * STEP, -BEAT * 10, { fade: 0, on: 12 })).toEqual({
      next: Infinity,
      winking: false
    });
  });
});

describe('readBlinkTiming', () => {
  it('reads the tokens as the element resolves them', () => {
    expect(readBlinkTiming(' 9', ' 40%', ' decay')).toEqual({ fade: 0.4, model: 'decay', on: 9 });
  });

  it('falls back to 10 steps and no fade for anything unreadable', () => {
    expect(readBlinkTiming('', '')).toEqual({ fade: 0, model: undefined, on: 10 });
    expect(readBlinkTiming('20', '150%')).toEqual({ fade: 1, model: undefined, on: 12 });
  });
});
