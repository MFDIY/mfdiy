import { createVar, style, styleVariants } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { labelFontSize } from './shared.css.js';
import { glow as glowOf, transition } from './styleHelpers.js';

/** Where a part starts along the scale, from 0 (low end) to 1 (high end). */
export const from = createVar();

/** Where a part ends along the scale. */
export const to = createVar();

const gap = '3cqmin';
const narrowTrack = 'clamp(6px, 12cqmin, 24px)';
const railThickness = 'max(3px, 3cqmin)';
const lineThickness = 'max(2px, 1cqmin)';
const sideLane = 'max(3px, 2.5cqmin)';

export const bar = style({
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  gap: '4cqmin',
  gridTemplateRows: 'auto minmax(0, 1fr)',
  padding: '6cqmin'
});

const vertical = (columns: string) => style({ gap, gridTemplateColumns: columns, gridTemplateRows: 'minmax(0, 1fr)' });
const horizontal = (rows: string) => style({ gap, gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: rows });

export const plot = {
  vertical: {
    afterglow: vertical('minmax(0, 1fr) auto'),
    behind: vertical('minmax(0, 1fr) auto'),
    none: vertical('minmax(0, 1fr) auto'),
    range: vertical(`${railThickness} minmax(0, 1fr) auto`),
    strip: vertical(`minmax(0, 1fr) ${narrowTrack} auto`)
  },
  horizontal: {
    afterglow: horizontal('minmax(0, 1fr) auto'),
    behind: horizontal('minmax(0, 1fr) auto'),
    none: horizontal('minmax(0, 1fr) auto'),
    range: horizontal(`${railThickness} minmax(0, 1fr) auto`),
    strip: horizontal(`minmax(0, 1fr) ${narrowTrack} auto`)
  }
};

export const track = style({
  backgroundColor: token('bar.track'),
  borderRadius: token('radius'),
  color: token('bar.fill'),
  transition: transition('color'),

  selectors: {
    [`${bar}[data-state="warning"] &`]: { color: token('bar.fill.warning') },
    [`${bar}[data-state="critical"] &`]: { color: token('bar.fill.critical') }
  }
});

export const span = styleVariants({
  vertical: {
    bottom: `calc(${from} * 100%)`,
    left: 0,
    right: 0,
    top: `calc((1 - ${to}) * 100%)`
  },
  horizontal: {
    bottom: 0,
    left: `calc(${from} * 100%)`,
    right: `calc((1 - ${to}) * 100%)`,
    top: 0
  }
});

export const line = styleVariants({
  vertical: {
    bottom: `calc(${from} * 100% - ${lineThickness} / 2)`,
    height: lineThickness,
    left: 0,
    right: 0
  },
  horizontal: {
    bottom: 0,
    left: `calc(${from} * 100% - ${lineThickness} / 2)`,
    top: 0,
    width: lineThickness
  }
});

export const fill = style({
  backgroundColor: 'currentColor',
  boxShadow: glowOf('currentColor'),
  transition: transition('top', 'bottom', 'left', 'right')
});

export const faintFill = style({
  opacity: 0.35
});

export const layer = style({
  display: 'block',
  height: '100%',
  width: '100%'
});

export const glow = style({
  fill: 'currentColor'
});

export const history = style({
  color: token('history'),
  opacity: 0.85
});

/** The history drawn by `Trace`, turned a quarter, so time runs down to the bar and the value across. */
export const turned = style({
  height: '100cqw',
  left: 0,
  position: 'absolute',
  top: 0,
  transform: 'translateX(100cqw) rotate(90deg)',
  transformOrigin: 'top left',
  width: '100cqh'
});

export const rail = style({
  backgroundColor: token('bar.track'),
  borderRadius: token('radius')
});

export const recent = style({
  backgroundColor: token('history'),
  borderRadius: token('radius')
});

export const zone = styleVariants({
  critical: { backgroundColor: token('status.critical'), opacity: 0.3 },
  warning: { backgroundColor: token('status.warning'), opacity: 0.3 }
});

export const mark = styleVariants({
  critical: { backgroundColor: token('status.critical') },
  warning: { backgroundColor: token('status.warning') }
});

export const zero = style({
  backgroundColor: token('text.dim')
});

export const ends = style({
  color: token('text.dim'),
  fontSize: `calc(${labelFontSize} * 0.85)`,
  lineHeight: 1
});

/** Room beside the track for ticks or a band, before the end labels. */
export const endsBeside = styleVariants({
  vertical: { paddingLeft: `calc(${sideLane} + ${gap})` },
  horizontal: { paddingTop: `calc(${sideLane} + ${gap})` }
});

/** A short tick beside the track where a threshold starts, like a gauge's scale marks. */
export const tick = styleVariants({
  vertical: {
    bottom: `calc(${from} * 100% - ${lineThickness} / 2)`,
    height: lineThickness,
    left: 0,
    width: sideLane
  },
  horizontal: {
    height: sideLane,
    left: `calc(${from} * 100% - ${lineThickness} / 2)`,
    top: 0,
    width: lineThickness
  }
});

/** A band beside the track over each threshold's part of the scale, like a gauge's amber and red arcs. */
export const band = styleVariants({
  vertical: {
    bottom: `calc(${from} * 100%)`,
    left: 0,
    top: `calc((1 - ${to}) * 100%)`,
    width: sideLane
  },
  horizontal: {
    height: sideLane,
    left: `calc(${from} * 100%)`,
    right: `calc((1 - ${to}) * 100%)`,
    top: 0
  }
});
