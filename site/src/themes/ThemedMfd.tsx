import type { TokenValues } from '@mfdiy/schema';

import { Box } from '@mfdiy/ui/components';

import { StillMfd } from '../social/StillMfd.js';
import { showcase, showcaseStills } from '../social/showcase.js';

import * as styles from './Themes.css.js';

export type ThemedMfdProps = {
  /** The theme the MFD wears. */
  tokens: TokenValues;
};

/** The social card's page of one of each widget, stopped, wearing a theme, filling the width it's given. */
export function ThemedMfd({ tokens }: ThemedMfdProps) {
  return (
    <Box className={styles.screen} display='grid'>
      <StillMfd document={showcase} stills={showcaseStills} tokens={tokens} />
    </Box>
  );
}
