import { createVar, style } from '@vanilla-extract/css';

import { cell, pageCell } from '../primitives/shared.css.js';
import { token } from '../theme/token.js';

export const columns = createVar();
export const rows = createVar();

/**
 * Measures the page's cell on its grid, against the screen it fills: the screen less one gap (the
 * page's padding on either side, less the gap after the last cell), shared by the cells, as on the
 * MFD and the canvas alike. Inside a size container, the page's own padding is `gap` (0018).
 */
export const measuresCell = style({
  vars: {
    [pageCell]: `min((100cqw - ${token('gap')}) / ${columns}, (100cqh - ${token('gap')}) / ${rows})`,
    [cell]: pageCell
  }
});
