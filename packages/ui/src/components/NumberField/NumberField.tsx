import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { useRef } from 'react';

import { designSystem } from '../../styles/design-system.js';
import { Box } from '../Box/Box.js';
import { Field } from '../Field/Field.js';
import { fieldBoxClass, fieldButtonClass } from '../Field/fieldStyles.js';
import { Icon } from '../Icon/Icon.js';
import { Text } from '../Text/Text.js';

/** What steps a number, as Base UI reports it, rather than typing it. */
const STEPPING = new Set(['increment-press', 'decrement-press', 'keyboard', 'wheel', 'scrub']);

function clamp(value: number, min: number | undefined, max: number | undefined): number {
  return Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, value));
}

/** Rounded to the step's decimals, so 3 + 0.1 is 3.1, not 3.1000000000000001. */
function roundToStep(value: number, step: number): number {
  const decimals = (String(step).split('.')[1] ?? '').length;

  return Number(value.toFixed(decimals));
}

const inputClass = (hasUnit: boolean) =>
  designSystem({
    backgroundColor: 'transparent',
    borderStyle: 'hidden',
    color: { default: 'text', placeholder: 'text.faint', disabled: 'text.faint' },
    cursor: { default: 'text', disabled: 'not-allowed' },
    flexGrow: '1',
    fontFamily: 'inherit',
    fontSize: 'body',
    fontWeight: 'regular',
    letterSpacing: 'none',
    lineHeight: 'body',
    minWidth: 'none',
    outlineStyle: 'none',
    paddingLeft: '3x',
    paddingRight: hasUnit ? '1x' : '3x',
    textAlign: 'right'
  });

export type NumberFieldProps = {
  /** Shows a button that empties the field while it has a value, e.g. to follow another again. */
  clearable?: boolean | undefined;
  /** Explains the field: a hint in a toggletip by the label (design/controls.md). */
  description?: string | undefined;
  /**
   * Greys the number out and stops it changing. With `onDisabledChange`, the switch in the label row
   * shows it's off and stays usable, and the number still shows, so switching it back on brings it
   * back as it was.
   */
  disabled?: boolean | undefined;
  /** Explains what's wrong with the value. Shown under the field, which turns red. */
  error?: string | undefined;
  label: string;
  max?: number | undefined;
  min?: number | undefined;
  /** Fires with the new value, or `null` when the field is emptied. */
  onChange: (value: number | null) => void;
  /** Fires with the new state when the field's switch is pressed: a switch at the end of its label row, which turns it on and off. */
  onDisabledChange?: ((disabled: boolean) => void) | undefined;
  /**
   * While the field is empty: the words it shows instead of a number, such as what it follows, and
   * the number the buttons and arrow keys step from. The unit shows again once there's a value.
   */
  placeholder?: { text: string; value: number } | undefined;
  /** How much the buttons and arrow keys change the value. Defaults to 1. */
  step?: number | undefined;
  /** What the value is counted in, shown after it, e.g. "%" or "m/s". */
  unit?: string | undefined;
  value: number | null;
};

/**
 * A labelled number with − and + buttons, built on Base UI's NumberField (ADR-0033): arrow keys step
 * it, and it stays between `min` and `max`. The number is right-aligned, next to its unit
 * (design/numbers.md). With `onDisabledChange`, a switch in its label row turns it on and off,
 * keeping its value. Empty, it can show a placeholder and step from the number it stands for;
 * clearable, a button empties it. Controlled: the page owns the value.
 */
export function NumberField({
  clearable = false,
  description,
  disabled = false,
  error,
  label,
  max,
  min,
  onChange,
  onDisabledChange,
  placeholder,
  step = 1,
  unit,
  value
}: NumberFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const empty = value === null;

  /** From empty, a step goes from the placeholder's number, not from zero. */
  function handleChange(next: number | null, reason: string) {
    if (!empty || next === null || placeholder === undefined || !STEPPING.has(reason)) {
      onChange(next);

      return;
    }

    const up = reason === 'increment-press' || (reason !== 'decrement-press' && next > (min ?? 0));

    onChange(clamp(roundToStep(placeholder.value + (up ? step : -step), step), min, max));
  }

  return (
    <Field
      description={description}
      disabled={disabled}
      error={error}
      label={label}
      onDisabledChange={onDisabledChange}
    >
      <BaseNumberField.Root
        disabled={disabled}
        max={max}
        min={min}
        onValueChange={(next, details) => handleChange(next, details.reason)}
        step={step}
        value={value}
      >
        <BaseNumberField.Group className={fieldBoxClass({ disabled, invalid: Boolean(error), open: false })}>
          <BaseNumberField.Input
            className={inputClass(Boolean(unit) && !(empty && placeholder))}
            placeholder={placeholder?.text}
            ref={inputRef}
          />
          {unit && !(empty && placeholder) ? (
            <Box alignSelf='center' paddingRight='3x'>
              <Text color={disabled ? 'text.faint' : 'text.dim'} variant='body'>
                {unit}
              </Text>
            </Box>
          ) : null}
          <BaseNumberField.Decrement aria-label='Decrease' className={fieldButtonClass}>
            <Icon name='remove' />
          </BaseNumberField.Decrement>
          <BaseNumberField.Increment aria-label='Increase' className={fieldButtonClass}>
            <Icon name='add' />
          </BaseNumberField.Increment>
          {clearable && !empty && !disabled ? (
            <Box
              aria-label='Clear'
              className={fieldButtonClass}
              onClick={() => {
                onChange(null);
                inputRef.current?.focus();
              }}
              tagName='button'
              type='button'
            >
              <Icon name='close' />
            </Box>
          ) : null}
        </BaseNumberField.Group>
      </BaseNumberField.Root>
    </Field>
  );
}
