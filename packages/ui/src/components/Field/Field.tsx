import type { ReactNode } from 'react';

import { Field as BaseField } from '@base-ui/react/field';

import { designSystem } from '../../styles/design-system.js';
import { switchRowClass, switchThumbClass, switchTrackClass } from '../../styles/switch.js';
import { visuallyHidden } from '../../styles/visuallyHidden.css.js';
import { Box } from '../Box/Box.js';
import { Text } from '../Text/Text.js';
import { Toggletip } from '../Toggletip/Toggletip.js';

const rootClass = designSystem({ display: 'flex', flexDirection: 'column', gap: '2x' });

export type FieldProps = {
  /** The control, e.g. a `NumberField` or `Select`; Base UI's controls take the label by themselves. */
  children: ReactNode;
  /**
   * Explains the field: a hint in a toggletip by the label (design/controls.md), and the field's
   * description for assistive technology.
   */
  description?: string | undefined;
  /** Greys the field out. With `onDisabledChange`, its switch shows it's off and stays usable. */
  disabled?: boolean | undefined;
  /** Explains what's wrong with the value, under the control, in the critical colour. */
  error?: string | undefined;
  /** Keeps the label for assistive technology only, where what's around the field already names it, such as a filter under a heading. */
  hideLabel?: boolean | undefined;
  label: string;
  /** Fires with the new state when the field's switch is pressed: a switch at the end of its label row, which turns it on and off. */
  onDisabledChange?: ((disabled: boolean) => void) | undefined;
};

/**
 * A label, a control, and what explains it: a description and an error. Built on Base UI's Field
 * (ADR-0033), which ties the label and messages to the control for assistive technology. With
 * `onDisabledChange`, a switch at the end of the label row turns the field on and off, such as an
 * alert level (builder/connecting-data.md): the label names both.
 */
export function Field({
  children,
  description,
  disabled = false,
  error,
  hideLabel = false,
  label,
  onDisabledChange
}: FieldProps) {
  return (
    <BaseField.Root className={rootClass} disabled={disabled} invalid={Boolean(error)}>
      <Box alignItems='center' className={hideLabel ? visuallyHidden : undefined} display='flex' gap='1x'>
        <BaseField.Label
          render={
            <Text color={disabled && !onDisabledChange ? 'text.faint' : 'text.dim'} tagName='label' variant='label' />
          }
        >
          {label}
        </BaseField.Label>
        {description ? <Toggletip label={`About ${label}`}>{description}</Toggletip> : null}
        {onDisabledChange ? (
          <Box className={switchRowClass} display='flex' marginLeft='auto'>
            <Box
              aria-checked={!disabled}
              aria-label={label}
              className={switchTrackClass(false)}
              data-checked={disabled ? undefined : ''}
              onClick={() => onDisabledChange(!disabled)}
              role='switch'
              tagName='button'
              type='button'
            >
              <Box className={switchThumbClass} data-checked={disabled ? undefined : ''} tagName='span' />
            </Box>
          </Box>
        ) : null}
      </Box>
      {children}
      {description ? <BaseField.Description className={visuallyHidden}>{description}</BaseField.Description> : null}
      {error ? (
        <BaseField.Error match render={<Text color='status.critical' variant='body' />}>
          {error}
        </BaseField.Error>
      ) : null}
    </BaseField.Root>
  );
}
