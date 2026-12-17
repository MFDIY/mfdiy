import type { Binding, MfdDocument, ThresholdSettings } from './document.js';
import type { SignalDefinition, ThresholdLevels, Thresholds } from './signals.js';

export const signalStates = ['normal', 'warning', 'critical'] as const;

/** How much attention a value needs: none, soon (amber) or now (red). */
export type SignalState = (typeof signalStates)[number];

/** A value's state by its thresholds. A value exactly at a threshold has crossed it. */
export function thresholdState(value: unknown, thresholds: Thresholds | undefined): SignalState {
  if (typeof value !== 'number' || !thresholds) {
    return 'normal';
  }

  const { high, low } = thresholds;
  const crossed = (level: 'critical' | 'warning') =>
    (low?.[level] !== undefined && value <= low[level]) || (high?.[level] !== undefined && value >= high[level]);

  return crossed('critical') ? 'critical' : crossed('warning') ? 'warning' : 'normal';
}

const sides = ['low', 'high'] as const;

const levels = ['warning', 'critical'] as const;

/**
 * The levels of a binding's alerts that are switched on, as a widget gets them: widgets never work
 * out alerts, they're given the value's state and these levels (ADR-0029).
 */
export function activeThresholds(settings: ThresholdSettings | undefined): Thresholds | undefined {
  const active: Thresholds = {};

  for (const side of sides) {
    const on: ThresholdLevels = {};

    for (const level of levels) {
      const setting = settings?.[side]?.[level];

      if (setting?.on) {
        on[level] = setting.value;
      }
    }

    if (Object.keys(on).length > 0) {
      active[side] = on;
    }
  }

  return Object.keys(active).length > 0 ? active : undefined;
}

/** Alerts with these levels switched on, such as a signal's defaults. */
export function thresholdSettings(thresholds: Thresholds): ThresholdSettings {
  const settings: ThresholdSettings = {};

  for (const side of sides) {
    for (const level of levels) {
      const value = thresholds[side]?.[level];

      if (value !== undefined) {
        settings[side] = { ...settings[side], [level]: { on: true, value } };
      }
    }
  }

  return settings;
}

/**
 * A binding to a signal, starting from the signal's default alerts, switched on. They're copied in,
 * never looked up later, so what the panel shows is what's stored, and a later change to the defaults
 * never changes a profile.
 */
export function bindingFor(signal: SignalDefinition): Binding {
  return signal.kind === 'number' && signal.thresholds
    ? { signal: signal.id, thresholds: thresholdSettings(signal.thresholds) }
    : { signal: signal.id };
}

/** Gives every binding without thresholds its signal's defaults, e.g. for hand-written documents. */
export function withDefaultThresholds(document: MfdDocument, signals: readonly SignalDefinition[]): MfdDocument {
  return {
    ...document,
    pages: document.pages.map(page => ({
      ...page,
      widgets: page.widgets.map(widget => ({
        ...widget,
        ...(widget.bindings
          ? {
              bindings: Object.fromEntries(
                Object.entries(widget.bindings).map(([input, binding]) => {
                  const signal = signals.find(candidate => candidate.id === binding.signal);

                  return [input, binding.thresholds || !signal ? binding : { ...binding, ...bindingFor(signal) }];
                })
              )
            }
          : {})
      }))
    }))
  };
}
