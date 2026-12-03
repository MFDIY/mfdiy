import { BLINK_STEPS } from '@mfdiy/schema';

/** The blink's beat, in milliseconds: every critical widget turns red again at its start (0018). */
export const BEAT = 1000;

const STEP = BEAT / BLINK_STEPS;

/** How a widget blinks: how many steps of the beat it stays on, and the share of its wink spent fading. */
export type BlinkTiming = {
  fade: number;
  on: number;
};

/** How long a wink's colours take to change each way, in milliseconds: half its fade each. */
export function fadeTime({ fade, on }: BlinkTiming): number {
  return (fade * Math.max(BLINK_STEPS - on, 0) * STEP) / 2;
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

  const off = (BLINK_STEPS - timing.on) * STEP;
  const beat = Math.floor(now / BEAT) * BEAT;
  const start = beat + timing.on * STEP;
  const end = beat + BEAT - fadeTime(timing);
  const winking = now >= start && now < end && start >= since + off;

  return { next: [start, end, start + BEAT].find(time => time > now) ?? start + BEAT, winking };
}

/** A theme's `steps` and `percentage` values as a timing; anything unreadable as the defaults, 10 steps and no fade. */
export function readBlinkTiming(on: string, fade: string): BlinkTiming {
  const steps = Math.round(Number(on.trim() || Number.NaN));
  const share = parseFloat(fade) / 100;

  return {
    fade: Number.isFinite(share) ? Math.min(Math.max(share, 0), 1) : 0,
    on: Number.isFinite(steps) && steps >= 1 ? Math.min(steps, BLINK_STEPS) : 10
  };
}
