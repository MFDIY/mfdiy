import { designSystem } from './design-system.js';
import * as styles from './switch.css.js';

/** A switch's track: square like every control (design/controls.md), dashed while it can't be used. */
export const switchTrackClass = (disabled: boolean) =>
  [
    designSystem({
      alignItems: 'center',
      appearance: 'none',
      borderWidth: 'hairline',
      cursor: disabled ? 'not-allowed' : 'default',
      display: 'flex',
      flexShrink: '0',
      height: '5x',
      outlineColor: 'focus',
      outlineOffset: 'focus',
      outlineStyle: { default: 'none', focusVisible: 'solid' },
      outlineWidth: 'focus',
      padding: 'none',
      paddingInline: '1x',
      width: '6x'
    }),
    styles.switchTrack
  ].join(' ');

/** A switch's knob, which slides across and turns white when it's on. */
export const switchThumbClass = [
  designSystem({ display: 'block', height: '4x', width: '4x' }),
  styles.switchThumb
].join(' ');

/** The row a switch lights up from on hover. */
export const switchRowClass = styles.switchRow;
