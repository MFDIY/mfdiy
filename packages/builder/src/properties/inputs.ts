import type { Binding, HistoryWindow, SignalDefinition, ThresholdSettings } from '@mfdiy/schema';

import { bindingFor } from '@mfdiy/schema';

const sides = ['low', 'high'] as const;

const levels = ['warning', 'critical'] as const;

/** Each level's switch and value, in one order, to compare two sets of alerts. */
const settingsOf = (thresholds: ThresholdSettings | undefined) =>
  sides.flatMap(side =>
    levels.map(level => {
      const setting = thresholds?.[side]?.[level];

      return setting ? `${setting.on} ${setting.value}` : '';
    })
  );

/** Units written right after the number; any other unit follows a space, e.g. "25%" but "2 m/s". */
const attachedUnits = new Set(['%', '°']);

/** A number with its unit, if any, e.g. "25%" or "2 m/s". */
export const withUnit = (value: number | string, unit: string | undefined): string =>
  unit ? `${value}${attachedUnits.has(unit) ? '' : ' '}${unit}` : String(value);

/** How far back a history goes, as the History field says it (widgets/history.md). */
export const historyWindowLabels: Record<HistoryWindow, string> = {
  10: '10 s',
  30: '30 s',
  60: '1 min',
  300: '5 min'
};

/**
 * A new binding to a signal: its signal's default alerts (builder/connecting-data.md), and the
 * history window its input starts with, such as a Bar's 10 s (widgets/history.md).
 */
export function defaultBinding(signal: SignalDefinition, historyDefault?: HistoryWindow): Binding {
  const binding = bindingFor(signal);

  return historyDefault && signal.kind === 'number' ? { ...binding, history: { seconds: historyDefault } } : binding;
}

/** Whether an input's settings are its defaults, so Reset has nothing to do. */
export function atDefaults(binding: Binding, signal: SignalDefinition, historyDefault?: HistoryWindow): boolean {
  const defaults = defaultBinding(signal, historyDefault);
  const ours = settingsOf(binding.thresholds);
  const history = binding.history;

  return (
    (history
      ? history.seconds === defaults.history?.seconds &&
        !history.fill &&
        history.min === undefined &&
        history.max === undefined
      : !defaults.history) &&
    !binding.holdSeconds &&
    !binding.steadyUpTo &&
    !binding.updatesPerSecond &&
    settingsOf(defaults.thresholds).every((setting, index) => setting === ours[index])
  );
}

/**
 * A binding's alerts at a glance, high first, e.g. "Low 25 / 10%", with a dash for a level that's off
 * (builder/connecting-data.md).
 */
export function alertsSummary(thresholds: ThresholdSettings | undefined, unit: string | undefined): string {
  const parts = (['high', 'low'] as const).flatMap(side => {
    const shown = levels.map(level => {
      const setting = thresholds?.[side]?.[level];

      return setting?.on ? String(setting.value) : undefined;
    });

    return shown.some(value => value !== undefined)
      ? [`${side === 'low' ? 'Low' : 'High'} ${withUnit(shown.map(value => value ?? '–').join(' / '), unit)}`]
      : [];
  });

  return parts.length > 0 ? parts.join(' · ') : 'Off';
}

/** A binding's history at a glance: Off, or how far back it goes (builder/connecting-data.md). */
export function historySummary(binding: Binding): string {
  return binding.history ? historyWindowLabels[binding.history.seconds] : 'Off';
}

/** A binding's steady numbers and updates per second at a glance, e.g. "2 m/s · 4/s" (builder/connecting-data.md). */
export function steadySummary(binding: Binding, unit: string | undefined): string {
  const parts = [
    binding.steadyUpTo === undefined ? undefined : withUnit(binding.steadyUpTo, unit),
    binding.updatesPerSecond === undefined ? undefined : `${binding.updatesPerSecond}/s`
  ].filter(part => part !== undefined);

  return parts.length > 0 ? parts.join(' · ') : 'Off';
}
