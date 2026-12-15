import { blinkAt, readBlinkTiming, winkOf } from './blink.js';
import { blinkFade, blinkOn, stateDuration } from './shared.css.js';

type Blinker = { element: HTMLElement; since: number; still: boolean };

const blinkers = new Set<Blinker>();
let timer: ReturnType<typeof setTimeout> | undefined;

const nameOf = (variable: string) => variable.replace(/^var\((--[^,)]+).*$/, '$1');

function tick() {
  timer = undefined;

  const now = performance.now();
  let soonest = Infinity;

  for (const { element, since, still } of blinkers) {
    const style = getComputedStyle(element);
    const timing = readBlinkTiming(style.getPropertyValue(nameOf(blinkOn)), style.getPropertyValue(nameOf(blinkFade)));
    const { next, winking } = still ? { next: now + 1000, winking: timing.on === 0 } : blinkAt(now, since, timing);

    if (winking !== element.hasAttribute('data-wink')) {
      if (timing.on === 0) {
        element.style.removeProperty(nameOf(stateDuration));
      } else {
        element.style.setProperty(nameOf(stateDuration), `${winking ? winkOf(timing).out : 0}ms`);
      }

      element.toggleAttribute('data-wink', winking);
    }

    soonest = Math.min(soonest, next);
  }

  if (soonest < Infinity) {
    timer = setTimeout(tick, Math.max(0, soonest - now));
  }
}

/**
 * Blinks a critical widget on the clock every blinking widget shares, from now until the returned
 * function stops it, by setting `data-wink` on it while it winks (widgets/alerts.md). How it blinks
 * comes from the element's `blinkOn` and `blinkFade`, read again at every change, so a new theme
 * takes over. `still`, with reduced motion, it never blinks: it stays red, or shows the wink if it's
 * on for no steps, as it then never lights up.
 */
export function joinBlink(element: HTMLElement, still = false): () => void {
  const blinker = { element, since: performance.now(), still };

  blinkers.add(blinker);
  clearTimeout(timer);
  tick();

  return () => {
    blinkers.delete(blinker);
    element.removeAttribute('data-wink');
    element.style.removeProperty(nameOf(stateDuration));

    if (blinkers.size === 0) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
}
