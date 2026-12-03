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

  it('decays into the wink after its steps on, and is red again at once on the beat', () => {
    const timing = { fade: 1, model: 'decay' as const, on: 9 };

    expect(winkOf(timing)).toEqual({ back: 0, end: BEAT, out: STEP, start: 9 * STEP });
    expect(blinkAt(5 * BEAT + 9.5 * STEP, -BEAT * 10, timing)).toEqual({ next: 6 * BEAT, winking: true });
    expect(blinkAt(6 * BEAT, -BEAT * 10, timing).winking).toBe(false);
  });

  it('fades both ways: back in from the beat, then its steps on, then out', () => {
    expect(winkOf({ fade: 2, model: 'both', on: 6 })).toEqual({
      back: 2 * STEP,
      end: BEAT,
      out: 2 * STEP,
      start: 8 * STEP
    });
  });

  it('never lets the fades take steps from the red: a fade too long is cut to what is left', () => {
    expect(winkOf({ fade: 11, model: 'decay', on: 10 })).toEqual({
      back: 0,
      end: BEAT,
      out: 2 * STEP,
      start: 10 * STEP
    });
    expect(winkOf({ fade: 11, model: 'both', on: 9 })).toEqual({ back: STEP, end: BEAT, out: STEP, start: 10 * STEP });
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
    expect(readBlinkTiming(' 9', ' 2', ' decay')).toEqual({ fade: 2, model: 'decay', on: 9 });
  });

  it('falls back to 10 steps and no fade for anything unreadable', () => {
    expect(readBlinkTiming('', '')).toEqual({ fade: 0, model: undefined, on: 10 });
    expect(readBlinkTiming('20', '-3')).toEqual({ fade: 0, model: undefined, on: 12 });
  });
});
