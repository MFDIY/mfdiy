import { BLINK_STEPS } from '@mfdiy/schema';

/** The blink's beat, in milliseconds: every critical widget's red is counted from its start (0018). */
export const BEAT = 1000;

const STEP = BEAT / BLINK_STEPS;

/**
 * Temporary, to compare with the maintainer (0018): how a wink fades. `decay` fades into the wink
 * after its steps on and turns red again at once on the beat, like a CRT's phosphor; `both` also
 * fades back in from the beat, as many steps again, before its steps on.
 */
export const fadeModels = ['decay', 'both'] as const;

export type FadeModel = (typeof fadeModels)[number];

/** How a widget blinks: how many steps of the beat it's fully red, and how many it takes to fade each way. */
export type BlinkTiming = {
  fade: number;
  model?: FadeModel | undefined;
  on: number;
};

/**
 * When in each beat a widget winks, in milliseconds from the beat: `data-wink` is set at `start`
 * and taken off at `end` (the next beat), its colours changing over `out` and `back`. The steps on
 * and fading never exceed the beat's; a fade that would is cut short, so the red always lasts its
 * steps on (0018).
 */
export function winkOf({ fade, model = 'decay', on }: BlinkTiming): {
  back: number;
  end: number;
  out: number;
  start: number;
} {
  const left = BLINK_STEPS - on;
  const fades = model === 'both' ? Math.min(fade, Math.floor(left / 2)) : Math.min(fade, left);
  const backSteps = model === 'both' ? fades : 0;

  return { back: backSteps * STEP, end: BEAT, out: fades * STEP, start: (backSteps + on) * STEP };
}

/**
 * Whether a widget that turned critical at `since` winks at `now`, on a clock shared by every
 * widget, and when that may change next. Its winks end on the beat, so every widget turns red
 * again together; a wink that would start before it has been red for as long as a wink lasts is
 * skipped whole, so turning critical always shows at once (0018).
 */
export function blinkAt(now: number, since: number, timing: BlinkTiming): { next: number; winking: boolean } {
  if (timing.on >= BLINK_STEPS) {
    return { next: Infinity, winking: false };
  }

  const wink = winkOf(timing);
  const beat = Math.floor(now / BEAT) * BEAT;
  const start = beat + wink.start;
  const end = beat + wink.end;
  const winking = now >= start && now < end && start >= since + wink.end - wink.start;

  return { next: [start, end, start + BEAT].find(time => time > now) ?? start + BEAT, winking };
}

const wholeSteps = (value: string, least: number, fallback: number) => {
  const steps = Math.round(Number(value.trim() || Number.NaN));

  return Number.isFinite(steps) ? Math.min(Math.max(steps, least), BLINK_STEPS) : fallback;
};

/** A theme's `steps` values as a timing; anything unreadable as the defaults, 10 steps on and no fade. */
export function readBlinkTiming(on: string, fade: string, model?: string): BlinkTiming {
  return {
    fade: wholeSteps(fade, 0, 0),
    model: fadeModels.find(name => name === model?.trim()),
    on: wholeSteps(on, 1, 10)
  };
}
