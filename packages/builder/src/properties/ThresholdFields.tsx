import type { Merge } from './fields.js';
import type { NumberSignal, ThresholdSetting, ThresholdSettings, ThresholdSideSettings } from '@mfdiy/schema';
import type { FocusEvent } from 'react';

import { Group, NumberField, Stack } from '@mfdiy/ui/components';

import { Typing } from './fields.js';

type Side = 'high' | 'low';

type Level = 'critical' | 'warning';

type ThresholdFieldsProps = {
  /** Which input they belong to, to tell its fields apart. */
  input: string;
  merge: Merge;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  onChange: (thresholds: ThresholdSettings | undefined, merge?: string) => void;
  signal: NumberSignal;
  thresholds: ThresholdSettings | undefined;
};

const sides: readonly { side: Side; title: string }[] = [
  { side: 'high', title: 'When high' },
  { side: 'low', title: 'When low' }
];

const levels: readonly { level: Level; label: string }[] = [
  { level: 'warning', label: 'Warning' },
  { level: 'critical', label: 'Critical' }
];

/** The other level of a side's two, which a level never passes while both are on. */
const otherLevel = (level: Level): Level => (level === 'warning' ? 'critical' : 'warning');

/**
 * How far a level can go: within the signal's range and, while the other level is on, never past it,
 * so a value always warns before it turns critical. Limiting the field means no message has to
 * appear.
 */
function limits(signal: NumberSignal, side: Side, level: Level, levels: ThresholdSideSettings | undefined) {
  const other = levels?.[otherLevel(level)];
  const bound = other?.on ? other.value : undefined;
  const aboveOther = (side === 'low') === (level === 'warning');

  return aboveOther ? { min: bound ?? signal.min, max: signal.max } : { min: signal.min, max: bound ?? signal.max };
}

/**
 * Where a level starts before it was ever set: the signal's default, or a quarter (warning) or a tenth
 * (critical) of the range in from the side's end, kept on its side of the other level.
 */
function startingValue(signal: NumberSignal, side: Side, level: Level, levels: ThresholdSideSettings | undefined) {
  const range = signal.max - signal.min;
  const share = level === 'warning' ? 0.25 : 0.1;
  const value =
    signal.thresholds?.[side]?.[level] ??
    Math.round(side === 'low' ? signal.min + range * share : signal.max - range * share);
  const { max, min } = limits(signal, side, level, levels);

  return Math.min(max, Math.max(min, value));
}

/**
 * A binding's alerts (ADR-0029): when low and when high, each with a warning and a critical level
 * that are switched on and off separately, so a value can go critical without passing warning. A
 * level that's off still shows its number, greyed out, and keeps it for when it's switched back on.
 * Each is a number field, never stops dragged on a strip, which is fiddly on a phone, with Warning
 * above Critical, never beside it, as two fields with units don't fit side by side. There's no "good"
 * state.
 */
export function ThresholdFields({ input, merge, onBlur, onChange, signal, thresholds }: ThresholdFieldsProps) {
  const step = signal.max - signal.min <= 10 ? 0.1 : 1;

  function setLevel(side: Side, level: Level, setting: ThresholdSetting, mergeKey?: string) {
    onChange({ ...thresholds, [side]: { ...thresholds?.[side], [level]: setting } }, mergeKey);
  }

  return (
    <Stack spacing='5x'>
      {sides.map(({ side, title }) => {
        const sideLevels = thresholds?.[side];

        return (
          <Group key={side} title={title}>
            <Stack spacing='4x'>
              {levels.map(({ level, label }) => {
                const setting = sideLevels?.[level];
                const value = setting?.value ?? startingValue(signal, side, level, sideLevels);
                const range = limits(signal, side, level, sideLevels);

                return (
                  <Typing key={level} onBlur={onBlur}>
                    <NumberField
                      {...range}
                      disabled={setting?.on !== true}
                      label={label}
                      onChange={next => {
                        if (next !== null) {
                          setLevel(side, level, { on: true, value: next }, merge(`${input} ${side} ${level}`));
                        }
                      }}
                      onDisabledChange={off =>
                        setLevel(side, level, {
                          on: !off,
                          value: off ? value : Math.min(range.max, Math.max(range.min, value))
                        })
                      }
                      step={step}
                      unit={signal.unit}
                      value={value}
                    />
                  </Typing>
                );
              })}
            </Stack>
          </Group>
        );
      })}
    </Stack>
  );
}
