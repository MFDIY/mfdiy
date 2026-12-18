import { seedTokens } from '@mfdiy/instruments';
import { Box, ColorField, SegmentedControl, Text } from '@mfdiy/ui/components';
import { useMemo, useState } from 'react';

import { ThemedMfd } from './ThemedMfd.js';
import { useThrottled } from './useThrottled.js';

const displayModes = [
  { label: 'Dark', value: 'dark' },
  { label: 'Light', value: 'light' }
];

/** The accent the page starts on: none of the standard themes', so it shows something new. */
const FIRST_ACCENT = '#d58cff';

/** How often, at most, the MFD takes a new accent while the picker is dragged: 10 times a second. */
const REPAINT_MS = 100;

/**
 * The landing page's Themes section: the theme editor's seeding on the page
 * (themes/theme-library.md). A display mode and an accent, and beside them an MFD wearing the theme
 * they seed, every step of its palette, its warning and its critical worked out as the theme editor
 * works them out. While the picker is dragged, the MFD takes a new accent at most 10 times a second,
 * as restyling it for each is the costly part. The MFD is held still, or every pick would restart
 * every colour's transition and dragging the picker would stutter.
 */
export function SeedYourOwn() {
  const [accent, setAccent] = useState(FIRST_ACCENT);
  const [mode, setMode] = useState('dark');
  const shownAccent = useThrottled(accent, REPAINT_MS);
  const tokens = useMemo(() => seedTokens({ accent: shownAccent, light: mode === 'light' }), [shownAccent, mode]);

  return (
    <Box
      alignItems={{ default: 'stretch', 900: 'center' }}
      display='flex'
      flexDirection={{ default: 'column', 900: 'row' }}
      gap='7x'
    >
      <Box display='flex' flexDirection='column' flexShrink='0' gap='5x' width={{ default: 'auto', 900: 'column' }}>
        <Text color='text.dim' tagName='p' variant='value'>
          Pick a colour. The theme editor makes a whole theme from it: a palette of nine steps, colours for warning and
          critical that read on it, and every widget’s colours from those.
        </Text>
        <SegmentedControl items={displayModes} label='Display mode' onChange={setMode} value={mode} />
        <ColorField label='Accent' onChange={next => setAccent(next || FIRST_ACCENT)} value={accent} />
        <Text color='text.faint' tagName='p' variant='body'>
          Then change any part of it, export it, and share it.
        </Text>
      </Box>
      <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
        <ThemedMfd tokens={tokens} />
      </Box>
    </Box>
  );
}
