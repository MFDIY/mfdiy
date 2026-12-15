import { createVar, fallbackVar, globalStyle, style } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { zeros, zerosColor } from './Digits.css.js';
import { pressable } from './Pressable.css.js';
import { bandInk, bandInkShare, fill as traceFill } from './Trace.css.js';
import { advance, blinkFade, blinkOn, labelFontSize, outline, warningFill } from './shared.css.js';
import { bloom, cells, critical, glow, transition, warned } from './styleHelpers.js';

/** How many characters the value is sized for, so it fills the width without changing size as it changes. */
export const characters = createVar();

/**
 * The colour at warning of the value, zeros, label, unit and outline: `readout.warning`, or
 * `readout.critical` while it winks (widgets/alerts.md).
 */
const alarm = createVar();

/** How much the readout fills at warning: by `warning.fill`, and never while critical winks (widgets/alerts.md). */
const fillShare = createVar();

const filled = `calc(${fillShare} * 100%)`;

/** What turns amber at warning: the alarm's colour, or the text on it where warning fills. */
const alarmText = `color-mix(in srgb, ${token('status.warning.text')} ${filled}, ${alarm})`;

const WIDE = '(min-aspect-ratio: 3 / 1)';
const padding = cells(token('padding'));
const gap = cells(0.16);
const insideWidth = `(100cqi - 2 * ${padding} - 2 * ${outline})`;
const insideHeight = `(100cqh - 2 * ${padding} - 2 * ${outline})`;
const labelShare = '40cqi';
/** How high the top line is: the label's size at the line height it's set in. */
const headerHeight = `1.2 * ${labelFontSize}`;
/** The value's size, and so its height: the most characters it's sized for across, up to the height under the label. */
const valueSize = `min(${insideWidth} / (${advance} * ${characters}), ${insideHeight} - ${gap} - ${headerHeight})`;
/** The value's size in a wide cell, next to the label. */
const wideValueSize = `min((${insideWidth} - ${labelShare} - ${gap}) / (${advance} * ${characters}), ${insideHeight})`;

export const readout = style({
  vars: {
    [alarm]: token('readout.warning'),
    [blinkOn]: token('readout.blink.on'),
    [blinkFade]: token('readout.blink.fade'),
    [fillShare]: '0',
    [outline]: token('readout.line.width'),
    [zerosColor]: token('readout.zeros')
  },
  backgroundColor: token('surface'),
  border: `${outline} solid ${token('readout.line')}`,
  borderRadius: token('radius'),
  flexDirection: 'column',
  gap,
  padding,
  textShadow: bloom(`(1 - ${fillShare})`),
  transition: transition('background-color', 'border-color', 'box-shadow', 'text-shadow'),

  selectors: {
    [`&${warned}:not([data-boxed="false"])`]: { borderColor: alarm },
    '&[data-boxed="false"]': { backgroundColor: 'transparent', borderColor: 'transparent' },
    '&[data-state="warning"]': {
      vars: { [fillShare]: fallbackVar(warningFill, '0') },
      backgroundColor: `color-mix(in srgb, ${alarm} ${filled}, ${token('surface')})`,
      boxShadow: glow(`color-mix(in srgb, ${alarm} ${filled}, transparent)`, token('readout.glow'))
    },
    '&[data-state="warning"][data-boxed="false"]': {
      backgroundColor: `color-mix(in srgb, ${alarm} ${filled}, transparent)`,
      borderColor: `color-mix(in srgb, ${alarm} ${filled}, transparent)`
    },
    '&[data-state="critical"]': { vars: { [alarm]: token('readout.critical') } },
    [`&${critical}`]: {
      backgroundColor: token('readout.critical'),
      borderColor: token('readout.critical'),
      boxShadow: glow(token('readout.critical'), token('readout.glow')),
      textShadow: 'none'
    }
  },

  '@container': {
    [WIDE]: { alignItems: 'center', flexDirection: 'row' }
  }
});

globalStyle(`${pressable}:has(${readout})`, { vars: { [outline]: token('readout.line.width') } });

export const header = style({
  alignItems: 'center',
  fontSize: labelFontSize,
  gap: '0.6em',

  '@container': {
    [WIDE]: { alignItems: 'flex-start', flexDirection: 'column', gap: 0, maxWidth: labelShare }
  }
});

/**
 * Behind the value, filling the readout inside its margins under the top line, so the label and
 * unit stay clear of it and it never touches the edges. In a wide cell it starts after the label
 * and runs from top to bottom.
 */
export const surface = style({
  bottom: padding,
  color: token('readout.history'),
  left: padding,
  opacity: 0.85,
  position: 'absolute',
  right: padding,
  top: `calc(${padding} + ${headerHeight} + ${gap})`,
  transition: transition('color'),

  '@container': {
    [WIDE]: {
      left: `calc(${padding} + ${labelShare} + ${gap})`,
      top: padding
    }
  },

  selectors: {
    [`${readout}[data-state="warning"] &`]: {
      vars: { [bandInk]: token('status.warning.text'), [bandInkShare]: fillShare },
      color: `color-mix(in srgb, ${token('status.warning.text')} ${filled}, ${token('readout.history')})`
    },
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  }
});

/** Where warning fills, the history shows only its line there too, as on critical. */
globalStyle(`${readout}[data-state="warning"] ${surface} .${traceFill}`, {
  opacity: `calc(${token('history.fill.tint')} * (1 - ${fillShare}))`
});

/** On a critical readout's red, the whole surface takes the readout's text colour, as red on red can't be seen. */
globalStyle(`${readout}${critical} ${surface} *`, { color: 'inherit' });

/**
 * A critical readout shows only its history's line, never an area that would dim its red
 * (widgets/history.md); it fades, as a wink can.
 */
globalStyle(`${readout}${critical} ${surface} .${traceFill}`, { opacity: 0 });

export const label = style({
  color: token('readout.label'),
  transition: transition('color'),

  selectors: {
    [`${readout}${warned} &`]: { color: alarmText },
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  }
});

export const unit = style({
  color: token('readout.unit'),
  transition: transition('color'),

  selectors: {
    [`${readout}${warned} &`]: { color: alarmText },
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  }
});

export const value = style({
  color: token('readout.value'),
  flex: '0 1 auto',
  fontFamily: fontFamily('font.numeric'),
  fontSize: valueSize,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1,
  transition: transition('color'),

  selectors: {
    [`${readout}${warned} &`]: { color: alarmText },
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  },

  '@container': {
    [WIDE]: {
      flex: '1 1 0',
      fontSize: wideValueSize
    }
  }
});

/** Under warning and critical, leading zeros take the value's colour, dimmed (design/numbers.md). */
globalStyle(`${readout}:is([data-state="warning"], [data-state="critical"]) ${zeros}`, {
  color: 'inherit',
  opacity: 0.5
});
