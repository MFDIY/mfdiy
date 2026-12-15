import type { ChangeEvent } from 'react';

import { assignInlineVars } from '@vanilla-extract/dynamic';

import { designSystem } from '../../styles/design-system.js';
import { Box } from '../Box/Box.js';
import { fieldStartButtonClass } from '../Field/fieldStyles.js';

import * as styles from './ColorSwatch.css.js';

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** A hex colour as the browser's picker takes it, `#rrggbb`: short forms spelled out, alpha left off. */
export function toPickerColor(value: string): string {
  if (!HEX.test(value)) {
    return '#000000';
  }

  const digits = value.slice(1);
  const long = digits.length <= 4 ? [...digits].map(digit => digit + digit).join('') : digits;

  return `#${long.slice(0, 6).toLowerCase()}`;
}

/** The alpha a hex colour carries, as two digits, or none. */
function alphaOf(value: string): string {
  if (!HEX.test(value)) {
    return '';
  }

  const digits = value.slice(1);

  if (digits.length === 4) {
    return digits.slice(3).repeat(2);
  }

  return digits.length === 8 ? digits.slice(6) : '';
}

const standaloneClass = designSystem({
  borderColor: { default: 'line', hover: 'line.strong', active: 'line.strong', focusWithin: 'focus' },
  borderStyle: 'solid',
  borderWidth: 'hairline',
  display: 'flex',
  height: 'control',
  width: 'full'
});

export type ColorSwatchProps = {
  /** Sits at the start of a field's box, behind a hairline, rather than in a frame of its own. */
  attached?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Names the picker for assistive technology, e.g. "Pick Background". */
  label: string;
  /** Fires with the picked colour, as `#rrggbb`, keeping the alpha the value had. */
  onChange: (value: string) => void;
  /** A hex colour (themes/values.md). Anything else shows black. */
  value: string;
};

/**
 * A square of a colour that opens the browser's colour picker (themes/theme-editor.md). The picker
 * has no alpha, so a colour with one keeps it. Fills the width it's given, at the control height,
 * unless `attached`.
 */
export function ColorSwatch({ attached = false, disabled = false, label, onChange, value }: ColorSwatchProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(`${event.target.value}${alphaOf(value)}`);
  }

  return (
    <Box className={attached ? fieldStartButtonClass : standaloneClass} padding='1x' position='relative'>
      <Box
        className={styles.fill}
        cssVariables={assignInlineVars({ [styles.color]: HEX.test(value) ? value : 'transparent' })}
        flexGrow='1'
        height='full'
      />
      <Box
        aria-label={label}
        cursor={disabled ? 'not-allowed' : 'pointer'}
        disabled={disabled}
        height='full'
        left='none'
        onChange={handleChange}
        opacity='0'
        position='absolute'
        tagName='input'
        top='none'
        type='color'
        value={toPickerColor(value)}
        width='full'
      />
    </Box>
  );
}
