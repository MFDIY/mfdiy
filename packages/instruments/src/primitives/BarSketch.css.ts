import { createVar, globalStyle, style, styleVariants } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { label as labelStyle, labelFontSize } from './shared.css.js';
import { glow as glowOf, transition } from './styleHelpers.js';

/** Where a part starts along the scale, from 0 (low end) to 1 (high end). */
export const from = createVar();

/** Where a part ends along the scale. */
export const to = createVar();

/** Where zero is on the scale, from 0 (low end) to 1 (high end). */
export const zero = createVar();

/** How many characters the value is sized for. */
export const characters = createVar();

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
  padding
});

export const rows = styleVariants({
  below: { gridTemplateRows: 'auto minmax(0, 1fr) auto' },
  shared: { gridTemplateRows: 'auto minmax(0, 1fr)' },
  stacked: { gridTemplateRows: 'auto auto minmax(0, 1fr)' },
  tag: { gridTemplateRows: 'auto minmax(0, 1fr)' }
});

/** The label on up to two lines, so a narrow bar still says what it shows. */
export const wrappingLabel = style([
  labelStyle,
  {
    display: '-webkit-box',
    lineHeight: 1.15,
    overflowWrap: 'anywhere',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 2
  }
]);

/** The value, as wide as the bar for the most characters it can show, at most twice the label's size. */
export const value = style({
  color: token('bar.value'),
  fontFamily: fontFamily('font.numeric'),
  fontSize: `min(${insideWidth} / (${ADVANCE} * ${characters}), 2 * ${labelFontSize})`,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1,
  textAlign: 'right',
  transition: transition('color')
});

export const unit = style({
  color: token('text.dim'),
  fontSize: '0.5em'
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

/** The value at the label's size, on its line or on a tag. */
export const sharedValue = style({
  color: token('bar.value'),
  fontFamily: fontFamily('font.numeric'),
  fontSize: labelFontSize,
  fontVariantNumeric: 'tabular-nums',
  transition: transition('color')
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

export const tagLane = style({
  gridArea: 'track'
});

/** The value on a tag that rides the fill's edge, kept inside the track at either end. */
export const tag = styleVariants({
  vertical: {
    bottom: `calc(${from} * 100%)`,
    left: 0,
    right: 0,
    transform: `translateY(calc(${from} * 100%))`
  },
  horizontal: {
    left: `calc(${from} * 100%)`,
    top: '50%',
    transform: `translate(calc(${from} * -100%), -50%)`
  }
});

globalStyle(`${tag.vertical}, ${tag.horizontal}`, {
  backgroundColor: token('surface'),
  border: `${token('border.width')} solid currentColor`,
  lineHeight: 1.4,
  padding: '0 0.3em',
  textAlign: 'center',
  transition: transition('bottom', 'left', 'transform', 'color')
});

for (const [name, colour] of [
  ['warning', token('bar.fill.warning')],
  ['critical', token('bar.fill.critical')]
] as const) {
  globalStyle(`${bar}[data-state="${name}"] :is(${value}, ${sharedValue})`, { color: colour });
}
