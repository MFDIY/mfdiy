import { createContext, useContext, useState, type ReactNode } from 'react';

const StillAt = createContext<number | undefined>(undefined);

export type StillProps = {
  children: ReactNode;
};

/**
 * Holds the MFD inside it still, for a picture of one rather than a display, such as the landing
 * page's (0018): critical widgets stay red without blinking and cut labels don't scroll, as with
 * reduced motion, and histories are drawn once, as they stood when it was stilled. Its root takes
 * `stillRoot`, so nothing in it transitions either.
 */
export function Still({ children }: StillProps) {
  const [at] = useState(() => performance.now());

  return <StillAt value={at}>{children}</StillAt>;
}

/** The moment the MFD was stilled (`performance.now()`), or `undefined` while it moves. */
export function useStill(): number | undefined {
  return useContext(StillAt);
}
