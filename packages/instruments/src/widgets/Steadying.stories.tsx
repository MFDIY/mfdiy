import type { SteadyOptions } from './steady.js';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { useEffect, useState } from 'react';

import { Comparison } from '../primitives/Comparison.js';
import { Readout } from '../primitives/Readout.js';

import { formatNumber } from './format.js';
import { useSteadyNumber } from './useSteadyNumber.js';

const TICK_MS = 50;
const MAX_SPEED = 1400;
const JITTER = 1.6;

type Signals = { quiet: number; ramp: number; simulator: number; speedingUp: number; time: number };

function jitter(): number {
  return (Math.random() - 0.5) * JITTER;
}

/** The bridge's simulator: a random walk of up to 1 % of the range each tick, wrapping at the bottom. */
function simulatorStep(value: number): number {
  const drifted = value + (Math.random() - 0.5) * MAX_SPEED * 0.02;

  return drifted <= 0 ? MAX_SPEED : Math.min(MAX_SPEED, drifted);
}

/** Speeding up by 3 m/s a second for 10 s, then slowing down again, with jitter scaled by `noise`. */
function speedingUp(time: number, noise = 1): number {
  const phase = (time / 1000) % 20;

  return 400 + (phase < 10 ? phase : 20 - phase) * 3 + jitter() * noise;
}

/** Up to 1200 m/s in 6 s, back down in 6 s, then holding at 300 m/s for 3 s. */
function ramp(time: number): number {
  const phase = (time / 1000) % 15;

  if (phase < 6) {
    return 300 + (phase / 6) * 900 + jitter();
  }

  if (phase < 12) {
    return 300 + ((12 - phase) / 6) * 900 + jitter();
  }

  return 300 + jitter();
}

function useSignals(): Signals {
  const [signals, setSignals] = useState<Signals>({
    quiet: 400,
    ramp: 300,
    simulator: 700,
    speedingUp: 400,
    time: 0
  });

  useEffect(() => {
    const timer = setInterval(
      () =>
        setSignals(previous => {
          const time = previous.time + TICK_MS;

          return {
            ramp: ramp(time),
            simulator: simulatorStep(previous.simulator),
            speedingUp: speedingUp(time),
            quiet: speedingUp(time, 0.2),
            time
          };
        }),
      TICK_MS
    );

    return () => clearInterval(timer);
  }, []);

  return signals;
}

function SteadyReadout({ options, value }: { options: SteadyOptions; value: number }) {
  const shown = useSteadyNumber(value, options) ?? value;

  return <Readout label='Speed' unit='m/s' value={formatNumber(shown, { digits: 4 })} />;
}

type Way = { name: string; options: SteadyOptions };

function Steadying({
  columns,
  themeName,
  values,
  ways
}: {
  columns: readonly string[];
  themeName: string;
  values: readonly number[];
  ways: readonly Way[];
}) {
  return (
    <Comparison
      cell={{ height: 88, width: 180 }}
      columns={columns}
      rows={ways.map(way => ({
        name: way.name,
        cells: values.map((value, index) => <SteadyReadout key={columns[index]} options={way.options} value={value} />)
      }))}
      themeName={themeName}
    />
  );
}

/**
 * Temporary: ways to keep a fast-changing number readable, side by side on the same live values,
 * 20 times a second like the game's feed (0018). Every value but the simulator's jitters by up to
 * 1.6 m/s, as a real feed likely does.
 */
export default {
  title: 'Widgets/Steadying',
  tags: ['!autodocs', '!visual']
} satisfies Meta;

/** Ignoring changes smaller than a width: steadier, but a wide one moves in jumps. */
export const Deadband: StoryObj = {
  render: function Render(_args, context) {
    const signals = useSignals();

    return (
      <Steadying
        columns={['Simulator', 'Speeding up slowly', 'Same, quiet']}
        themeName={String(context.globals['theme'] ?? '')}
        values={[signals.simulator, signals.speedingUp, signals.quiet]}
        ways={[
          { name: 'Off', options: {} },
          { name: '2 m/s', options: { deadband: 2 } },
          { name: '2 m/s, ratchet', options: { deadband: 2, ratchet: true } },
          { name: 'Adaptive up to 2 m/s, ratchet', options: { adaptive: true, deadband: 2, ratchet: true } },
          { name: 'Adaptive up to 5 m/s, ratchet', options: { adaptive: true, deadband: 5, ratchet: true } }
        ]}
      />
    );
  }
};

/** Showing a new number at most so many times a second, while the value moves fast. */
export const UpdateRate: StoryObj = {
  render: function Render(_args, context) {
    const signals = useSignals();

    return (
      <Steadying
        columns={['Simulator', 'Speeding up, braking']}
        themeName={String(context.globals['theme'] ?? '')}
        values={[signals.simulator, signals.ramp]}
        ways={[
          { name: 'As it comes, 20 a second', options: {} },
          { name: '10 a second', options: { interval: 100 } },
          { name: '4 a second', options: { interval: 250 } },
          { name: '2 a second', options: { interval: 500 } }
        ]}
      />
    );
  }
};
