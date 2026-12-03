import type { NewThemeState } from './theme.js';

import { BuiltInThemeDialog, NewThemeDialog } from '@mfdiy/builder';
import { findThemeOption, seedTokens, ThemePreview, themeOptions } from '@mfdiy/instruments';
import { THEME_SCHEMA_VERSION, type Theme } from '@mfdiy/schema';
import { Box, Button, Inline, Stack, Text, Tiles } from '@mfdiy/ui/components';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { copyName } from '../documents/documentText.js';
import { themePath } from '../paths.js';

/**
 * The home page's Themes tab, at `/themes`: every theme the player has (0028). Built-in themes
 * can't be changed: choosing one offers to duplicate it or start a new theme instead.
 */
export default function Themes() {
  const navigate = useNavigate();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const chosen = findThemeOption(chosenId ?? undefined);

  function edit(theme: Theme) {
    void navigate(themePath('new'), { state: { theme } satisfies NewThemeState });
  }

  return (
    <>
      <Stack spacing='5x'>
        <Inline alignItems='center' justifyContent='space-between' spacing='4x'>
          <Text tagName='h1' variant='heading'>
            Themes
          </Text>
          <Button onClick={() => setCreating(true)} variant='primary'>
            New
          </Button>
        </Inline>
        <Tiles spacing='4x' tagName='ul'>
          {themeOptions.map(({ id, theme }) => (
            <Box key={id} tagName='li'>
              <Box
                appearance='none'
                backgroundColor='transparent'
                borderColor={{ default: 'line', hover: 'line.strong', active: 'line.strong' }}
                borderStyle='solid'
                borderWidth='hairline'
                color={{ default: 'text.dim', hover: 'text', active: 'text' }}
                cursor='default'
                display='flex'
                flexDirection='column'
                fontFamily='inherit'
                onClick={() => setChosenId(id)}
                outlineColor='focus'
                outlineOffset='focus'
                outlineStyle={{ default: 'none', focusVisible: 'solid' }}
                outlineWidth='focus'
                padding='none'
                tagName='button'
                textAlign='left'
                type='button'
                width='full'
              >
                <ThemePreview theme={theme} />
                <Box alignItems='center' display='flex' height='control' minWidth='none' paddingInline='2x'>
                  <Text truncate variant='body'>
                    {theme.name}
                  </Text>
                </Box>
              </Box>
            </Box>
          ))}
        </Tiles>
      </Stack>
      {chosen ? (
        <BuiltInThemeDialog
          key={chosen.id}
          name={chosen.theme.name}
          onClose={() => setChosenId(null)}
          onDuplicate={() => edit({ ...chosen.theme, name: copyName(chosen.theme.name) })}
          onNew={() => {
            setChosenId(null);
            setCreating(true);
          }}
        />
      ) : null}
      {creating ? (
        <NewThemeDialog
          onClose={() => setCreating(false)}
          onCreate={seed => edit({ schema: THEME_SCHEMA_VERSION, name: 'New theme', tokens: seedTokens(seed) })}
        />
      ) : null}
    </>
  );
}
