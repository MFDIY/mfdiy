import { style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { cells, transition } from './styleHelpers.js';

export const trace = style({
  display: 'block',
  height: '100%',
  overflow: 'hidden',
  width: '100%'
});

export const line = style({
  fill: 'none',
  stroke: 'currentColor',
  strokeLinejoin: 'round',
  strokeWidth: `max(${token('border.width')}, ${cells(0.048)})`
});

export const fill = style({
  fill: 'currentColor',
  opacity: 0.35,
  transition: transition('opacity')
});

export const stateColour = styleVariants({
  critical: { color: token('status.critical'), transition: transition('color') },
  warning: { color: token('status.warning'), transition: transition('color') }
});
