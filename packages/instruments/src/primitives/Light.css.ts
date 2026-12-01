import { createVar, fallbackVar, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { glow, transition } from './styleHelpers.js';

/** How much the legend is shrunk so its widest word fits, and it fits on two lines (0018). */
export const scale = createVar();

const lit = createVar();
const litLegend = createVar();
const tint = createVar();
const padding = '6cqmin';
const insideHeight = `(100cqh - 2 * ${padding} - 2 * ${token('border.width')})`;
/** Grows with the cell, up to two lines' height, like a Readout's value. */
const legendSize = `max(9px, min(26cqmin, ${insideHeight} / 2.3))`;

/**
 * Lit, the legend and the rim glow in the light's colour over a dark lens; only critical fills,
 * red, as on a Readout and a Bar. Off, the legend shows faintly in the colour it lights in first,
 * like an unlit annunciator's lens (0018).
 */
export const light = style({
  backgroundColor: token('light.off'),
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  color: `color-mix(in oklch, ${tint} ${token('light.off.tint')}, ${token('light.off')})`,
  padding,
  transition: transition('background-color', 'border-color', 'box-shadow', 'color', 'text-shadow'),

  vars: { [tint]: token('light.on') },

  selectors: {
    '&[data-tint="warning"]': { vars: { [tint]: token('light.warning') } },
    '&[data-tint="critical"]': { vars: { [tint]: token('light.critical') } },
    '&:is([data-state="on"], [data-state="warning"])': {
      borderColor: lit,
      boxShadow: `${glow(lit)}, inset ${glow(lit)}`,
      color: litLegend,
      textShadow: `0 0 ${token('glow')} ${lit}`
    },
    '&[data-state="on"]': { vars: { [lit]: token('light.on'), [litLegend]: token('light.on.text') } },
    '&[data-state="warning"]': { vars: { [lit]: token('light.warning'), [litLegend]: token('light.warning.text') } },
    '&[data-state="critical"]': {
      backgroundColor: token('light.critical'),
      borderColor: token('light.critical'),
      boxShadow: glow(token('light.critical')),
      color: token('light.critical.text')
    }
  }
});

/**
 * The legend, centred, on at most two lines. The tracking after each line's last letter is
 * balanced by as much before its first, so the legend sits in the middle.
 */
export const legend = style({
  fontSize: `max(6px, ${legendSize} * ${fallbackVar(scale, '1')})`,
  letterSpacing: token('label.tracking'),
  lineHeight: 1.15,
  paddingInlineStart: token('label.tracking'),
  textAlign: 'center',
  textTransform: token('label.case') as 'uppercase',
  textWrap: 'balance'
});
