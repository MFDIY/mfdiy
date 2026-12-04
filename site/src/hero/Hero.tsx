import { findThemeOption, themeOptions } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { useEffect, useState } from 'react';

import { FlightStore } from './FlightStore.js';
import { LiveMfd } from './LiveMfd.js';
import { ThemeRack } from './ThemeRack.js';

/** From this page width, the MFD is shown in landscape, its rack in one row. */
const WIDE_PX = 600;

/** How long each theme is shown while they take turns, in milliseconds. */
const TURN_MS = 6000;

export type HeroProps = {
  /** Shows another theme. */
  onShownChange: (id: string) => void;
  /** The id of the standard theme shown. */
  shown: string;
};

/**
 * The landing page's MFD: a page of real widgets on a scripted flight, over a rack that switches
 * between the standard themes, taking turns until a theme is chosen. Nothing takes turns with
 * reduced motion until Cycle is pressed.
 */
export function Hero({ onShownChange, shown }: HeroProps) {
  const narrow = !useMatchesMediaQuery(`(min-width: ${WIDE_PX}px)`);
  const reducedMotion = useMatchesMediaQuery('(prefers-reduced-motion: reduce)');
  const [store] = useState(() => new FlightStore());
  const [cycling, setCycling] = useState<boolean | undefined>(undefined);
  const [holding, setHolding] = useState(false);
  const taking = (cycling ?? !reducedMotion) && !holding;
  const option = findThemeOption(shown) ?? themeOptions[0]!;

  useEffect(() => {
    if (holding) {
      return undefined;
    }

    store.play();

    return () => store.hold();
  }, [holding, store]);

  useEffect(() => {
    if (!taking) {
      return undefined;
    }

    const timer = setTimeout(() => {
      const index = themeOptions.findIndex(candidate => candidate.id === shown);

      onShownChange(themeOptions[(index + 1) % themeOptions.length]!.id);
    }, TURN_MS);

    return () => clearTimeout(timer);
  }, [onShownChange, shown, taking]);

  return (
    <Box display='flex' flexDirection='column' gap='3x' width='full'>
      <LiveMfd portrait={narrow} store={store} tokens={option.theme.tokens} />
      <ThemeRack
        cycling={cycling ?? !reducedMotion}
        holding={holding}
        narrow={narrow}
        onCycle={() => setCycling(!(cycling ?? !reducedMotion))}
        onHold={() => setHolding(!holding)}
        onShow={id => {
          setCycling(false);
          onShownChange(id);
        }}
        options={themeOptions}
        shown={option.id}
      />
    </Box>
  );
}
