import type { Merge } from './fields.js';
import type { Binding, NumberSignal } from '@mfdiy/schema';
import type { FocusEvent } from 'react';

import { NumberField, Stack } from '@mfdiy/ui/components';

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
 * A number binding's steady numbers and updates per second (widgets/steady-numbers.md): "Reduce
 * jitter by" and "Max updates per second", each a number with a switch in its label row, off until
 * switched on and greyed out while off. Reduce jitter by starts at the signal's own limit, or one
 * step.
 */
export function SteadyFields({ binding, input, merge, onBlur, onChange, signal }: SteadyFieldsProps) {
  const step = signal.max - signal.min <= 10 ? 0.1 : 1;
  const steadyUpTo = binding.steadyUpTo ?? signal.steadyUpTo ?? step;
  const updatesPerSecond = binding.updatesPerSecond ?? STARTING_UPDATES_PER_SECOND;

  return (
    <Stack spacing='4x'>
      <Typing onBlur={onBlur}>
        <NumberField
          description='Stops the last digit flickering while the value holds, and counts up or down while it moves: the number shown is never further than this from the value. Wider steadies a jumpier signal.'
          disabled={binding.steadyUpTo === undefined}
          label='Reduce jitter by'
          min={step}
          onChange={value => {
            if (value) {
              onChange({ ...binding, steadyUpTo: value }, merge(`${input} steady`));
            }
          }}
          onDisabledChange={off => onChange(off ? without(binding, 'steadyUpTo') : { ...binding, steadyUpTo })}
          step={step}
          unit={signal.unit}
          value={steadyUpTo}
        />
      </Typing>
      <Typing onBlur={onBlur}>
        <NumberField
          description='Shows a new number at most so many times a second, always the latest.'
          disabled={binding.updatesPerSecond === undefined}
          label='Max updates per second'
          max={20}
          min={1}
          onChange={value => {
            if (value) {
              onChange({ ...binding, updatesPerSecond: value }, merge(`${input} updates`));
            }
          }}
          onDisabledChange={off =>
            onChange(off ? without(binding, 'updatesPerSecond') : { ...binding, updatesPerSecond })
          }
          step={1}
          value={updatesPerSecond}
        />
      </Typing>
    </Stack>
  );
}
