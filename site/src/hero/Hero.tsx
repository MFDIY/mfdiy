import { findThemeOption, themeOptions } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';
import { useEffect, useState } from 'react';

import { FlightStore } from './FlightStore.js';
import { LiveMfd } from './LiveMfd.js';
import { ThemeRack } from './ThemeRack.js';

/** The standard themes the hero shows, handpicked: Paper's light screen is left out of the turns. */
const SHOWCASE = ['cherenkov', 'phosphor-crt', 'amber-crt'];

export const showcase = themeOptions.filter(option => SHOWCASE.includes(option.id));

/** From this page width, the MFD is shown in landscape. */
const WIDE_PX = 600;

/** How long each theme is shown while they take turns, in milliseconds. */
const TURN_MS = 6000;

export type HeroProps = {
  /** Shows another theme. */
  onShownChange: (id: string) => void;
  /** The id of the theme shown. */
  shown: string;
};

/**
 * The landing page's MFD: a profile of real widgets on a scripted flight, under tabs for the themes
 * it shows. The themes take turns until the tabs are used (focusing them is enough, as pressing the
 * tab already shown changes nothing), and never with reduced motion.
 */
export function Hero({ onShownChange, shown }: HeroProps) {
  const narrow = !useMatchesMediaQuery(`(min-width: ${WIDE_PX}px)`);
  const reducedMotion = useMatchesMediaQuery('(prefers-reduced-motion: reduce)');
  const [store] = useState(() => new FlightStore());
  const [chosen, setChosen] = useState(false);
  const turning = !chosen && !reducedMotion;
  const option = findThemeOption(shown, showcase) ?? showcase[0]!;

  useEffect(() => {
    store.play();

    return () => store.stop();
  }, [store]);

  useEffect(() => {
    if (!turning) {
      return undefined;
    }

    const timer = setTimeout(() => {
      const index = showcase.findIndex(candidate => candidate.id === option.id);

      onShownChange(showcase[(index + 1) % showcase.length]!.id);
    }, TURN_MS);

    return () => clearTimeout(timer);
  }, [onShownChange, option.id, turning]);

  return (
    <Box display='flex' flexDirection='column' gap='4x' width='full'>
      <Box onFocus={() => setChosen(true)}>
        <ThemeRack onShow={onShownChange} options={showcase} shown={option.id} />
      </Box>
      <LiveMfd portrait={narrow} store={store} tokens={option.theme.tokens} />
    </Box>
  );
}
