import { BLINK_STEPS } from '@mfdiy/schema';

/** The blink's beat, in milliseconds: every critical widget turns red again at its start (0018). */
export const BEAT = 1000;

const STEP = BEAT / BLINK_STEPS;

/**
 * Temporary, to compare with the maintainer (0018): how a wink fades. `wink` fades within the wink,
 * half out and half back; `decay` fades out over the end of the red time and turns red again at
 * once on the beat, like a CRT's phosphor; `both` fades out the same way and back in after the beat.
 */
export const fadeModels = ['wink', 'decay', 'both'] as const;

export type FadeModel = (typeof fadeModels)[number];

/**
 * How a widget blinks: how many steps of the beat it stays on, and the share spent fading: of the
 * wink for `wink`, of the red time for `decay` and `both`.
 */
export type BlinkTiming = {
  fade: number;
  model?: FadeModel | undefined;
  on: number;
};

/**
 * When in each beat a widget winks, in milliseconds from the beat: `data-wink` is set at `start`
 * and taken off at `end`, its colours changing over `out` and `back`.
 */
export function winkOf({ fade, model = 'wink', on }: BlinkTiming): {
  back: number;
  end: number;
  out: number;
  start: number;
} {
  const red = on * STEP;
  const off = (BLINK_STEPS - on) * STEP;

  switch (model) {
    case 'wink': {
      const half = (fade * off) / 2;

      return { back: half, end: BEAT - half, out: half, start: red };
    }
    case 'decay': {
      const out = Math.min(fade * red, red - STEP);

      return { back: 0, end: BEAT, out, start: red - out };
    }
    case 'both': {
      const half = (fade * red) / 2;

      return { back: half, end: BEAT, out: half, start: red - half };
    }
  }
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
  const off = (BLINK_STEPS - timing.on) * STEP;
  const beat = Math.floor(now / BEAT) * BEAT;
  const start = beat + wink.start;
  const end = beat + wink.end;
  const winking = now >= start && now < end && start >= since + off;

  return { next: [start, end, start + BEAT].find(time => time > now) ?? start + BEAT, winking };
}

/** A theme's `steps` and `percentage` values as a timing; anything unreadable as the defaults, 10 steps and no fade. */
export function readBlinkTiming(on: string, fade: string, model?: string): BlinkTiming {
  const steps = Math.round(Number(on.trim() || Number.NaN));
  const share = parseFloat(fade) / 100;

  return {
    fade: Number.isFinite(share) ? Math.min(Math.max(share, 0), 1) : 0,
    model: fadeModels.find(name => name === model?.trim()),
    on: Number.isFinite(steps) && steps >= 1 ? Math.min(steps, BLINK_STEPS) : 10
  };
}
