import { createVar, fallbackVar, style, styleVariants } from '@vanilla-extract/css';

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
  opacity: token('history.fill.tint'),
  transition: transition('opacity')
});

/**
 * A colour a widget can ink a history's threshold bands in, with how much of it (0 to 1), so they
 * still show on a fill of their own colour: on a filled warning, the text on it (widgets/history.md).
 */
export const bandInk = createVar();

export const bandInkShare = createVar();

const inked = (color: string) =>
  `color-mix(in srgb, ${fallbackVar(bandInk, 'currentColor')} calc(${fallbackVar(bandInkShare, '0')} * 100%), ${color})`;

export const stateColour = styleVariants({
  critical: { color: inked(token('status.critical')), transition: transition('color') },
  warning: { color: inked(token('status.warning')), transition: transition('color') }
});
