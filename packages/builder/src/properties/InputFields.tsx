import type { Merge } from './fields.js';
import type { Binding, HistoryWindow, SignalDefinition } from '@mfdiy/schema';
import type { FocusEvent } from 'react';

import { Box, Button, Inline, NumberField, Stack, Text, Toggletip } from '@mfdiy/ui/components';

import { HistoryFields } from './HistoryFields.js';
import { SteadyFields } from './SteadyFields.js';
import { ThresholdFields } from './ThresholdFields.js';
import { OpensRow, Typing } from './fields.js';
import { atDefaults, defaultBinding } from './inputs.js';

type InputFieldsProps = {
  binding: Binding | undefined;
  /** How the widget shows this input's history, if it can (0018): a line, or a bar's recent range. */
  history?: 'range' | 'trace' | undefined;
  /** The history window a new binding starts with, and Reset goes back to (0018). */
  historyDefault?: HistoryWindow | undefined;
  /** Names the input's fields apart from other inputs', for undo. */
  input: string;
  merge: Merge;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  /** Fires with the changed binding; `merge` names a run of typing (0023). */
  onChange: (binding: Binding, merge?: string) => void;
  onPick: () => void;
  /** Whether the widget needs this input to work, so having no signal is an error. */
  required: boolean;
  signal: SignalDefinition | undefined;
};

/**
 * Everything about one of a widget's inputs (0023): its signal, steady numbers, updates per second and
 * history (0018), thresholds, Hold state for and Reset.
 */
export function InputFields({
  binding,
  history,
  historyDefault,
  input,
  merge,
  onBlur,
  onChange,
  onPick,
  required,
  signal
}: InputFieldsProps) {
  const numeric = binding && signal?.kind === 'number' ? signal : undefined;

  return (
    <Stack spacing='4x'>
      <OpensRow
        empty='Not connected'
        label='Signal'
        onOpen={onPick}
        required={required}
        value={signal?.label ?? binding?.signal}
      />
      {binding && numeric ? (
        <>
          <SteadyFields
            binding={binding}
            input={input}
            merge={merge}
            onBlur={onBlur}
            onChange={onChange}
            signal={numeric}
          />
          {history ? (
            <HistoryFields
              binding={binding}
              input={input}
              merge={merge}
              onBlur={onBlur}
              onChange={onChange}
              range={history === 'range'}
              signal={numeric}
            />
          ) : null}
          <ThresholdFields
            input={input}
            merge={merge}
            onBlur={onBlur}
            onChange={(thresholds, mergeKey) => {
              const { thresholds: _replaced, ...rest } = binding;

              onChange(thresholds ? { ...rest, thresholds } : rest, mergeKey);
            }}
            signal={numeric}
            thresholds={binding.thresholds}
          />
          {binding.steadyUpTo || binding.updatesPerSecond ? (
            <Text color='text.dim' variant='body'>
              Warnings use the value as it comes, so steady numbers and updates per second never delay them.
            </Text>
          ) : null}
          <Typing onBlur={onBlur}>
            <NumberField
              description='Keeps a warning showing for this long after the value is back, instead of clearing at once. Warnings still show straight away. Useful to reduce flickering.'
              label='Hold state for'
              max={60}
              min={0}
              onChange={value => {
                const { holdSeconds: _replaced, ...rest } = binding;

                onChange(value ? { ...rest, holdSeconds: value } : rest, merge(`${input} hold`));
              }}
              step={0.5}
              unit='s'
              value={binding.holdSeconds ?? 0}
            />
          </Typing>
          <Inline alignItems='center' spacing='1x'>
            <Box>
              <Button
                disabled={atDefaults(binding, numeric, historyDefault)}
                icon='undo'
                onClick={() => onChange(defaultBinding(numeric, historyDefault))}
              >
                Reset
              </Button>
            </Box>
            <Toggletip label='About Reset'>
              {`Puts this input's settings back to their defaults: steady numbers and updates per second off, history ${historyDefault ? `at ${historyDefault} s` : 'off'}, ${numeric.label}'s thresholds, and Hold state for.`}
            </Toggletip>
          </Inline>
        </>
      ) : null}
    </Stack>
  );
}
