import { fallbackVar } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { cell, stateDuration, textBloom } from './shared.css.js';

/** A glow of a colour, as wide as the theme's `glow` unless a widget passes its own (`light.glow`). */
export const glow = (color: string, radius = token('glow')) =>
  `0 0 ${radius} color-mix(in srgb, ${color} 60%, transparent)`;

/**
 * A glow around every letter and digit in its own colour, like a CRT's phosphor, as wide as the
 * theme's `text.glow`, and none at all where it's 0 (themes/contract.md); `share` of it, a number
 * from 0 to 1, shrinks it on a fill.
 */
export const bloom = (share = '1') =>
  fallbackVar(
    textBloom,
    `0 0 calc(${token('text.glow')} * ${share} / 3) currentColor, 0 0 calc(${token('text.glow')} * ${share}) currentColor`
  );

/**
 * How long a change of state or value takes to show, and a digit to roll to the next: the same on
 * every MFD, not a theme's to set (ADR-0010). Only the blink is themable, in steps of its beat.
 */
export const TRANSITION_MS = 250;

/** `TRANSITION_MS` as CSS. */
export const TRANSITION = `${TRANSITION_MS}ms`;

/**
 * Eases a change of state, such as a colour turning amber, over `TRANSITION`; while critical
 * blinks, over the wink's fade instead (widgets/alerts.md).
 */
export const transition = (...properties: string[]) =>
  properties.map(property => `${property} ${fallbackVar(stateDuration, TRANSITION)} ease`).join(', ');

/** Eases a change of value, such as a bar's fill moving, over `TRANSITION`, blinking or not. */
export const valueTransition = (...properties: string[]) =>
  properties.map(property => `${property} ${TRANSITION} ease`).join(', ');

/** A critical widget, between winks: filled red (widgets/alerts.md). */
export const critical = '[data-state="critical"]:not([data-wink])';

/** A widget at warning, or a critical one winking, which looks as warning does, in red (widgets/alerts.md). */
export const warned = ':is([data-state="warning"], [data-state="critical"][data-wink])';

/** A length in the page's cells (`cell`, ADR-0018); outside a page, as if the widget were 4 cells square. */
export const cells = (count: number | string) => `calc(${count} * ${fallbackVar(cell, '25cqmin')})`;
