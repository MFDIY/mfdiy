import { fallbackVar } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { cell } from './shared.css.js';

/** A glow of a colour, as wide as the theme's `glow` unless a widget passes its own (`light.glow`). */
export const glow = (color: string, radius = token('glow')) =>
  `0 0 ${radius} color-mix(in srgb, ${color} 60%, transparent)`;

export const transition = (...properties: string[]) =>
  properties.map(property => `${property} ${token('duration')} ease`).join(', ');

/** A length in the page's cells (`cell`, 0018); outside a page, as if the widget were 4 cells square. */
export const cells = (count: number | string) => `calc(${count} * ${fallbackVar(cell, '25cqmin')})`;
