import { describe, expect, it } from 'vitest';

import { nextSteady, steadyBand, steadyWakeAt, type SteadyOptions, type SteadyState } from './steady.js';

function run(values: readonly (readonly [number, number])[], options: SteadyOptions, from?: SteadyState): SteadyState {
  let state = from;

  for (const [now, value] of values) {
    state = nextSteady(state, value, now, options);
  }

  if (!state) {
    throw new Error('No values');
  }

  return state;
}

/** A value that holds at `centre`, jumping `amplitude` either side of it every 50 ms for 2 s. */
function jittering(centre: number, amplitude: number): (readonly [number, number])[] {
  return Array.from({ length: 40 }, (_, index) => [index * 50, centre + (index % 2 ? amplitude : -amplitude)] as const);
}

describe('nextSteady', () => {
  it('shows every value with nothing turned on', () => {
    expect(
      run(
        [
          [0, 10],
          [50, 10.4]
        ],
        {}
      ).shown
    ).toBe(10.4);
  });

  it('narrows the deadband to the jitter it measures, up to the limit', () => {
    const options = { limit: 5 };

    expect(steadyBand(run(jittering(400, 0.1), options), options)).toBeLessThan(1);
    expect(steadyBand(run(jittering(400, 1), options), options)).toBe(5);
  });

  it('holds the shown number while the value jitters', () => {
    const options = { limit: 2 };
    const held = run(jittering(412, 0.8), options);
    const settled = held.shown;

    expect(
      run(
        [
          [2000, 412.8],
          [2050, 411.2],
          [2100, 412.8]
        ],
        options,
        held
      ).shown
    ).toBe(settled);
  });

  it('keeps moving the way it moves by a step, and turns back only past the deadband', () => {
    const options = { limit: 2 };
    const held = run(jittering(400, 0.8), options);
    const rising = run(
      [
        [2000, held.shown + 2.1],
        [2050, held.shown + 3.2]
      ],
      options,
      held
    );

    expect(rising.shown).toBe(held.shown + 3.2);
    expect(nextSteady(rising, held.shown + 2.6, 2100, options).shown).toBe(held.shown + 3.2);
    expect(nextSteady(rising, held.shown + 1, 2100, options).shown).toBe(held.shown + 1);
  });

  it('shows a new number at most so many times a second, and the latest when it comes round', () => {
    const options = { perSecond: 4 };
    const state = run(
      [
        [0, 10],
        [50, 20],
        [100, 30]
      ],
      options
    );

    expect(state.shown).toBe(10);
    expect(steadyWakeAt(state, options)).toBe(250);
    expect(nextSteady(state, 30, 250, options).shown).toBe(30);
  });

  it('needs no wake-up once the latest value is shown', () => {
    const options = { perSecond: 4 };

    expect(
      steadyWakeAt(
        run(
          [
            [0, 10],
            [300, 20]
          ],
          options
        ),
        options
      )
    ).toBeUndefined();
  });
});
