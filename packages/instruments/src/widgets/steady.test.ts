import { describe, expect, it } from 'vitest';

import { nextSteady, steadyWakeAt, type SteadyOptions, type SteadyState } from './steady.js';

function run(values: readonly (readonly [number, number])[], options: SteadyOptions): SteadyState {
  let state: SteadyState | undefined;

  for (const [now, value] of values) {
    state = nextSteady(state, value, now, options);
  }

  if (!state) {
    throw new Error('No values');
  }

  return state;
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

  it('holds the shown number while the value stays within the deadband of it', () => {
    const options = { deadband: 2 };

    expect(
      run(
        [
          [0, 412.3],
          [50, 414.1],
          [100, 410.6]
        ],
        options
      ).shown
    ).toBe(412.3);
    expect(
      run(
        [
          [0, 412.3],
          [50, 414.4]
        ],
        options
      ).shown
    ).toBe(414.4);
  });

  it('shows a new number at most once an interval, and the latest when it comes round', () => {
    const options = { interval: 250 };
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

  it('needs no wake-up while the latest value is within the deadband', () => {
    const options = { deadband: 2, interval: 250 };
    const state = run(
      [
        [0, 10],
        [50, 11]
      ],
      options
    );

    expect(steadyWakeAt(state, options)).toBeUndefined();
  });

  it('needs no wake-up once the latest value is shown', () => {
    const options = { interval: 250 };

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
