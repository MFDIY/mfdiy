import type { NumberSignal, ThresholdSettings } from '@mfdiy/schema';

import { describe, expect, it } from 'vitest';

import { alertsSummary, atDefaults, defaultBinding, historySummary, steadySummary } from './inputs.js';

const fuel: NumberSignal = {
  id: 'fuel',
  label: 'Hydrogen fuel',
  group: 'Fuel',
  kind: 'number',
  min: 0,
  max: 100,
  unit: '%',
  thresholds: { low: { warning: 25, critical: 10 } }
};

const fuelAlerts: ThresholdSettings = {
  low: { warning: { on: true, value: 25 }, critical: { on: true, value: 10 } }
};

describe('atDefaults', () => {
  it('compares levels, whatever order they were written in', () => {
    expect(
      atDefaults(
        {
          signal: 'fuel',
          thresholds: { low: { critical: { on: true, value: 10 }, warning: { on: true, value: 25 } } }
        },
        fuel
      )
    ).toBe(true);
  });

  it('notices a changed level, a level switched off, or a hold', () => {
    expect(
      atDefaults({ signal: 'fuel', thresholds: { low: { ...fuelAlerts.low, warning: { on: true, value: 30 } } } }, fuel)
    ).toBe(false);
    expect(
      atDefaults(
        { signal: 'fuel', thresholds: { low: { ...fuelAlerts.low, warning: { on: false, value: 25 } } } },
        fuel
      )
    ).toBe(false);
    expect(atDefaults({ signal: 'fuel', thresholds: fuelAlerts, holdSeconds: 1 }, fuel)).toBe(false);
    expect(atDefaults({ signal: 'fuel' }, fuel)).toBe(false);
  });

  it('notices a value kept for a level that is off', () => {
    expect(
      atDefaults({ signal: 'fuel', thresholds: { ...fuelAlerts, high: { warning: { on: false, value: 90 } } } }, fuel)
    ).toBe(false);
  });
});

describe('defaultBinding', () => {
  it("starts from the signal's alerts, switched on, with the input's history window if it has one", () => {
    expect(defaultBinding(fuel)).toEqual({ signal: 'fuel', thresholds: fuelAlerts });
    expect(defaultBinding(fuel, 10)).toEqual({ signal: 'fuel', thresholds: fuelAlerts, history: { seconds: 10 } });
  });

  it('is at its defaults, and a different window or none is not', () => {
    expect(atDefaults(defaultBinding(fuel, 10), fuel, 10)).toBe(true);
    expect(atDefaults({ signal: 'fuel', thresholds: fuelAlerts }, fuel, 10)).toBe(false);
    expect(atDefaults({ signal: 'fuel', thresholds: fuelAlerts, history: { seconds: 30 } }, fuel, 10)).toBe(false);
    expect(atDefaults(defaultBinding(fuel, 10), fuel)).toBe(false);
  });
});

describe('summaries', () => {
  it('shows the levels that are on, with a dash for one that is off', () => {
    expect(alertsSummary(fuelAlerts, '%')).toBe('Low 25 / 10%');
    expect(alertsSummary({ low: { ...fuelAlerts.low, warning: { on: false, value: 25 } } }, '%')).toBe('Low – / 10%');
    expect(
      alertsSummary({ high: { warning: { on: true, value: 7 } }, low: { critical: { on: true, value: -5 } } }, 'g')
    ).toBe('High 7 / – g · Low – / -5 g');
    expect(alertsSummary({ low: { warning: { on: false, value: 25 } } }, '%')).toBe('Off');
  });

  it('writes % right after the number, and other units after a space', () => {
    expect(steadySummary({ signal: 'fuel', steadyUpTo: 1 }, '%')).toBe('1%');
    expect(steadySummary({ signal: 'fuel', steadyUpTo: 1, updatesPerSecond: 4 }, '%')).toBe('1% · 4/s');
  });

  it('names the history window and the steadying', () => {
    expect(historySummary({ signal: 'fuel' })).toBe('Off');
    expect(historySummary({ signal: 'fuel', history: { seconds: 60 } })).toBe('1 min');
    expect(steadySummary({ signal: 'speed' }, 'm/s')).toBe('Off');
    expect(steadySummary({ signal: 'speed', steadyUpTo: 2, updatesPerSecond: 4 }, 'm/s')).toBe('2 m/s · 4/s');
  });
});
