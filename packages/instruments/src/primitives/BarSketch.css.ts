import { createVar, globalStyle, style, styleVariants } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { zeros } from './Digits.css.js';
import { labelFontSize } from './shared.css.js';
import { glow as glowOf, transition } from './styleHelpers.js';

/** Where a part starts along the scale, from 0 (low end) to 1 (high end). */
export const from = createVar();

/** Where a part ends along the scale. */
export const to = createVar();

/** Where zero is on the scale, from 0 (low end) to 1 (high end). */
export const zero = createVar();

/** How many characters the value is sized for. */
export const characters = createVar();

/** The room the unit after the value takes, in characters of the value's size. */
export const unitShare = createVar();

/** A bar too narrow for its unit after the value; the marquee will carry it in the label (0018). */
const NARROW = '(max-width: 100px)';

/** Martian Mono's advance at the MFD's width (87.5 %), as a share of its size. */
const ADVANCE = 0.65;
const padding = '6cqmin';
const gap = '3cqmin';
const insideWidth = `(100cqi - 2 * ${padding} - 2 * ${token('border.width')})`;
const laneThickness = 'max(3px, 3cqmin)';
const hairline = token('border.width');
/** The room kept beside the track for the recent range's rail and the thresholds' band, shown or not. */
const lane = `calc(${laneThickness} + ${gap})`;

export const bar = style({
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  gap: '4cqmin',
  gridTemplateRows: 'auto auto minmax(0, 1fr)',
  padding
});

/** The unit after the value, at half its size, so at its largest it matches the label. */
/** The unit after a vertical bar's value, at half its size, so at its largest it matches the label. */
export const unit = style({
  color: token('readout.unit'),
  fontSize: '0.5em',
  paddingLeft: '0.5em',

  '@container': {
    [NARROW]: { display: 'none' }
  }
});

/** The unit on a horizontal bar's top line, opposite the label, as on a Readout. */
export const unitOnLabel = style({
  color: token('readout.unit'),
  fontSize: labelFontSize
});

/**
 * The value, as wide as the bar for the most characters it can show and the unit after it, at most
 * twice the label's size. A narrow bar shows no unit, so its digits take the room.
 */
export const value = style({
  color: token('bar.value'),
  fontFamily: fontFamily('font.numeric'),
  fontSize: `min(${insideWidth} / (${ADVANCE} * (${characters} + ${unitShare})), 2 * ${labelFontSize})`,

  '@container': {
    [NARROW]: { fontSize: `min(${insideWidth} / (${ADVANCE} * ${characters}), 2 * ${labelFontSize})` }
  },
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1,
  transition: transition('color'),

  selectors: {
    [`${bar}[data-state="warning"] &`]: { color: token('bar.fill.warning') },
    [`${bar}[data-state="critical"] &`]: { color: token('bar.fill.critical') }
  }
});

/** Under warning and critical, leading zeros take the value's colour, dimmed, as on a Readout (0022). */
globalStyle(`${bar}:is([data-state="warning"], [data-state="critical"]) ${zeros}`, {
  color: 'inherit',
  opacity: 0.5
});

export const plot = styleVariants({
  vertical: {
    gridTemplateAreas: '"high high high" "rail track band" "low low low"',
    gridTemplateColumns: `${lane} minmax(0, 1fr) ${lane}`,
    gridTemplateRows: 'auto minmax(0, 1fr) auto'
  },
  horizontal: {
    gridTemplateAreas: '"rail rail" "track track" "band band" "low high"',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: `${lane} minmax(0, 1fr) ${lane} auto`
  }
});

export const end = style({
  color: token('text.dim'),
  fontSize: `calc(${labelFontSize} * 0.85)`,
  lineHeight: 1
});

/**
 * A vertical bar's end labels run across it, right-aligned, so they line up with the value; a
 * horizontal bar's sit at the ends they name.
 */
export const high = styleVariants({
  vertical: { gridArea: 'high', justifySelf: 'end', marginBottom: gap },
  horizontal: { gridArea: 'high', justifySelf: 'end', marginTop: gap }
});

export const low = styleVariants({
  vertical: { gridArea: 'low', justifySelf: 'end', marginTop: gap },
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

/** Zero cut out of the track as a hairline, where a scale that runs below zero fills either way from. */
export const cut = styleVariants({
  vertical: {
    maskImage: `linear-gradient(to top, #000 calc(${zero} * 100% - ${hairline} / 2), transparent 0, transparent calc(${zero} * 100% + ${hairline} / 2), #000 0)`
  },
  horizontal: {
    maskImage: `linear-gradient(to right, #000 calc(${zero} * 100% - ${hairline} / 2), transparent 0, transparent calc(${zero} * 100% + ${hairline} / 2), #000 0)`
  }
});
