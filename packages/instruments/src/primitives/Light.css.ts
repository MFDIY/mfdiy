import { createVar, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { legendFramePadding } from './Legend.css.js';
import { glow, transition } from './styleHelpers.js';

const lit = createVar();
const litLegend = createVar();
const tint = createVar();

const rimSpread = `max(0px, calc(${token('light.rim.width')} - ${token('border.width')}))`;

/**
 * Lit, the legend and the rim (`light.rim.width`) glow in the light's colour over a dark lens;
 * only critical fills, red, as on a Readout and a Bar. Off, the legend shows faintly in the colour it lights in first,
 * like an unlit annunciator's lens (0018).
 */
export const light = style({
  backgroundColor: token('light.off'),
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  color: `color-mix(in oklch, ${tint} ${token('light.off.tint')}, ${token('light.off')})`,
  padding: legendFramePadding,
  transition: transition('background-color', 'border-color', 'box-shadow', 'color', 'text-shadow'),

  vars: { [tint]: token('light.on') },

  selectors: {
    '&[data-tint="warning"]': { vars: { [tint]: token('light.warning') } },
    '&[data-tint="critical"]': { vars: { [tint]: token('light.critical') } },
    '&:is([data-state="on"], [data-state="warning"])': {
      borderColor: lit,
      boxShadow: `${glow(lit, token('light.glow'))}, inset ${glow(lit, token('light.glow'))}, inset 0 0 0 ${rimSpread} ${lit}`,
      color: litLegend,
      textShadow: `0 0 ${token('light.glow')} ${lit}`
    },
    '&[data-state="on"]': { vars: { [lit]: token('light.on'), [litLegend]: token('light.on.text') } },
    '&[data-state="warning"]': { vars: { [lit]: token('light.warning'), [litLegend]: token('light.warning.text') } },
    '&[data-state="critical"]': {
      backgroundColor: token('light.critical'),
      borderColor: token('light.critical'),
      boxShadow: glow(token('light.critical'), token('light.critical.glow')),
      color: token('light.critical.text')
    }
  }
});
