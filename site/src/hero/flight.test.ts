import { starCitizen } from '@mfdiy/adapter-star-citizen';
import { activeThresholds, thresholdState, type SignalState, type SignalValues } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { COMBAT_SECONDS, combatAt, FIGHT_ENDS, HITS, LOCK_SECONDS } from './combat.js';
import { demoProfile } from './demoProfile.js';
import { BOOST_SECONDS, BOOST_START, FLIGHT_SECONDS, flightAt, MANOEUVRE } from './flight.js';

const frames = (seconds: number) => Array.from({ length: seconds * 20 }, (_, frame) => frame / 20);

const widgets = demoProfile.pages.flatMap(page => page.widgets);

/** The states a widget's binding reaches over its loop, by its own alerts. */
function statesOf(widgetId: string, at: (t: number) => SignalValues, seconds: number): SignalState[] {
  const binding = widgets.find(widget => widget.id === widgetId)?.bindings?.['value'];
  const thresholds = activeThresholds(binding?.thresholds);

  return [...new Set(frames(seconds).map(t => thresholdState(at(t)[binding!.signal] ?? null, thresholds)))].sort();
}

describe.each([
  ['flight', flightAt, FLIGHT_SECONDS],
  ['fight', combatAt, COMBAT_SECONDS]
] as const)('the hero’s %s', (_name, at, seconds) => {
  it('starts again where it ended', () => {
    for (const [signal, value] of Object.entries(at(0))) {
      const end = at(seconds - 0.001)[signal];

      if (typeof value === 'number') {
        expect(Math.abs(value - Number(end)), signal).toBeLessThan(0.5);
      } else {
        expect(end, signal).toBe(value);
      }
    }
  });

  it('keeps every number in its signal’s range', () => {
    for (const t of frames(seconds)) {
      for (const [id, value] of Object.entries(at(t))) {
        const signal = starCitizen.signals.find(candidate => candidate.id === id);

        expect(signal, id).toBeDefined();

        if (signal?.kind === 'number' && typeof value === 'number') {
          expect(value, `${id} at ${t} s`).toBeGreaterThanOrEqual(signal.min);
          expect(value, `${id} at ${t} s`).toBeLessThanOrEqual(signal.max);
        }
      }
    }
  });
});

describe('the Flight page', () => {
  const speeds = frames(FLIGHT_SECONDS).map(t => Number(flightAt(t)['flight.speed']));

  it('boosts to about 670 m/s and drifts back to SCM’s 420 m/s', () => {
    expect(Math.max(...speeds)).toBeGreaterThan(660);
    expect(Math.max(...speeds)).toBeLessThan(680);
    expect(Number(flightAt(43)['flight.speed'])).toBeCloseTo(425, -1);
  });

  it('uses all of its boost in 10 s', () => {
    expect(flightAt(BOOST_START)['flight.boost']).toBe(100);
    expect(flightAt(BOOST_START + BOOST_SECONDS)['flight.boost']).toBe(0);
  });

  it('turns G-force amber for as long as it boosts, and only then', () => {
    for (const t of frames(FLIGHT_SECONDS)) {
      const g = Number(flightAt(t)['flight.g-force']);

      if (t >= BOOST_START + 0.5 && t <= BOOST_START + BOOST_SECONDS - 0.5) {
        expect(g, `${t} s`).toBeGreaterThanOrEqual(7);
      } else if (t < BOOST_START - 0.5 || t > BOOST_START + BOOST_SECONDS + 0.5) {
        expect(g, `${t} s`).toBeLessThan(7);
      }
    }
  });

  it('pushes over below −3 g suddenly, and only for a moment', () => {
    const negative = frames(FLIGHT_SECONDS).filter(t => Number(flightAt(t)['flight.g-force']) <= -3);

    expect(negative.length).toBeGreaterThan(0);
    expect(Math.min(...negative)).toBeGreaterThanOrEqual(MANOEUVRE - 0.5);
    expect(Math.max(...negative)).toBeLessThanOrEqual(MANOEUVRE + 1.2);
    expect(Number(flightAt(MANOEUVRE - 0.6)['flight.g-force'])).toBeGreaterThan(1);
  });

  it.each([
    ['speed', ['normal']],
    ['g-force', ['normal', 'warning']],
    ['boost', ['critical', 'normal']],
    ['hydrogen', ['normal']]
  ] as const)('takes %s through its alerts', (widgetId, states) => {
    expect(statesOf(widgetId, flightAt, FLIGHT_SECONDS)).toEqual(states);
  });
});

describe('the Combat page', () => {
  const fight = frames(FIGHT_ENDS).map(t => ({ t, values: combatAt(t) }));

  it('holds the hull until the rear shield is down', () => {
    const down = fight.findIndex(({ values }) => values['shields.rear'] === 0);

    expect(down).toBeGreaterThan(0);

    for (const { t, values } of fight.slice(0, down)) {
      expect(values['hull'], `${t} s`).toBe(100);
    }

    expect(Math.min(...fight.map(({ values }) => Number(values['hull'])))).toBeLessThan(25);
  });

  it('warns of each missile as it comes, before it hits', () => {
    for (const hit of HITS) {
      expect(combatAt(hit - LOCK_SECONDS + 0.1)['combat.incoming-missiles'], `${hit} s`).toBe(1);
      expect(combatAt(hit + 0.1)['combat.incoming-missiles'], `${hit} s`).toBe(0);
    }
  });

  it('spends rounds in bursts, from four digits to three, never running out', () => {
    const rounds = fight.map(({ values }) => Number(values['weapons.ammo']));

    expect(rounds.every(Number.isInteger)).toBe(true);
    expect(rounds[0]).toBeGreaterThan(999);
    expect(Math.min(...rounds)).toBeLessThan(1000);
    expect(Math.min(...rounds)).toBeGreaterThan(100);
  });

  it('fires its missiles one by one, never gaining any', () => {
    const counts = fight.map(({ values }) => Number(values['weapons.missiles']));

    expect(counts.every((count, index) => Number.isInteger(count) && count <= (counts[index - 1] ?? count))).toBe(true);
    expect(counts.at(-1)).toBeLessThan(counts[0]!);
  });

  it.each([
    ['front', ['normal', 'warning']],
    ['rear', ['critical', 'normal', 'warning']],
    ['hull', ['normal', 'warning']],
    ['cooler-1', ['normal', 'warning']],
    ['cooler-2', ['critical', 'normal', 'warning']],
    ['lock', ['critical', 'normal']]
  ] as const)('takes %s through its alerts', (widgetId, states) => {
    expect(statesOf(widgetId, combatAt, COMBAT_SECONDS)).toEqual(states);
  });
});
