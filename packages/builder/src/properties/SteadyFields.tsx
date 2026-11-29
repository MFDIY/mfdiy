import type { Merge } from './fields.js';
import type { Binding, NumberSignal } from '@mfdiy/schema';
import type { FocusEvent } from 'react';

import { NumberField, Stack, Switch } from '@mfdiy/ui/components';

import { Typing } from './fields.js';

type SteadyFieldsProps = {
  binding: Binding;
  /** Which input they belong to, to tell its fields apart. */
  input: string;
  merge: Merge;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  onChange: (binding: Binding, merge?: string) => void;
  signal: NumberSignal;
};

const STARTING_UPDATES_PER_SECOND = 4;

/** A binding without one of its settings. */
function without(binding: Binding, key: 'steadyUpTo' | 'updatesPerSecond'): Binding {
  const { [key]: _removed, ...rest } = binding;

  return rest;
}

/**
 * A number binding's steady numbers and updates per second (0018), both off until switched on.
 * Steady numbers start at the signal's own limit, or one step.
 */
export function SteadyFields({ binding, input, merge, onBlur, onChange, signal }: SteadyFieldsProps) {
  const step = signal.max - signal.min <= 10 ? 0.1 : 1;

  return (
    <Stack spacing='4x'>
      <Stack spacing='3x'>
        <Switch
          checked={binding.steadyUpTo !== undefined}
          description='Stops the last digit flickering while the value holds, and counts up or down while it moves.'
          label='Steady numbers'
          onChange={checked =>
            onChange(checked ? { ...binding, steadyUpTo: signal.steadyUpTo ?? step } : without(binding, 'steadyUpTo'))
          }
        />
        {binding.steadyUpTo !== undefined ? (
          <Typing onBlur={onBlur}>
            <NumberField
              description='The number shown is never further than this from the value. Wider steadies a jumpier signal.'
              label='Up to'
              min={step}
              onChange={value =>
                onChange(
                  value ? { ...binding, steadyUpTo: value } : without(binding, 'steadyUpTo'),
                  merge(`${input} steady`)
                )
              }
              step={step}
              unit={signal.unit}
              value={binding.steadyUpTo}
            />
          </Typing>
        ) : null}
      </Stack>
      <Stack spacing='3x'>
        <Switch
          checked={binding.updatesPerSecond !== undefined}
          description='Shows a new number at most so many times a second, always the latest.'
          label='Limit updates per second'
          onChange={checked =>
            onChange(
              checked
                ? { ...binding, updatesPerSecond: STARTING_UPDATES_PER_SECOND }
                : without(binding, 'updatesPerSecond')
            )
          }
        />
        {binding.updatesPerSecond !== undefined ? (
          <Typing onBlur={onBlur}>
            <NumberField
              label='Updates per second'
              max={20}
              min={1}
              onChange={value =>
                onChange(
                  value ? { ...binding, updatesPerSecond: value } : without(binding, 'updatesPerSecond'),
                  merge(`${input} updates`)
                )
              }
              step={1}
              value={binding.updatesPerSecond}
            />
          </Typing>
        ) : null}
      </Stack>
    </Stack>
  );
}
