import { fallbackVar } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { cell, zoom } from './shared.css.js';

export const glow = (color: string) => `0 0 ${token('glow')} color-mix(in srgb, ${color} 60%, transparent)`;

export const transition = (...properties: string[]) =>
  properties.map(property => `${property} ${token('duration')} ease`).join(', ');

/** A length in pixels on the MFD, magnified with the builder's canvas as it zooms (`zoom`, 0024). */
export const pixels = (count: number) => `calc(${count}px * ${zoom})`;

/** A length in the page's cells (`cell`, 0018); outside a page, as if the widget were 4 cells square. */
export const cells = (count: number) => `calc(${count} * ${fallbackVar(cell, '25cqmin')})`;
