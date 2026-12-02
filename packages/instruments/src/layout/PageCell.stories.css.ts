import { style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

/** A 16:10 screen, a size container as on the MFD. */
export const screen = style({ height: '350px', width: '560px' });

/** The page fills the screen inside a gap, as on the MFD. */
export const page = style({ padding: token('gap') });

/** The gap between cells, as on the MFD. */
export const grid = style({ gap: token('gap') });
