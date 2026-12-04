import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { activeThresholds, thresholdState, type SignalState } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { demoProfile } from './demoProfile.js';
import { FLIGHT_SECONDS, flightAt } from './flight.js';

const moments = Array.from({ length: FLIGHT_SECONDS * 20 }, (_, frame) => frame / 20);

/** The states a widget's binding reaches over the whole flight, by its own alerts. */
function statesOf(widgetId: string): Set<SignalState> {
  const binding = demoProfile.pages[0]!.widgets.find(widget => widget.id === widgetId)?.bindings?.['value'];
  const thresholds = activeThresholds(binding?.thresholds);

  return new Set(moments.map(t => thresholdState(flightAt(t)[binding!.signal] ?? null, thresholds)));
}

describe('the hero’s flight', () => {
  it('starts again where it ended', () => {
    for (const [signal, value] of Object.entries(flightAt(0))) {
      const end = flightAt(FLIGHT_SECONDS - 0.001)[signal];

      if (typeof value === 'number') {
        expect(Math.abs(value - Number(end)), signal).toBeLessThan(0.5);
      } else {
        expect(end, signal).toBe(value);
      }
    }
  });

  it('keeps every number in its signal’s range', () => {
    for (const t of moments) {
      for (const [id, value] of Object.entries(flightAt(t))) {
        const signal = starCitizen.signals.find(candidate => candidate.id === id);

        expect(signal, id).toBeDefined();

        if (signal?.kind === 'number' && typeof value === 'number') {
          expect(value, `${id} at ${t} s`).toBeGreaterThanOrEqual(signal.min);
          expect(value, `${id} at ${t} s`).toBeLessThanOrEqual(signal.max);
        }
      }
    }
  });

  it.each([
    ['quantum', ['normal', 'warning', 'critical']],
    ['shield', ['normal', 'warning']],
    ['g-force', ['normal', 'warning']]
  ] as const)('takes %s through its alerts', (widgetId, states) => {
    expect([...statesOf(widgetId)].sort()).toEqual([...states].sort());
  });
});
