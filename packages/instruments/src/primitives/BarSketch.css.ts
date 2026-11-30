import { createVar, style, styleVariants } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { labelFontSize } from './shared.css.js';
import { glow as glowOf, transition } from './styleHelpers.js';

/** Where a part starts along the scale, from 0 (low end) to 1 (high end). */
export const from = createVar();

/** Where a part ends along the scale. */
export const to = createVar();

const gap = '3cqmin';
const laneThickness = 'max(3px, 3cqmin)';
const lineThickness = 'max(2px, 1cqmin)';
/** The room kept beside the track for the recent range's rail and the thresholds' band, shown or not. */
const lane = `calc(${laneThickness} + ${gap})`;

export const bar = style({
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  gap: '4cqmin',
  gridTemplateRows: 'auto minmax(0, 1fr)',
  padding: '6cqmin'
});

export const plot = styleVariants({
  vertical: {
    gridTemplateAreas: '". high ." "rail track band" ". low ."',
    gridTemplateColumns: `${lane} minmax(0, 1fr) ${lane}`,
    gridTemplateRows: 'auto minmax(0, 1fr) auto'
  },
  horizontal: {
    gridTemplateAreas: '"rail rail" "track track" "band band" "low high"',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: `${lane} minmax(0, 1fr) ${lane} auto`
  }
});

export const value = style({
  color: token('bar.value'),
  fontFamily: fontFamily('font.numeric'),
  fontSize: labelFontSize,
  fontVariantNumeric: 'tabular-nums',
  transition: transition('color'),

  selectors: {
    [`${bar}[data-state="warning"] &`]: { color: token('bar.fill.warning') },
    [`${bar}[data-state="critical"] &`]: { color: token('bar.fill.critical') }
  }
});

export const end = style({
  color: token('text.dim'),
  fontSize: `calc(${labelFontSize} * 0.85)`,
  lineHeight: 1
});

export const high = styleVariants({
  vertical: { gridArea: 'high', marginBottom: gap },
  horizontal: { gridArea: 'high', justifySelf: 'end', marginTop: gap }
});

export const low = styleVariants({
  vertical: { gridArea: 'low', marginTop: gap },
  horizontal: { gridArea: 'low', marginTop: gap }
});

/** The empty track, tinted like a Readout's leading zeros when the bar turns amber or red (0022). */
export const track = style({
  backgroundColor: token('bar.track'),
  borderRadius: token('radius'),
  color: token('bar.fill'),
  transition: transition('color', 'background-color'),

  selectors: {
    [`${bar}[data-state="warning"] &`]: {
      backgroundColor: `color-mix(in srgb, ${token('bar.fill.warning')} 25%, ${token('bar.track')})`,
      color: token('bar.fill.warning')
    },
    [`${bar}[data-state="critical"] &`]: {
      backgroundColor: `color-mix(in srgb, ${token('bar.fill.critical')} 25%, ${token('bar.track')})`,
      color: token('bar.fill.critical')
    }
  }
});

export const main = style({
  gridArea: 'track'
});

export const rail = styleVariants({
  vertical: { gridArea: 'rail', justifySelf: 'start', width: laneThickness },
  horizontal: { alignSelf: 'start', gridArea: 'rail', height: laneThickness }
});

export const band = styleVariants({
  vertical: { gridArea: 'band', justifySelf: 'end', width: laneThickness },
  horizontal: { alignSelf: 'end', gridArea: 'band', height: laneThickness }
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

export const recent = style({
  backgroundColor: token('history'),
  transition: transition('top', 'bottom', 'left', 'right')
});

export const mark = styleVariants({
  critical: { backgroundColor: token('status.critical') },
  warning: { backgroundColor: token('status.warning') }
});

/** Zero, inked in the text colour, where a scale that runs below zero fills either way from. */
export const zero = style({
  backgroundColor: token('text')
});
