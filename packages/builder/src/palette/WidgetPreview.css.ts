import { token } from '@mfdiy/instruments';
import { style } from '@vanilla-extract/css';

const padding = '4px';

/** How many times larger a widget that asks for it is drawn, before it's shrunk to fit. */
const SCALE = 2;

export const surface = style({
  backgroundColor: token('background'),
  padding
});

/** The widget drawn twice as large, then shrunk into the surface, inside its padding. */
export const shrunk = style({
  height: `calc((100% - 2 * ${padding}) * ${SCALE})`,
  left: padding,
  top: padding,
  transform: `scale(${1 / SCALE})`,
  transformOrigin: 'top left',
  width: `calc((100% - 2 * ${padding}) * ${SCALE})`
});
