import type { TokenValues } from '@mfdiy/schema';

import { AppHeader, ThemeEditor } from '@mfdiy/builder';
import { findThemeOption, pageToken } from '@mfdiy/instruments';
import { Box, Stack, Text, TextLink } from '@mfdiy/ui/components';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

export default function Theme() {
  const { id = '' } = useParams();

  return <ThemeView id={id} key={id} />;
}

/**
 * One address per theme, `/theme/<id>`, open in the theme editor (0028). Changes aren't saved
 * yet: how a player's own theme is kept is still to be decided (0019, 0027).
 */
function ThemeView({ id }: { id: string }) {
  const navigate = useNavigate();
  const option = findThemeOption(id);
  const [values, setValues] = useState<TokenValues>(() => ({ ...option?.theme.tokens }));

  return (
    <Box display='flex' flexDirection='column' height='viewport' overflow='hidden' tagName='main' width='viewport'>
      <Box borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline' flexShrink='0'>
        <AppHeader
          accent={option ? pageToken('accent', values, undefined) : undefined}
          onHome={() => void navigate('/themes')}
        />
      </Box>
      <Box display='flex' flexBasis='fluid' flexDirection='column' flexGrow='1' minHeight='none'>
        {option ? (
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
