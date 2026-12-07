import { useEffect, useRef, useState } from 'react';

/**
 * The value, passed on at most once every `ms` while it keeps changing, and always ending on the
 * latest: a change after a quiet spell passes at once, and the ones that follow wait for the
 * interval, each replacing the last.
 */
export function useThrottled<T>(value: T, ms: number): T {
  const [passed, setPassed] = useState(value);
  const last = useRef(-Infinity);

  useEffect(() => {
    const timer = setTimeout(
      () => {
        last.current = performance.now();
        setPassed(value);
      },
      Math.max(0, last.current + ms - performance.now())
    );

    return () => clearTimeout(timer);
  }, [ms, value]);

  return passed;
}
