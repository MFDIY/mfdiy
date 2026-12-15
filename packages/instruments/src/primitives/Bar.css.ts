import { createVar, fallbackVar, globalStyle, style, styleVariants } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { fraction, zeros, zerosColor } from './Digits.css.js';
import { pressable } from './Pressable.css.js';
import {
  advance,
  blinkFade,
  blinkOn,
  cell,
  devicePixel,
  labelFontSize,
  outline,
  radius,
  warningFill
} from './shared.css.js';
import { BAR_GAP, BAR_ROW_GAP, CUT, END_SCALE, LABEL, LANE, MIN_SEGMENT, THIN_LANE } from './sizes.js';
import { bloom, cells, critical, glow, transition, TRANSITION, valueTransition, warned } from './styleHelpers.js';

/** Where a part starts along the scale, from 0 (low end) to 1 (high end). */
export const from = createVar();

/** Where a part ends along the scale. */
export const to = createVar();

/** Where zero is on the scale, from 0 (low end) to 1 (high end). */
export const zero = createVar();

/** Where the fill ends towards the high end: the value, or zero while the value is below it. */
export const ahead = createVar();

/** Where the fill ends towards the low end: the value, or zero while the value is above it. */
export const behind = createVar();

/** The tracks' radius and the fill's, worked out on the widget like `radius`, so they don't measure the track. */
const trackRadius = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });
const fillRadius = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });
const rangeRadius = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });
const thresholdRadius = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });

/** How many characters the value is sized for. */
export const characters = createVar();

const padding = cells(token('padding'));
const gap = cells(BAR_GAP);
const insideWidth = `(100cqi - 2 * ${padding} - 2 * ${outline})`;
const insideHeight = `(100cqh - 2 * ${padding} - 2 * ${outline})`;
/** How thick a lane is: `LANE`, or `THIN_LANE` on a bar too short for it (widgets/sizing.md). */
const laneThickness = createVar();
/**
 * The page's cell, worked out on the widget like `radius`, so what's drawn inside the track (a size
 * container) measures the widget's cell outside a page, not the track's.
 */
const widgetCell = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });
/** A cut through the track, between segments and at zero: `CUT` of the cell, at least a device pixel. */
const cutWidth = createVar({ syntax: '<length>', inherits: true, initialValue: '0px' });
/** The room beside the track for the recent range's rail or the thresholds' band. */
const lane = `calc(${laneThickness} + ${gap})`;
/** The room each lane takes: a lane while it shows, none while it doesn't, so the track grows into it. */
const railLane = createVar();
const bandLane = createVar();
/** 1 while the end labels show, 0 while they don't. */
const endsShown = createVar();
const rowGap = cells(BAR_ROW_GAP);
const endSize = `calc(${labelFontSize} * ${END_SCALE})`;
/** An end label's row: its text, set solid, and the gap between it and the bar. */
const endRow = `(${endSize} + ${gap})`;
/** The least the track keeps across and along, however small the widget: twice a lane. */
const trackMinimum = `calc(2 * ${laneThickness})`;

/** The least room the plot keeps for its track, lanes and end labels, so the value gives way first. */
const plotMinimum = createVar();

/**
 * The fill's and value's colour at warning: `bar.fill.warning`, or `bar.critical` while it winks
 * (widgets/alerts.md).
 */
const alarm = createVar();

/**
 * The colour at warning of the label, unit, end labels, outline and tracks' tint: `bar.warning`, or
 * `bar.critical` while it winks (widgets/alerts.md).
 */
const alert = createVar();

/** How much the bar fills at warning: by `warning.fill`, and never while critical winks (widgets/alerts.md). */
const fillShare = createVar();

const filled = `calc(${fillShare} * 100%)`;

/** Text on a filled warning. */
const warningText = token('status.warning.text');

/** A colour at warning, or the text on it where warning fills. */
const onAlarm = (color: string) => `color-mix(in srgb, ${warningText} ${filled}, ${color})`;

export const bar = style({
  vars: {
    [outline]: token('bar.line.width'),
    [alarm]: token('bar.fill.warning'),
    [alert]: token('bar.warning'),
    [blinkOn]: token('bar.blink.on'),
    [blinkFade]: token('bar.blink.fade'),
    [fillShare]: '0',
    [zerosColor]: token('bar.zeros'),
    [radius]: token('radius'),
    [widgetCell]: fallbackVar(cell, '25cqmin'),
    [cutWidth]: `max(${CUT} * ${widgetCell}, ${devicePixel})`,
    [laneThickness]: cells(LANE),
    [railLane]: lane,
    [bandLane]: lane,
    [endsShown]: '1',
    [trackRadius]: token('bar.track.radius'),
    [fillRadius]: token('bar.fill.radius'),
    [rangeRadius]: token('bar.range.radius'),
    [thresholdRadius]: token('bar.threshold.radius')
  },
  backgroundColor: token('surface'),
  border: `${outline} solid ${token('bar.line')}`,
  borderRadius: radius,
  gap: rowGap,
  gridTemplateRows: `auto auto minmax(${plotMinimum}, 1fr)`,
  padding,
  textShadow: bloom(`(1 - ${fillShare})`),
  transition: transition('background-color', 'border-color', 'box-shadow', 'text-shadow'),

  selectors: {
    [`&${warned}`]: { borderColor: alert },
    '&[data-state="warning"]': {
      vars: { [fillShare]: fallbackVar(warningFill, '0') },
      backgroundColor: `color-mix(in srgb, ${alert} ${filled}, ${token('surface')})`,
      boxShadow: glow(`color-mix(in srgb, ${alert} ${filled}, transparent)`, token('bar.critical.glow'))
    },
    '&[data-state="critical"]': { vars: { [alarm]: token('bar.critical'), [alert]: token('bar.critical') } },
    [`&${critical}`]: {
      backgroundColor: token('bar.critical'),
      borderColor: token('bar.critical'),
      boxShadow: glow(token('bar.critical'), token('bar.critical.glow')),
      textShadow: 'none'
    }
  }
});

globalStyle(`${pressable}:has(${bar})`, { vars: { [outline]: token('bar.line.width') } });

/** On a critical bar's red, everything on it takes the text colour, as red on red can't be seen. */
const onCritical = (properties: Record<string, string>) => ({
  selectors: { [`${bar}${critical} &`]: properties }
});

/** At warning, or while critical winks, the alert's colour (widgets/alerts.md); on a filled warning, the text on it. */
const onWarned = { selectors: { [`${bar}${warned} &`]: { color: onAlarm(alert) } } };

/** On a filled warning, a colour mixed towards the text on it. */
const onWarningFill = (property: string, color: string) => ({
  selectors: { [`${bar}[data-state="warning"] &`]: { [property]: onAlarm(color) } }
});

/** The label, in the text colour on a critical bar. */
export const label = style([
  { color: token('bar.label'), transition: transition('color') },
  onWarned,
  onCritical({ color: token('status.critical.text') })
]);

/** Takes away the room of what a bar doesn't show: a lane, or the end labels' rows (widgets/sizing.md). */
export const without = styleVariants({
  band: { vars: { [bandLane]: '0px' } },
  ends: { vars: { [endsShown]: '0' } },
  rail: { vars: { [railLane]: '0px' } }
});

export const minimum = styleVariants({
  vertical: { vars: { [plotMinimum]: `calc(${endsShown} * 2 * ${endRow} + ${trackMinimum})` } },
  horizontal: {
    vars: { [plotMinimum]: `calc(${railLane} + ${bandLane} + ${trackMinimum} + ${endsShown} * ${endRow})` }
  }
});

/** The unit opposite the label, as on a Readout. */
export const unit = style([
  { color: token('bar.unit'), fontSize: labelFontSize, transition: transition('color') },
  onWarned,
  onCritical({ color: token('status.critical.text') })
]);

/**
 * The value, as wide as the bar for the most characters it can show, at most twice the label's size,
 * and no taller than the room the label and the plot's minimum leave.
 */
const valueLook = {
  color: token('bar.value'),
  fontFamily: fontFamily('font.numeric'),
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1,
  transition: transition('color'),

  selectors: {
    [`${bar}${warned} &`]: { color: onAlarm(alarm) },
    [`${bar}${critical} &`]: { color: token('status.critical.text') }
  }
} as const;

export const value = style({
  ...valueLook,
  fontSize: `max(0px, min(${insideWidth} / (${advance} * ${characters}), 2 * ${labelFontSize}, ${insideHeight} - 1.2 * ${labelFontSize} - 2 * ${rowGap} - ${plotMinimum}))`
});

/**
 * A horizontal bar too short for its value under the top line (`barFit`, widgets/sizing.md): the
 * value moves onto the top line, after the label and before the unit, at the label's size so the line
 * stays where it is, and the plot takes the rest of the height.
 */
export const onLine = style({
  alignItems: 'last baseline',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gridTemplateRows: `auto minmax(${plotMinimum}, 1fr)`
});

/** On a bar shorter still, lanes half as thick. */
export const thin = style({
  vars: { [laneThickness]: cells(THIN_LANE) }
});

/**
 * On a bar too short for its top line, the track alone fills the room inside its padding, however
 * little, with the top line drawn over it: no lanes, no end labels.
 */
export const single = style({
  gridTemplateRows: 'minmax(0, 1fr)'
});

globalStyle(`${single} > *`, { gridTemplateAreas: '"track track"', gridTemplateRows: 'minmax(0, 1fr)' });

export const lineValue = style({
  ...valueLook,
  alignItems: 'baseline',
  fontSize: labelFontSize
});

/** The plot under a top line that holds the value, across both its columns. */
export const acrossLine = style({
  alignSelf: 'stretch',
  gridColumn: '1 / -1'
});

/** Where the fill ends, as `ahead` and `behind`, following the fill as it slides, for the text over it. */
const inkAhead = createVar({ syntax: '<number>', inherits: true, initialValue: '0' });
const inkBehind = createVar({ syntax: '<number>', inherits: true, initialValue: '0' });

/**
 * The top line drawn over a single-line bar's track, as large as the track lets it be. Drawn twice:
 * on the track, cut away where the fill is, and inked in the widget's own colour over the fill, so
 * it reads as inverted wherever the fill passes.
 */
export const overlay = style({
  vars: { [inkAhead]: ahead, [inkBehind]: behind },
  fontSize: `min(${LABEL} * ${widgetCell}, 70cqh)`,
  paddingInline: `calc(${BAR_GAP} * ${widgetCell})`,
  transition: `${inkAhead} ${TRANSITION} ease, ${inkBehind} ${TRANSITION} ease`
});

/** The label, value and unit share the line's size; decimals and their dashes stay smaller (widgets/digits.md). */
globalStyle(`${bar} ${overlay} *:not(${fraction})`, { fontSize: 'inherit' });

export const offFill = style({
  maskImage: `linear-gradient(to right, #000 calc(${inkBehind} * 100%), transparent 0, transparent calc(${inkAhead} * 100%), #000 0)`
});

export const onFill = style({
  clipPath: `inset(0 calc((1 - ${inkAhead}) * 100%) 0 calc(${inkBehind} * 100%))`,
  color: token('surface'),
  transition: transition('color'),

  selectors: {
    [`${bar}[data-state="warning"] &`]: {
      color: `color-mix(in srgb, ${alert} ${filled}, ${token('surface')})`
    },
    [`${bar}${critical} &`]: { color: token('bar.critical') }
  }
});

/**
 * Everything over the fill takes the overlay's ink, in every state: stronger than the label's, unit's
 * and value's own colours at warning and critical (`warned`, `critical`), which would otherwise
 * colour it as the fill and hide it.
 */
globalStyle(`${bar}:is([data-state], ${warned}, ${critical}) ${overlay}${onFill} *`, { color: 'inherit' });

/** Under warning and critical, leading zeros take the value's colour, dimmed, as on a Readout (design/numbers.md). */
globalStyle(`${bar}:is([data-state="warning"], [data-state="critical"]) ${zeros}`, {
  color: 'inherit',
  opacity: 0.5
});

export const plot = styleVariants({
  vertical: {
    gridTemplateAreas: '"high high high" "rail track band" "low low low"',
    gridTemplateColumns: `${railLane} minmax(${trackMinimum}, 1fr) ${bandLane}`,
    gridTemplateRows: `auto minmax(${trackMinimum}, 1fr) auto`
  },
  horizontal: {
    gridTemplateAreas: '"rail rail" "track track" "band band" "low high"',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: `${railLane} minmax(${trackMinimum}, 1fr) ${bandLane} auto`
  }
});

export const end = style([
  { color: token('text.dim'), fontSize: endSize, lineHeight: 1, transition: transition('color') },
  onWarned,
  onCritical({ color: token('status.critical.text') })
]);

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

/**
 * The empty track, as round as `bar.track.radius`, tinted when the bar turns amber, or red while
 * critical winks: the alert's colour on the surface, never on the track's own colour, so warning
 * and critical can't mix into the same shade (widgets/bar.md). On a critical bar's red, the fill
 * takes the text colour and the track a quarter of it.
 */
export const track = style({
  backgroundColor: token('bar.track'),
  borderRadius: trackRadius,
  color: token('bar.fill'),
  transition: transition('color', 'background-color'),

  selectors: {
    [`${bar}${warned} &`]: {
      backgroundColor: `color-mix(in srgb, color-mix(in srgb, ${warningText} 25%, ${alert}) ${filled}, color-mix(in srgb, ${alert} ${token('bar.track.tint')}, ${token('surface')}))`,
      color: onAlarm(alarm)
    },
    [`${bar}${critical} &`]: {
      backgroundColor: `color-mix(in srgb, ${token('status.critical.text')} 25%, ${token('bar.critical')})`,
      color: token('status.critical.text')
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

/**
 * Where the fill can show on either side of zero: from zero to the high end (`ahead`), and from the
 * low end to zero (`behind`). Each clips its fill at zero, so a fill starts square there.
 */
export const windowPlace = {
  vertical: styleVariants({
    ahead: { bottom: `calc(${zero} * 100%)` },
    behind: { top: `calc((1 - ${zero}) * 100%)` }
  }),
  horizontal: styleVariants({
    ahead: { left: `calc(${zero} * 100%)` },
    behind: { right: `calc((1 - ${zero}) * 100%)` }
  })
};

/**
 * The fill: as long as the whole track, its leading end as round as `bar.fill.radius`, slid along
 * by `transform` so its leading end sits at the value, on the compositor; its other end lies beyond
 * zero, where its window cuts it off. A scaled fill would stretch its rounding.
 */
export const fill = style({
  backgroundColor: 'currentColor',
  borderRadius: fillRadius,
  boxShadow: glow('currentColor', token('bar.fill.glow')),
  transition: `${valueTransition('transform')}, ${transition('background-color')}`
});

export const fillPlace = {
  vertical: styleVariants({
    ahead: {
      bottom: `calc(${zero} * -100cqh)`,
      height: '100cqh',
      transform: `translateY(calc((1 - ${ahead}) * 100%))`
    },
    behind: { height: '100cqh', transform: `translateY(calc(${behind} * -100%))` }
  }),
  horizontal: styleVariants({
    ahead: {
      left: `calc(${zero} * -100cqw)`,
      transform: `translateX(calc((${ahead} - 1) * 100%))`,
      width: '100cqw'
    },
    behind: { transform: `translateX(calc(${behind} * 100%))`, width: '100cqw' }
  })
};

/**
 * A part along a lane, from `from` to `to` on the scale: the whole lane, cut down to its share with
 * rounded ends, so its rounding never stretches; a change repaints it without laying the page out.
 */
const cutAlong = (radius: string) => ({
  vertical: { clipPath: `inset(calc((1 - ${to}) * 100%) 0 calc(${from} * 100%) 0 round ${radius})` },
  horizontal: { clipPath: `inset(0 calc((1 - ${to}) * 100%) 0 calc(${from} * 100%) round ${radius})` }
});

/** The recent range, as round as `bar.range.radius`; its parts past a threshold are cut by its shape. */
export const range = styleVariants(cutAlong(rangeRadius), along => [
  along,
  {
    backgroundColor: token('bar.history'),
    transition: `${valueTransition('clip-path')}, ${transition('background-color')}`
  },
  onWarningFill('backgroundColor', token('bar.history')),
  onCritical({ backgroundColor: token('status.critical.text') })
]);

/** A threshold's part, on the band or on the recent range, as round as `bar.threshold.radius`. */
export const threshold = styleVariants(cutAlong(thresholdRadius), along => [
  along,
  { transition: `${valueTransition('clip-path')}, ${transition('background-color', 'opacity')}` }
]);

/** A threshold's colour; on a critical bar, the text colour, dimmed for warning. */
export const mark = styleVariants({
  critical: [
    { backgroundColor: token('status.critical') },
    onWarningFill('backgroundColor', token('status.critical')),
    onCritical({ backgroundColor: token('status.critical.text') })
  ],
  warning: [
    { backgroundColor: token('status.warning') },
    {
      selectors: {
        [`${bar}[data-state="warning"] &`]: {
          backgroundColor: onAlarm(token('status.warning')),
          opacity: `calc(1 - 0.5 * ${fillShare})`
        }
      }
    },
    onCritical({ backgroundColor: token('status.critical.text'), opacity: '0.5' })
  ]
});

/** How many segments the track is cut into. */
export const segments = createVar();

/** A gap between segments: none while a segment along `length` would be shorter than `MIN_SEGMENT`. */
const gapAlong = (length: string) =>
  `clamp(0px, (${length} / ${segments} - ${MIN_SEGMENT} * ${widgetCell}) * 1000, ${cutWidth})`;

const segmentMask = (direction: string, length: string) => {
  const step = `calc(${length} / ${segments})`;
  const half = `calc(${gapAlong(length)} / 2)`;

  return `repeating-linear-gradient(${direction}, transparent 0 ${half}, #000 0 calc(${step} - ${half}), transparent 0 ${step})`;
};

/**
 * The track and fill cut into one segment per thing counted (widgets/bar.md), measured against the
 * track itself (a size container), so the gaps close as the bar gets too short for them.
 */
export const segmented = styleVariants({
  vertical: { maskImage: segmentMask('to top', '100cqh') },
  horizontal: { maskImage: segmentMask('to right', '100cqw') }
});

/** Zero cut out of the track, as wide as a segment's gap, where a scale that runs below zero fills either way from. */
export const cut = styleVariants({
  vertical: {
    maskImage: `linear-gradient(to top, #000 calc(${zero} * 100% - ${cutWidth} / 2), transparent 0, transparent calc(${zero} * 100% + ${cutWidth} / 2), #000 0)`
  },
  horizontal: {
    maskImage: `linear-gradient(to right, #000 calc(${zero} * 100% - ${cutWidth} / 2), transparent 0, transparent calc(${zero} * 100% + ${cutWidth} / 2), #000 0)`
  }
});
