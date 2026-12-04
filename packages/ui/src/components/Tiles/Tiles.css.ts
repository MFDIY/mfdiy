import { style } from '@vanilla-extract/css';

import { uiVars } from '../../styles/vars.css.js';

/** As many tiles to a row as fit at a panel's width or more, at least one. */
export const tiles = style({
  gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${uiVars['size.panel']}), 1fr))`
});
