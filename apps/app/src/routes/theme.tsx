import type { Theme as ThemeData, TokenValues } from '@mfdiy/schema';

import { AppHeader, ThemeEditor } from '@mfdiy/builder';
import { pageToken } from '@mfdiy/instruments';
import { Box, Stack, Text, TextLink } from '@mfdiy/ui/components';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

/** Navigation state that opens a theme not saved yet in the theme editor: a duplicate, or one just seeded (0028). */
export type NewThemeState = { theme: ThemeData };

export default function Theme() {
  const { id = '' } = useParams();
  const location = useLocation();
  const theme = id === 'new' ? (location.state as NewThemeState | null)?.theme : undefined;

  return <ThemeView key={location.key} theme={theme} />;
}

/**
 * One address per theme, `/theme/<id>`, open in the theme editor (0028). Built-in themes are never
 * opened here, as they can't be changed. Only a new theme opens so far, at `/theme/new`, carried
 * in the navigation state, so it lasts through a refresh; it isn't saved yet: how a player's own
 * theme is kept is still to be decided (0019, 0027).
 */
function ThemeView({ theme }: { theme: ThemeData | undefined }) {
  const navigate = useNavigate();
  const [values, setValues] = useState<TokenValues>(() => ({ ...theme?.tokens }));

  return (
    <Box display='flex' flexDirection='column' height='viewport' overflow='hidden' tagName='main' width='viewport'>
      <Box borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline' flexShrink='0'>
        <AppHeader
          accent={theme ? pageToken('accent', values, undefined) : undefined}
          onHome={() => void navigate('/themes')}
        />
      </Box>
      <Box display='flex' flexBasis='fluid' flexDirection='column' flexGrow='1' minHeight='none'>
        {theme ? (
          <ThemeEditor
            onChange={(name, value) =>
              setValues(current => {
                const { [name]: _, ...rest } = current;

                return value === undefined ? rest : { ...rest, [name]: value };
              })
            }
            values={values}
          />
        ) : (
          <Box padding='6x'>
            <Stack spacing='5x'>
              <Text role='status' variant='body'>
                This theme doesn’t exist.
              </Text>
              <Text variant='body'>
                <TextLink to='/themes'>All themes</TextLink>
              </Text>
            </Stack>
          </Box>
        )}
      </Box>
    </Box>
  );
}
