import { BLINK_STEPS } from '@mfdiy/schema';

/**
 * The blink's beat, in milliseconds: every critical widget turns red again at its start.
 *
 * Critical is on for most of it: half on and half off, half of all glances would land on the off
 * part. Always well under three flashes a second.
 */
export const BEAT = 1000;

const STEP = BEAT / BLINK_STEPS;

/**
 * How a widget blinks: how many steps of the beat it's red, and how many it then takes to fade
 * into the wink.
 */
export type BlinkTiming = {
  fade: number;
  on: number;
};

/**
 * When in each beat a widget winks, in milliseconds from the beat: `data-wink` is set at `start`,
 * after its steps on, its colours fading over `out`, and taken off on the next beat, when it's red
 * again at once, like a CRT's phosphor. The steps on and fading never exceed the beat's; a fade that
 * would is cut short, so the red always lasts its steps on.
 */
export function winkOf({ fade, on }: BlinkTiming): { out: number; start: number } {
  return { out: Math.min(fade, Math.max(BLINK_STEPS - on, 0)) * STEP, start: on * STEP };
}

/**
 * Whether a widget that turned critical at `since` winks at `now`, on a clock shared by every widget,
 * and when that may change next. Its winks end on the beat, so every widget turns red again together;
 * a wink that would start before it has been red for as long as a wink lasts is skipped whole, so
 * turning critical always shows at once. On for no steps, it never lights up and always shows the
 * wink; on for all twelve, it never blinks. Either way it looks again each beat, in case the theme
 * changes.
 */
export function blinkAt(now: number, since: number, timing: BlinkTiming): { next: number; winking: boolean } {
  const beat = Math.floor(now / BEAT) * BEAT;

  if (timing.on <= 0 || timing.on >= BLINK_STEPS) {
    return { next: beat + BEAT, winking: timing.on <= 0 };
  }

  const start = beat + winkOf(timing).start;
  const end = beat + BEAT;
  const winking = now >= start && now < end && start >= since + end - start;

  return { next: now < start ? start : end, winking };
}

const wholeSteps = (value: string, fallback: number) => {
  const steps = Math.round(Number(value.trim() || Number.NaN));

  return Number.isFinite(steps) ? Math.min(Math.max(steps, 0), BLINK_STEPS) : fallback;
};

/** A theme's `steps` values as a timing; anything unreadable as the defaults, 10 steps on and no fade. */
export function readBlinkTiming(on: string, fade: string): BlinkTiming {
  return { fade: wholeSteps(fade, 0), on: wholeSteps(on, 10) };
}
