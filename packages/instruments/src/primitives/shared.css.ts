import { style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

/** The size of a value's name, which the value's own size leaves room for. */
export const labelFontSize = 'clamp(9px, 12cqmin, 18px)';

export const label = style({
  color: token('text.dim'),
  fontSize: labelFontSize,
  letterSpacing: token('label.tracking'),
  textTransform: token('label.case') as 'uppercase'
});
