import { uiVars } from '@mfdiy/ui';
import { style } from '@vanilla-extract/css';

/** The editor's stage: as wide as the page, a desktop window's proportions, never taller than the view. */
export const stage = style({
  aspectRatio: '16 / 10',
  maxHeight: '80dvh'
});

/** The pretend pointer, moved by the script; it shrinks a little while pressed. */
export const pointer = style({
  color: uiVars['text'],
  filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 0.6))',
  height: '22px',
  left: 0,
  top: 0,
  width: '22px',
  selectors: {
    '&[data-pressed]': { scale: '0.85' }
  }
});
