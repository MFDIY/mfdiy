import { scaleNames, scaleSteps } from '@mfdiy/schema';
import { style, styleVariants } from '@vanilla-extract/css';

import { baselineDepth } from '../primitives/shared.css.js';
import { FRACTION_SCALE } from '../primitives/sizes.js';
import { glow } from '../primitives/styleHelpers.js';

import { fontFamily, token } from './token.js';

/** The scales a preview shows, a row of swatches each: the whole palette (themes/choosing-a-theme.md). */
export const previewScales = scaleNames;

export const previewSteps = scaleSteps;

type Swatch = `${(typeof previewScales)[number]}.${(typeof previewSteps)[number]}`;

const unit = (units: number) => `${units}cqmin`;

/** The cell of the screen a preview stands for: a third of its height, so its name is a label's size. */
export const PREVIEW_CELL = unit(100 / 3);

/** Sized by whatever holds it, at the proportions of a card; everything inside scales with it. */
export const preview = style({
  aspectRatio: '16 / 10',
  backgroundColor: token('background'),
  containerType: 'size'
});

export const sheet = style({
  gap: unit(4),
  gridTemplateRows: 'minmax(0, 1fr) auto',
  padding: unit(6)
});

/** The box beside the lights, and the lights stacked to fill its height. */
export const top = style({
  gap: unit(4),
  gridTemplateColumns: `minmax(0, 1fr) ${unit(28)}`
});

/** A widget's box, as a boxed Readout's: the theme's surface, outline and roundness, which its text is meant for. */
export const box = style({
  backgroundColor: token('surface'),
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  gap: unit(3),
  gridTemplateRows: 'auto minmax(0, 1fr) auto',
  padding: unit(4)
});

export const name = style({
  color: token('readout.label'),
  fontFamily: fontFamily('font.text'),
  fontSize: unit(11),
  letterSpacing: token('label.tracking'),
  lineHeight: 1.2,
  textTransform: token('label.case') as 'uppercase'
});

export const lights = style({
  gap: unit(3),
  gridTemplateRows: 'repeat(3, minmax(0, 1fr))'
});

/**
 * A Light's lens: off, its legend tinted in; lit, a rim and legend in `light.on`; critical, filled
 * red (widgets/light.md).
 */
export const light = style({
  backgroundColor: token('light.off.surface'),
  border: `${token('border.width')} solid ${token('line')}`,
  borderRadius: token('radius'),
  color: `color-mix(in oklch, ${token('light.on')} ${token('light.off.tint')}, ${token('light.off.text')})`,
  fontFamily: fontFamily('font.text'),
  fontSize: unit(8),
  letterSpacing: token('label.tracking'),
  textTransform: token('label.case') as 'uppercase',

  selectors: {
    '&[data-lit]': {
      borderColor: token('light.on'),
      boxShadow: `${glow(token('light.on'), token('light.glow'))}, inset ${glow(token('light.on'), token('light.glow'))}, inset 0 0 0 max(0px, calc(${token('light.rim.width')} - ${token('border.width')})) ${token('light.on')}`,
      color: token('light.on.text'),
      textShadow: `0 0 ${token('light.glow')} ${token('light.on')}`
    },
    '&[data-critical]': {
      backgroundColor: token('light.critical'),
      borderColor: token('light.critical'),
      boxShadow: glow(token('light.critical'), token('light.critical.glow')),
      color: token('light.critical.text')
    }
  }
});

const SPECIMEN_LINE_HEIGHT = 0.8;

const specimen = {
  color: token('text'),
  fontSize: unit(28),
  lineHeight: SPECIMEN_LINE_HEIGHT
};

export const words = style({ ...specimen, fontFamily: fontFamily('font.text') });

export const digits = style({
  ...specimen,
  color: token('readout.value'),
  fontFamily: fontFamily('font.numeric'),
  fontVariantNumeric: 'tabular-nums'
});

/** A leading zero, as a Readout draws it (`readout.zeros`). */
export const zeros = style({ color: token('readout.zeros') });

/**
 * A decimal, as a Readout draws it (widgets/digits.md): smaller, by `FRACTION_SCALE`, on the whole
 * digits' baseline, lifted as `Digits` lifts it, less the half-leading the specimen's tighter lines
 * take off.
 */
export const fraction = style({
  fontSize: `${FRACTION_SCALE}em`,
  transform: `translateY(calc(-1 * (1 / ${FRACTION_SCALE} - 1) * (${baselineDepth} - ${(1 - SPECIMEN_LINE_HEIGHT) / 2}) * 1em))`
});

export const track = style({
  backgroundColor: token('bar.track'),
  borderRadius: token('radius'),
  height: unit(5)
});

export const fill = style({
  backgroundColor: token('bar.value'),
  borderRadius: token('radius'),
  width: '67%'
});

export const scales = style({ gap: unit(1.5) });

export const scale = style({
  gap: unit(1.5),
  gridTemplateColumns: `repeat(${previewSteps.length}, minmax(0, 1fr))`,
  height: unit(4)
});

export const swatch = styleVariants(
  Object.fromEntries(
    previewScales.flatMap(scaleName =>
      previewSteps.map(step => [`${scaleName}.${step}`, { backgroundColor: token(`${scaleName}.${step}`) }])
    )
  ) as Record<Swatch, { backgroundColor: string }>,
  colour => [{ borderRadius: token('radius') }, colour]
);
