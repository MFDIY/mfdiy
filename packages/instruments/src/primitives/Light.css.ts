import { createVar, fallbackVar, globalStyle, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { legendFramePadding } from './Legend.css.js';
import { pressable } from './Pressable.css.js';
import { blinkFade, blinkOn, outline, warningFill } from './shared.css.js';
import { bloom, critical, glow, transition } from './styleHelpers.js';

const lit = createVar();
const litLegend = createVar();
const tint = createVar();

/** 1 when a theme fills lit Lights (`light.fill`), written by `applyTokens`; 0 otherwise. */
export const lightFill = createVar();

/**
 * How much a lit Light fills: by `light.fill`, or at warning by `warning.fill` too, but never while
 * critical winks, so its blink shows in every theme.
 */
const fillShare = createVar();

const filled = `calc(${fillShare} * 100%)`;

const rimSpread = `max(0px, calc(${token('light.rim.width')} - ${outline}))`;

/**
 * Lit, the legend and the rim (`light.rim.width`) glow in the light's colour over a dark lens, or,
 * with `light.fill` on, the lens fills with it under `light.fill.text`; critical always fills, red,
 * as on a Readout and a Bar, and each wink lights it red instead, never filled, so the wink shows in
 * every theme. Off, the legend shows faintly in the colour it lights in first, mixed into
 * `light.off.text`, like an unlit annunciator's lens.
 *
 * Don't fill a lit Light to make it stand out, as a fill means critical, nor use `text.dim` for an
 * unlit legend, as that's for labels meant to be read.
 */
export const light = style({
  backgroundColor: token('light.off.surface'),
  border: `${outline} solid ${token('light.line')}`,
  borderRadius: token('radius'),
  color: `color-mix(in oklch, ${tint} ${token('light.off.tint')}, ${token('light.off.text')})`,
  padding: legendFramePadding,
  textShadow: bloom(),
  transition: transition('background-color', 'border-color', 'box-shadow', 'color', 'text-shadow'),

  vars: {
    [blinkFade]: token('light.blink.fade'),
    [blinkOn]: token('light.blink.on'),
    [fillShare]: fallbackVar(lightFill, '0'),
    [outline]: token('light.line.width'),
    [tint]: token('light.on')
  },

  selectors: {
    '&[data-tint="warning"]': { vars: { [tint]: token('light.warning') } },
    '&[data-tint="critical"]': { vars: { [tint]: token('light.critical') } },
    '&:is([data-state="on"], [data-state="warning"], [data-state="critical"][data-wink])': {
      backgroundColor: `color-mix(in srgb, ${lit} ${filled}, ${token('light.off.surface')})`,
      borderColor: lit,
      boxShadow: `${glow(lit, token('light.glow'))}, inset ${glow(lit, token('light.glow'))}, inset 0 0 0 ${rimSpread} ${lit}`,
      color: `color-mix(in srgb, ${token('light.fill.text')} ${filled}, ${litLegend})`,
      textShadow: `0 0 ${token('light.glow')} ${lit}`
    },
    '&[data-state="on"]': { vars: { [lit]: token('light.on'), [litLegend]: token('light.on.text') } },
    '&[data-state="warning"]': {
      vars: {
        [fillShare]: `max(${fallbackVar(lightFill, '0')}, ${fallbackVar(warningFill, '0')})`,
        [lit]: token('light.warning'),
        [litLegend]: token('light.warning.text')
      }
    },
    '&[data-state="critical"]': {
      vars: { [fillShare]: '0', [lit]: token('light.critical'), [litLegend]: token('light.critical') }
    },
    [`&${critical}`]: {
      backgroundColor: token('light.critical'),
      borderColor: token('light.critical'),
      boxShadow: glow(token('light.critical'), token('light.critical.glow')),
      color: token('light.critical.text'),
      textShadow: 'none'
    }
  }
});

globalStyle(`${pressable}:has(${light})`, { vars: { [outline]: token('light.line.width') } });
