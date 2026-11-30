import { style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

export const trace = style({
  display: 'block',
  height: '100%',
  overflow: 'visible',
  width: '100%'
});

export const line = style({
  fill: 'none',
  stroke: 'currentColor',
  strokeLinejoin: 'round',
  strokeWidth: 'max(1px, 1.2cqmin)'
});

export const fill = style({
  fill: 'currentColor',
  opacity: 0.35
});

export const stateColour = styleVariants({
  critical: { color: token('status.critical') },
  warning: { color: token('status.warning') }
});

export const level = styleVariants(
  {
    critical: { stroke: token('status.critical') },
    warning: { stroke: token('status.warning') }
  },
  colour => [colour, { strokeDasharray: '3 3', strokeWidth: '1px', opacity: 0.8 }]
);

export const band = styleVariants(
  {
    critical: { fill: token('status.critical') },
    warning: { fill: token('status.warning') }
  },
  colour => [colour, { opacity: 0.18 }]
);
