import { describe, expect, it } from 'vitest';

import { BEAT, blinkAt, readBlinkTiming, winkOf } from './blink.js';

const STEP = BEAT / 12;
const fiveSixths = { fade: 0, on: 10 };
const long = -10 * BEAT;

describe('blinkAt', () => {
  it('winks for the steps after the ones it stays on, and turns red again on the beat', () => {
    expect(blinkAt(5 * BEAT + 9 * STEP, long, fiveSixths)).toEqual({ next: 5 * BEAT + 10 * STEP, winking: false });
    expect(blinkAt(5 * BEAT + 10 * STEP, long, fiveSixths)).toEqual({ next: 6 * BEAT, winking: true });
    expect(blinkAt(5 * BEAT + 11.9 * STEP, long, fiveSixths).winking).toBe(true);
    expect(blinkAt(6 * BEAT, long, fiveSixths).winking).toBe(false);
  });

  it('shows critical at once: a wink starting before it has been red for a wink’s length is skipped whole', () => {
    const wink = 5 * BEAT + 10 * STEP;

    expect(blinkAt(wink, wink - STEP, fiveSixths).winking).toBe(false);
    expect(blinkAt(wink + STEP, wink + 0.5 * STEP, fiveSixths)).toEqual({ next: 6 * BEAT, winking: false });
    expect(blinkAt(wink + BEAT, wink + 0.5 * STEP, fiveSixths).winking).toBe(true);
    expect(blinkAt(wink, wink - 2 * STEP, fiveSixths).winking).toBe(true);
  });

  it('keeps widgets that stay on for different steps in step: every wink ends on the beat', () => {
    const ends = [6, 9, 11].map(on => blinkAt(5 * BEAT + 11.5 * STEP, long, { fade: 0, on }));

    expect(ends.every(({ next, winking }) => winking && next === 6 * BEAT)).toBe(true);
  });

  it('never blinks at 12 steps on, and never lights up at 0, looking again each beat', () => {
    expect(blinkAt(5 * BEAT + 11.5 * STEP, long, { fade: 0, on: 12 })).toEqual({ next: 6 * BEAT, winking: false });
    expect(blinkAt(5 * BEAT + 3 * STEP, 5 * BEAT, { fade: 4, on: 0 })).toEqual({ next: 6 * BEAT, winking: true });
  });
});

describe('winkOf', () => {
  it('fades into the wink over its fade steps, after its steps on', () => {
    expect(winkOf({ fade: 9, on: 3 })).toEqual({ out: 9 * STEP, start: 3 * STEP });
  });

  it('never lets the fade take steps from the red: a fade too long is cut to what is left', () => {
    expect(winkOf({ fade: 4, on: 10 })).toEqual({ out: 2 * STEP, start: 10 * STEP });
  });
});

describe('readBlinkTiming', () => {
  it('reads the tokens as the element resolves them', () => {
    expect(readBlinkTiming(' 3', ' 9')).toEqual({ fade: 9, on: 3 });
    expect(readBlinkTiming('0', '0')).toEqual({ fade: 0, on: 0 });
  });

  it('falls back to 10 steps and no fade for anything unreadable, and keeps within the beat', () => {
    expect(readBlinkTiming('', '')).toEqual({ fade: 0, on: 10 });
    expect(readBlinkTiming('20', '-3')).toEqual({ fade: 0, on: 12 });
  });
});
