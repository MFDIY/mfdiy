import { createContext, useContext, useState, type ReactNode } from 'react';

const StillAt = createContext<number | undefined>(undefined);

export type StillProps = {
  children: ReactNode;
  /** Holds it still; `false` lets it move again, from now. On by default. */
  held?: boolean | undefined;
};

/**
 * Holds the MFD inside it still, for a picture of one rather than a display, such as the landing
 * page's, or while it's out of view (widgets/widget-types.md): critical widgets stay red without
 * blinking and cut labels don't scroll, as with reduced motion, and histories are drawn once, as they
 * stood when it was stilled. A root taking `stillRoot` doesn't transition either.
 */
export function Still({ children, held = true }: StillProps) {
  const [at, setAt] = useState(() => (held ? performance.now() : undefined));

  if (held !== (at !== undefined)) {
    setAt(held ? () => performance.now() : undefined);
  }

  return <StillAt value={at}>{children}</StillAt>;
}

/** The moment the MFD was stilled (`performance.now()`), or `undefined` while it moves. */
export function useStill(): number | undefined {
  return useContext(StillAt);
}
