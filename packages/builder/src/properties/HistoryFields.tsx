import type { Merge } from './fields.js';
import type { Binding, History, NumberSignal } from '@mfdiy/schema';
import type { FocusEvent } from 'react';

import { historyWindows } from '@mfdiy/schema';
import { NumberField, Select, Stack, Switch } from '@mfdiy/ui/components';

import { Typing } from './fields.js';
import { historyWindowLabels } from './inputs.js';

type HistoryFieldsProps = {
  binding: Binding;
  /** Which input they belong to, to tell its fields apart. */
  input: string;
  merge: Merge;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  onChange: (binding: Binding, merge?: string) => void;
  /** Shown as a bar's recent range, which has only a window: no Fill, Top or Bottom (widgets/bar.md). */
  range?: boolean | undefined;
  signal: NumberSignal;
};

const OFF = 'off';

const items = [
  { label: 'Off', value: OFF },
  ...historyWindows.map(seconds => ({ label: historyWindowLabels[seconds], value: String(seconds) }))
];

/** A binding with its history replaced, or without one. */
function withHistory(binding: Binding, history: History | undefined): Binding {
  const { history: _replaced, ...rest } = binding;

  return history ? { ...rest, history } : rest;
}

/**
 * A number's history (widgets/history.md): Off, or how far back it goes; under the widget's value,
 * also whether its area is filled and the values at its bottom and top, which start at the signal's
 * range and are only saved once they differ, greyed out while it's off. A bar's recent range has only
 * the window.
 */
export function HistoryFields({ binding, input, merge, onBlur, onChange, range = false, signal }: HistoryFieldsProps) {
  const history = binding.history;
  const step = signal.max - signal.min <= 10 ? 0.1 : 1;
  const bottom = history?.min ?? signal.min;
  const top = history?.max ?? signal.max;

  function setEdge(edge: 'max' | 'min', value: number | null) {
    if (!history) {
      return;
    }

    const { [edge]: _replaced, ...rest } = history;
    const fallback = edge === 'min' ? signal.min : signal.max;

    onChange(
      withHistory(binding, value === null || value === fallback ? rest : { ...rest, [edge]: value }),
      merge(`${input} history ${edge}`)
    );
  }

  return (
    <Stack spacing='3x'>
      <Select
        description={
          range
            ? "Shows the value's lowest and highest over this time beside the bar, so you can see how far it has swung."
            : "Shows the value's recent history under it, so you can see where it's heading."
        }
        items={items}
        label='History'
        onChange={value => {
          const seconds = historyWindows.find(candidate => String(candidate) === value);

          onChange(withHistory(binding, seconds ? { ...history, seconds } : undefined));
        }}
        value={history ? String(history.seconds) : OFF}
      />
      {range ? null : (
        <>
          <Switch
            checked={history?.fill === true}
            description="Fills the area between the line and zero. Off, only the line shows, so an alert's colour only shows where the line reaches it: fuel doesn't show its low bands while it's full."
            disabled={!history}
            label='Fill'
            onChange={checked => {
              if (!history) {
                return;
              }

              const { fill: _replaced, ...rest } = history;

              onChange(withHistory(binding, checked ? { ...rest, fill: true } : rest));
            }}
          />
          <Typing onBlur={onBlur}>
            <NumberField
              description={`The value at the top of the history. Higher values stay at the top.${
                signal.unbounded ? ` ${signal.label} has no fixed range, so set this to what you usually see.` : ''
              }`}
              disabled={!history}
              label='Top'
              min={bottom + step}
              onChange={value => setEdge('max', value)}
              step={step}
              unit={signal.unit}
              value={top}
            />
          </Typing>
          <Typing onBlur={onBlur}>
            <NumberField
              description='The value at the bottom of the history. Lower values stay at the bottom.'
              disabled={!history}
              label='Bottom'
              max={top - step}
              onChange={value => setEdge('min', value)}
              step={step}
              unit={signal.unit}
              value={bottom}
            />
          </Typing>
        </>
      )}
    </Stack>
  );
}
