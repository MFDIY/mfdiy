import type { Merge } from './fields.js';
import type { Binding, HistoryWindow, SignalDefinition } from '@mfdiy/schema';
import type { FocusEvent } from 'react';

import { Accordion, Bleed, Box, Button, Inline, NumberField, Stack, Text, Toggletip } from '@mfdiy/ui/components';

import { HistoryFields } from './HistoryFields.js';
import { SteadyFields } from './SteadyFields.js';
import { ThresholdFields } from './ThresholdFields.js';
import { OpensRow, Typing } from './fields.js';
import {
  alertsSummary,
  atDefaults,
  defaultBinding,
  historySummary,
  historyWindowLabels,
  steadySummary
} from './inputs.js';
import { ALERTS_SECTION, HISTORY_SECTION, STEADY_SECTION } from './tabs.js';

type InputFieldsProps = {
  binding: Binding | undefined;
  /** How the widget shows this input's history, if it can: a line, or a bar's recent range. */
  history?: 'range' | 'trace' | undefined;
  /** The history window a new binding starts with, and Reset goes back to. */
  historyDefault?: HistoryWindow | undefined;
  /** Names the input's fields apart from other inputs', for undo. */
  input: string;
  merge: Merge;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  /** Fires with the changed binding; `merge` names a run of typing. */
  onChange: (binding: Binding, merge?: string) => void;
  onPick: () => void;
  /** Fires with the section opened, or `null` when it's closed; see `section`. */
  onSectionChange: (section: string | null) => void;
  /** Whether the widget needs this input to work, so having no signal is an error. */
  required: boolean;
  /** The open section, Alerts, History or Steady numbers, kept by the editor across widgets. */
  section: string | null;
  signal: SignalDefinition | undefined;
};

/**
 * Everything about one of a widget's inputs, on its slot's tab: its signal, then for a number an
 * accordion of its alerts with Hold alert for, its history and its steady numbers and updates per
 * second, each summarised in its row so a closed one can still be read, then Reset. A slot starts
 * empty, as a widget is added without data, and an empty one the widget needs is an error, marked on
 * its tab. Reset is always there for a number, greyed out while nothing differs, so nothing shifts.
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
  onSectionChange,
  required,
  section,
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
          <Bleed horizontal='3x'>
            <Accordion
              items={[
                {
                  content: (
                    <Stack spacing='5x'>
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
                      <Typing onBlur={onBlur}>
                        <NumberField
                          description='Keeps an alert showing for this long after the value is back, instead of clearing at once. Alerts still show straight away. Useful to reduce flickering.'
                          label='Hold alert for'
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
                    </Stack>
                  ),
                  label: 'Alerts',
                  summary: alertsSummary(binding.thresholds, numeric.unit),
                  value: ALERTS_SECTION
                },
                ...(history
                  ? [
                      {
                        content: (
                          <HistoryFields
                            binding={binding}
                            input={input}
                            merge={merge}
                            onBlur={onBlur}
                            onChange={onChange}
                            range={history === 'range'}
                            signal={numeric}
                          />
                        ),
                        label: 'History',
                        summary: historySummary(binding),
                        value: HISTORY_SECTION
                      }
                    ]
                  : []),
                {
                  content: (
                    <Stack spacing='4x'>
                      <SteadyFields
                        binding={binding}
                        input={input}
                        merge={merge}
                        onBlur={onBlur}
                        onChange={onChange}
                        signal={numeric}
                      />
                      <Text color='text.dim' variant='body'>
                        Alerts use the value as it comes, so steady numbers and updates per second never delay them.
                      </Text>
                    </Stack>
                  ),
                  label: 'Steady numbers',
                  summary: steadySummary(binding, numeric.unit),
                  value: STEADY_SECTION
                }
              ]}
              onOpenChange={onSectionChange}
              open={section}
            />
          </Bleed>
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
              {`Puts this input's settings back to their defaults: ${numeric.label}'s alerts, Hold alert for off, history ${historyDefault ? `at ${historyWindowLabels[historyDefault]}` : 'off'}, and steady numbers and updates per second off. Values you set for alerts that are switched off are forgotten.`}
            </Toggletip>
          </Inline>
        </>
      ) : null}
    </Stack>
  );
}
