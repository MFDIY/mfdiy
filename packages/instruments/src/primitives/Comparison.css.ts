import { style } from '@vanilla-extract/css';

import { measuresLengths } from '../layout/Layout.css.js';
import { token } from '../theme/token.js';

/** The gap between cells, and the theme's lengths measured against the screen, as on a page. */
export const grid = style([measuresLengths, { gap: token('gap') }]);
