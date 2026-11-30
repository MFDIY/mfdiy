import type { Binding, HistoryWindow, SignalDefinition, Thresholds } from '@mfdiy/schema';

import { bindingFor } from '@mfdiy/schema';

const levelsOf = (thresholds: Thresholds | undefined) =>
  (['low', 'high'] as const).flatMap(side => [thresholds?.[side]?.warning, thresholds?.[side]?.critical]);

/**
 * A new binding to a signal: its signal's default thresholds (0023), and the history window its input
 * starts with, such as a Bar's 10 s (0018).
 */
export function defaultBinding(signal: SignalDefinition, historyDefault?: HistoryWindow): Binding {
  const binding = bindingFor(signal);

  return historyDefault && signal.kind === 'number' ? { ...binding, history: { seconds: historyDefault } } : binding;
}

/** Whether an input's settings are its defaults, so Reset has nothing to do. */
export function atDefaults(binding: Binding, signal: SignalDefinition, historyDefault?: HistoryWindow): boolean {
  const defaults = defaultBinding(signal, historyDefault);
  const ours = levelsOf(binding.thresholds);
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
    levelsOf(defaults.thresholds).every((level, index) => level === ours[index])
  );
}

/** What an input shows, at a glance: its signal and thresholds, e.g. "Hydrogen fuel · low 25 / 10 %". */
export function inputSummary(binding: Binding | undefined, signal: SignalDefinition | undefined): string {
  if (!binding) {
    return 'Not connected';
  }

  const unit = signal?.kind === 'number' && signal.unit ? ` ${signal.unit}` : '';
  const sides = (['low', 'high'] as const).flatMap(side => {
    const levels = binding.thresholds?.[side];

    if (!levels) {
      return [];
    }

    const values = [levels.warning, levels.critical].filter(value => value !== undefined).join(' / ');

    return values ? [`${side} ${values}${unit}`] : [];
  });

  return [signal?.label ?? binding.signal, ...sides].join(' · ');
}
