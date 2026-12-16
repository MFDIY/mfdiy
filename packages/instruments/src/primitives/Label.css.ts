import { globalStyle, style } from '@vanilla-extract/css';

import { token } from '../theme/token.js';

import { legendFramePadding } from './Legend.css.js';
import { pressable } from './Pressable.css.js';
import { outline } from './shared.css.js';
import { bloom } from './styleHelpers.js';

/**
 * Bare; in a Light's box when it can be pressed, so it sits among Lights as one more key.
 *
 * Not a faint fill, which looks heavier than a lit Light, nor bare text with only the press corners,
 * which reads as less pressable.
 */
export const label = style({
  vars: { [outline]: token('label.key.line.width') },
  border: `${outline} solid transparent`,
  borderRadius: token('radius'),
  color: token('label.text'),
  padding: legendFramePadding,
  textShadow: bloom(),

  selectors: {
    [`${pressable} &`]: {
      backgroundColor: token('label.key.surface'),
      borderColor: token('label.key.line'),
      color: token('label.key.text')
    }
  }
});

globalStyle(`${pressable}:has(${label})`, { vars: { [outline]: token('label.key.line.width') } });
