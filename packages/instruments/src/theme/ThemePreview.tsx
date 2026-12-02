import type { Theme } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';

import { Marquee } from '../primitives/Marquee.js';

import * as styles from './ThemePreview.css.js';
import { applyTokens } from './applyTokens.js';
import { root } from './root.css.js';
import { builtInThemes } from './themes.js';

export type ThemePreviewProps = {
  /**
   * Stories only: fonts the theme can't name yet, as variables set after the theme's, for the font
   * exploration's pairings.
   */
  fontVariables?: Record<string, string> | undefined;
  /** Defaults to the first built-in theme, Phosphor. */
  theme?: Theme | undefined;
};

/**
 * A theme at a glance, as the theme picker shows it (0027): its name (scrolling once if it's cut, as a label does), two lights on and off, its
 * fonts for words and numbers, a bar, and its accent, warning and critical scales, all
 * drawn from the theme's own tokens on its background. Stylised rather than real widgets, so it
 * reads at the size of a card. Fills the width it's given, at 16:10.
 */
export function ThemePreview({ fontVariables, theme = builtInThemes[0] }: ThemePreviewProps) {
  return (
    <Box
      aria-hidden
      className={[root, styles.preview]}
      cssVariables={{ ...applyTokens(theme?.tokens), ...fontVariables }}
      width='full'
    >
      <Box className={styles.sheet} display='grid' height='full'>
        <Box alignItems='center' display='flex' gap='2x' justifyContent='space-between' minWidth='none'>
          <Marquee flexGrow='1' labelClassName={styles.name} minWidth='none'>
            {theme?.name ?? ''}
          </Marquee>
          <Box className={styles.lights} display='grid' flexShrink='0'>
            <Box alignItems='center' className={styles.light} data-lit display='flex' justifyContent='center'>
              On
            </Box>
            <Box alignItems='center' className={styles.light} display='flex' justifyContent='center'>
              Off
            </Box>
          </Box>
        </Box>
        <Box alignItems='flex-end' display='flex' justifyContent='space-between' minHeight='none'>
          <Box className={styles.words}>Aa</Box>
          <Box className={styles.digits}>067</Box>
        </Box>
        <Box className={styles.track} display='flex'>
          <Box className={styles.fill} />
        </Box>
        <Box className={styles.scales} display='grid'>
          {styles.previewScales.map(scale => (
            <Box className={styles.scale} display='grid' key={scale}>
              {styles.previewSteps.map(step => (
                <Box className={styles.swatch[`${scale}.${step}`]} key={step} />
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
