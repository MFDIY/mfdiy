import { findThemeOption, pageToken, themeOptions } from '@mfdiy/instruments';
import { uiVars } from '@mfdiy/ui';
import { Box, Logomark, Text } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import * as styles from './SocialCard.css.js';
import { StillMfd } from './StillMfd.js';
import { showcase, showcaseStills } from './showcase.js';

export const backgrounds = ['brand', 'theme'] as const;

export type SocialCardProps = {
  /**
   * What the card is drawn on: the brand's chrome, the MFD a screen on it (`brand`), or the theme's
   * background, the MFD running to the card's edges (`theme`).
   */
  background: (typeof backgrounds)[number];
  /** The id of the standard theme the MFD wears. */
  theme: string;
};

/**
 * The picture a link to mfdiy.app shows (Open Graph): the headline, and beside it a stopped MFD of
 * its own (`showcase`) filling the rest of the card. On the theme's background, the brand's surface
 * and text take the theme's, as the call to action takes its accent on the landing page.
 */
export function SocialCard({ background, theme }: SocialCardProps) {
  const tokens = (findThemeOption(theme, themeOptions) ?? themeOptions[0]!).theme.tokens;
  const accent = pageToken('accent', tokens, undefined);
  const onTheme = background === 'theme';
  const colors = onTheme
    ? assignInlineVars({
        [uiVars['surface']]: pageToken('background', tokens, undefined) ?? '',
        [uiVars['text']]: pageToken('text', tokens, undefined) ?? '',
        [uiVars['text.dim']]: pageToken('text.dim', tokens, undefined) ?? ''
      })
    : undefined;

  return (
    <Box backgroundColor='surface' className={styles.card} cssVariables={colors} display='flex' paddingLeft='1x'>
      <Box display='flex' flexDirection='column' flexShrink='0' gap='4x' justifyContent='center' width='max-content'>
        <Logomark color={accent} />
        <Box display='flex' flexDirection='column' gap='4x' paddingLeft='4x'>
          <Text tagName='h1' variant='display'>
            Build your
            <br />
            own MFD.
          </Text>
          <Text color='text.dim' tagName='p' variant='label'>
            Free · Open source · No code
          </Text>
        </Box>
      </Box>
      <Box
        data-mfd=''
        display='grid'
        flexGrow='1'
        minWidth='none'
        padding={onTheme ? undefined : '4x'}
        paddingLeft={onTheme ? '3x' : '5x'}
      >
        <StillMfd document={showcase} stills={showcaseStills} tokens={tokens} />
      </Box>
    </Box>
  );
}
