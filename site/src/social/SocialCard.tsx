import { findThemeOption, pageToken, themeOptions } from '@mfdiy/instruments';
import { uiVars } from '@mfdiy/ui';
import { Box, Logomark, Text } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useState } from 'react';

import { FlightStore } from '../hero/FlightStore.js';
import { LiveMfd } from '../hero/LiveMfd.js';

import * as styles from './SocialCard.css.js';
import { StillMfd } from './StillMfd.js';
import { wordmark, wordmarkTokens, wordmarkValues } from './wordmark.js';

export const layouts = ['brand', 'theme', 'screen', 'wordmark'] as const;

export type SocialCardProps = {
  /**
   * Where the words go: on the brand's chrome (`brand`), on the theme's background (`theme`), or
   * none (`screen`); or the wordmark built from widgets (`wordmark`).
   */
  layout: (typeof layouts)[number];
  /** The id of the hero's page shown, or of the wordmark's. */
  page: string;
  /** The second of the hero's script the MFD is stopped at. */
  seconds: number;
  /** The id of the standard theme the MFD wears. */
  theme: string;
};

/**
 * The picture a link to mfdiy.app shows (Open Graph): the hero's MFD, stopped at a moment of its
 * script, beside the headline. On the theme's card, the brand's surface and text take the theme's
 * background and text, as the call to action takes its accent on the landing page.
 */
export function SocialCard({ layout, page, seconds, theme }: SocialCardProps) {
  const [store] = useState(() => new FlightStore(seconds));
  const tokens = (findThemeOption(theme, themeOptions) ?? themeOptions[0]!).theme.tokens;
  const accent = pageToken('accent', tokens, undefined);
  const colors =
    layout === 'brand'
      ? undefined
      : assignInlineVars({
          [uiVars['surface']]: pageToken('background', tokens, undefined) ?? '',
          [uiVars['text']]: pageToken('text', tokens, undefined) ?? '',
          [uiVars['text.dim']]: pageToken('text.dim', tokens, undefined) ?? ''
        });
  if (layout === 'wordmark') {
    return (
      <Box className={styles.card} display='grid'>
        <StillMfd
          document={wordmark}
          page={page}
          tokens={{ ...tokens, ...wordmarkTokens[page] }}
          values={wordmarkValues}
        />
      </Box>
    );
  }

  const mfd = <LiveMfd firstPage={page} portrait={false} store={store} tokens={tokens} />;

  if (layout === 'screen') {
    return (
      <Box
        alignItems='center'
        backgroundColor='surface'
        className={styles.card}
        cssVariables={colors}
        display='flex'
        justifyContent='center'
        position='relative'
      >
        <Box className={styles.alone}>{mfd}</Box>
      </Box>
    );
  }

  return (
    <Box
      alignItems='center'
      backgroundColor='surface'
      className={styles.card}
      cssVariables={colors}
      display='flex'
      gap='5x'
      paddingLeft='1x'
      paddingRight='5x'
    >
      <Box display='flex' flexDirection='column' flexGrow='1' gap='4x' minWidth='none'>
        <Logomark color={accent} />
        <Box display='flex' flexDirection='column' gap='4x' paddingLeft='4x'>
          <Text tagName='h1' variant='display'>
            Build your own MFD.
          </Text>
          <Text color='text.dim' tagName='p' variant='label'>
            Free · Open source · No code
          </Text>
        </Box>
      </Box>
      <Box className={styles.beside} flexShrink='0'>
        {mfd}
      </Box>
    </Box>
  );
}
