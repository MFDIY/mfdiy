import { blinkAt, readBlinkTiming, winkOf } from './blink.js';
import { blinkFade, blinkModel, blinkOn, stateDuration } from './shared.css.js';

type Blinker = { element: HTMLElement; since: number };

const blinkers = new Set<Blinker>();
let timer: ReturnType<typeof setTimeout> | undefined;

const nameOf = (variable: string) => variable.replace(/^var\((--[^,)]+).*$/, '$1');

function tick() {
  timer = undefined;

  const now = performance.now();
  let soonest = Infinity;

  for (const { element, since } of blinkers) {
    const style = getComputedStyle(element);
    const timing = readBlinkTiming(
      style.getPropertyValue(nameOf(blinkOn)),
      style.getPropertyValue(nameOf(blinkFade)),
      style.getPropertyValue(nameOf(blinkModel))
    );
    const { next, winking } = blinkAt(now, since, timing);

    if (winking !== element.hasAttribute('data-wink')) {
      const { back, out } = winkOf(timing);

      element.style.setProperty(nameOf(stateDuration), `${winking ? out : back}ms`);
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
 * function stops it, by setting `data-wink` on it while it winks (0018). How it blinks comes from
 * the element's `blinkOn` and `blinkFade`, read again at every change, so a new theme takes over.
 */
export function joinBlink(element: HTMLElement): () => void {
  const blinker = { element, since: performance.now() };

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
