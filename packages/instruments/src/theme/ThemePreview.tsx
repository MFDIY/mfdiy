import type { Theme } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';

import { lengthsByCell } from '../layout/referenceScreen.js';
import { Marquee } from '../primitives/Marquee.js';

import * as styles from './ThemePreview.css.js';
import { applyTokens } from './applyTokens.js';
import { root } from './root.css.js';
import { builtInThemes } from './themes.js';

export type ThemePreviewProps = {
  /** Defaults to the first built-in theme, Cherenkov. */
  theme?: Theme | undefined;
};

/**
 * A theme at a glance, as the theme picker and the Themes tab show it, drawn from the theme's own
 * tokens: a widget's box on its surface holding its name (scrolling once if cut, as a label does),
 * its fonts for words and numbers (067 as a Readout draws it, a leading zero and a decimal) and a
 * bar; three lights, critical (Fire), on and off, beside the box on its background; and its palette,
 * a row of swatches per scale. Text sits on the surface, as a theme's text colours are meant for it.
 * Stylised rather than real widgets, so it reads at the size of a card. Fills the width it's given,
 * at 16:10, as a screen three cells tall: the theme's lengths (outlines, rims, radii, glows) are as
 * on the reference screen, in proportion to that cell (`PREVIEW_CELL`), so they keep their size
 * beside the widgets drawn.
 */
export function ThemePreview({ theme = builtInThemes[0] }: ThemePreviewProps) {
  return (
    <Box
      aria-hidden
      className={[root, styles.preview]}
      cssVariables={{ ...applyTokens(theme?.tokens), ...lengthsByCell(theme?.tokens ?? {}, styles.PREVIEW_CELL) }}
      width='full'
    >
      <Box className={styles.sheet} display='grid' height='full'>
        <Box className={styles.top} display='grid' minHeight='none'>
          <Box className={styles.box} display='grid' minHeight='none' minWidth='none' overflow='hidden'>
            <Marquee labelClassName={styles.name} minWidth='none'>
              {theme?.name ?? ''}
            </Marquee>
            <Box alignItems='flex-end' display='flex' justifyContent='space-between' minHeight='none'>
              <Box className={styles.words}>Aa</Box>
              <Box alignItems='flex-end' className={styles.digits} display='flex'>
                <Box className={styles.zeros}>0</Box>
                <Box>6</Box>
                <Box className={styles.fraction}>7</Box>
              </Box>
            </Box>
            <Box className={styles.track} display='flex'>
              <Box className={styles.fill} />
            </Box>
          </Box>
          <Box className={styles.lights} display='grid' minHeight='none'>
            <Box alignItems='center' className={styles.light} data-critical display='flex' justifyContent='center'>
              Fire
            </Box>
            <Box alignItems='center' className={styles.light} data-lit display='flex' justifyContent='center'>
              On
            </Box>
            <Box alignItems='center' className={styles.light} display='flex' justifyContent='center'>
              Off
            </Box>
          </Box>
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
