import { createVar, globalStyle, style } from '@vanilla-extract/css';

import { fontFamily, token } from '../theme/token.js';

import { behindColor, zeros, zerosColor } from './Digits.css.js';
import { pressable } from './Pressable.css.js';
import { fill as traceFill } from './Trace.css.js';
import { advance, blinkFade, blinkOn, labelFontSize, outline } from './shared.css.js';
import { cells, critical, glow, transition, warned } from './styleHelpers.js';

/** How many characters the value is sized for, so it fills the width without changing size as it changes. */
export const characters = createVar();

/** The colour at warning of the value, zeros, label, unit and outline: `readout.warning`, or `readout.critical` while it winks (0018). */
const alarm = createVar();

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
    [outline]: token('readout.line.width'),
    [zerosColor]: token('readout.zeros')
  },
  backgroundColor: token('surface'),
  border: `${outline} solid ${token('readout.line')}`,
  borderRadius: token('radius'),
  flexDirection: 'column',
  gap,
  padding,
  transition: transition('background-color', 'border-color', 'box-shadow'),

  selectors: {
    [`&${warned}:not([data-boxed="false"])`]: { borderColor: alarm },
    '&[data-boxed="false"]': {
      vars: { [behindColor]: token('background') },
      backgroundColor: 'transparent',
      borderColor: 'transparent'
    },
    '&[data-state="critical"]': { vars: { [alarm]: token('readout.critical') } },
    [`&${critical}`]: {
      vars: { [behindColor]: token('readout.critical') },
      backgroundColor: token('readout.critical'),
      borderColor: token('readout.critical'),
      boxShadow: glow(token('readout.critical'), token('readout.glow'))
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
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  }
});

/** On a critical readout's red, the whole surface takes the readout's text colour, as red on red can't be seen. */
globalStyle(`${readout}${critical} ${surface} *`, { color: 'inherit' });

/** A critical readout shows only its history's line, never an area that would dim its red (0018); it fades, as a wink can. */
globalStyle(`${readout}${critical} ${surface} .${traceFill}`, { opacity: 0 });

export const label = style({
  color: token('readout.label'),
  transition: transition('color'),

  selectors: {
    [`${readout}${warned} &`]: { color: alarm },
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  }
});

export const unit = style({
  color: token('readout.unit'),
  transition: transition('color'),

  selectors: {
    [`${readout}${warned} &`]: { color: alarm },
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
    [`${readout}${warned} &`]: { color: alarm },
    [`${readout}${critical} &`]: { color: token('status.critical.text') }
  },

  '@container': {
    [WIDE]: {
      flex: '1 1 0',
      fontSize: wideValueSize
    }
  }
});

/** Under warning and critical, leading zeros take the value's colour, dimmed (0022). */
globalStyle(`${readout}:is([data-state="warning"], [data-state="critical"]) ${zeros}`, {
  color: 'inherit',
  opacity: 0.5
});
