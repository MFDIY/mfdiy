import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { useLayoutEffect, type RefObject } from 'react';

import { joinBlink } from './blinkClock.js';

/**
 * Blinks the widget's element while `critical`, on the clock every blinking widget shares (0018);
 * never with reduced motion, where critical stays red, or shows only the wink if the theme has it
 * on for no steps.
 */
export function useBlink(element: RefObject<HTMLElement | null>, critical: boolean) {
  const reduced = useMatchesMediaQuery('(prefers-reduced-motion: reduce)');

  useLayoutEffect(() => {
    if (!critical || !element.current) {
      return;
    }

    return joinBlink(element.current, reduced);
  }, [critical, element, reduced]);
}
