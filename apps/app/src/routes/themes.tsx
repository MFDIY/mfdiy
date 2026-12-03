import { ThemePreview, themeOptions } from '@mfdiy/instruments';
import { Box, Link, Stack, Text, Tiles } from '@mfdiy/ui/components';

import { themePath } from '../paths.js';

/** The home page's Themes tab, at `/themes`: every theme the player has, each opening the theme editor (0028). */
export default function Themes() {
  return (
    <Stack spacing='5x'>
      <Text tagName='h1' variant='heading'>
        Themes
      </Text>
      <Tiles spacing='4x' tagName='ul'>
        {themeOptions.map(({ id, theme }) => (
          <Box key={id} tagName='li'>
            <Link
              borderColor={{ default: 'line', hover: 'line.strong', active: 'line.strong' }}
              borderStyle='solid'
              borderWidth='hairline'
              color={{ default: 'text.dim', hover: 'text', active: 'text' }}
              display='flex'
              flexDirection='column'
              outlineColor='focus'
              outlineOffset='focus'
              outlineStyle={{ default: 'none', focusVisible: 'solid' }}
              outlineWidth='focus'
              to={themePath(id)}
            >
              <ThemePreview theme={theme} />
              <Box alignItems='center' display='flex' height='control' minWidth='none' paddingInline='2x'>
                <Text truncate variant='body'>
                  {theme.name}
                </Text>
              </Box>
            </Link>
          </Box>
        ))}
      </Tiles>
    </Stack>
  );
}
