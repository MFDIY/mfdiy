import type { ReactNode } from 'react';

import { Box, Divider, Logomark } from '@mfdiy/ui/components';

import * as styles from './SiteHeader.css.js';

export type SiteHeaderProps = {
  /** What sits at the header's end, such as a link. */
  children: ReactNode;
  /** The logomark's colour; the brand's accent if left out. */
  logomarkColor?: string | undefined;
};

/**
 * The website's header, on the landing page and its other pages: the logomark, then whatever they
 * put at its end, over a hairline. It stays at the top of the screen while the page scrolls under
 * it, and the page keeps focused elements clear of it.
 */
export function SiteHeader({ children, logomarkColor }: SiteHeaderProps) {
  return (
    <Box backgroundColor='surface' className={styles.header} position='sticky' tagName='header' top='none'>
      <Box alignItems='center' display='flex' height='control' paddingRight='3x'>
        <Logomark color={logomarkColor} />
        <Box flexGrow='1' />
        {children}
      </Box>
      <Divider />
    </Box>
  );
}
