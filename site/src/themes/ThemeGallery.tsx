import { ThemePreview } from '@mfdiy/instruments';
import { Box, Text, Tiles } from '@mfdiy/ui/components';

import { playerThemes, standardThemes } from './themes.js';

/**
 * Candidate A: every standard theme, then two a player made, as the theme picker shows them
 * (`ThemePreview`), each with a line about it.
 */
export function ThemeGallery() {
  return (
    <Tiles spacing='4x' tagName='ul'>
      {[...standardThemes, ...playerThemes].map(shown => (
        <Box display='flex' flexDirection='column' gap='3x' key={shown.id} tagName='li'>
          <ThemePreview theme={shown.theme} />
          <Text tagName='h3' variant='heading'>
            {shown.theme.name}
          </Text>
          <Text color='text.dim' tagName='p' variant='body'>
            {shown.about}
          </Text>
        </Box>
      ))}
    </Tiles>
  );
}
