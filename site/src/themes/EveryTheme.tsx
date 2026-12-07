import { Box, Text, Tiles } from '@mfdiy/ui/components';

import { ThemedMfd } from './ThemedMfd.js';
import { playerThemes, standardThemes } from './themes.js';

/**
 * Candidate C: one page of one of each widget, stopped, in every standard theme and in two a player
 * made, side by side, each named under it.
 */
export function EveryTheme() {
  return (
    <Tiles spacing='5x' tagName='ul'>
      {[...standardThemes, ...playerThemes].map(shown => (
        <Box display='flex' flexDirection='column' gap='3x' key={shown.id} tagName='li'>
          <ThemedMfd tokens={shown.theme.tokens} />
          <Box display='flex' flexDirection='column' gap='2x'>
            <Text tagName='h3' variant='heading'>
              {shown.theme.name}
            </Text>
            <Text color='text.dim' tagName='p' variant='body'>
              {shown.about}
            </Text>
          </Box>
        </Box>
      ))}
    </Tiles>
  );
}
