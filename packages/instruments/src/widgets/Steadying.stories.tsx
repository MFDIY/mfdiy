import type { SteadyOptions } from './steady.js';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { useEffect, useState } from 'react';

import { Comparison } from '../primitives/Comparison.js';
import { Readout, type ReadoutMotionBlur } from '../primitives/Readout.js';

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

function SteadyReadout({
  motionBlur,
  options,
  value
}: {
  motionBlur: ReadoutMotionBlur;
  options: SteadyOptions;
  value: number;
}) {
  const shown = useSteadyNumber(value, options) ?? value;

  return (
    <Readout
      boxed
      characters={4}
      label='Speed'
      motionBlur={motionBlur}
      unit='m/s'
      value={formatNumber(shown, { digits: 4 })}
    />
  );
}

type Way = { motionBlur?: ReadoutMotionBlur; name: string; options: SteadyOptions };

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
        cells: values.map((value, index) => (
          <SteadyReadout
            key={columns[index]}
            motionBlur={way.motionBlur ?? 'none'}
            options={way.options}
            value={value}
          />
        ))
      }))}
      themeName={themeName}
    />
  );
}

/**
 * Steady numbers and updates per second (0018), side by side on the same live values, 20 times a
 * second like the game's feed. Every value but the simulator's jitters by up to
 * 1.6 m/s, as a real feed likely does.
 */
export default {
  title: 'Widgets/Steadying',
  tags: ['!autodocs', '!visual']
} satisfies Meta;

/** Steady numbers, up to a limit: the deadband narrows to the jitter it measures. */
export const SteadyNumbers: StoryObj = {
  render: function Render(_args, context) {
    const signals = useSignals();

    return (
      <Steadying
        columns={['Simulator', 'Speeding up slowly', 'Same, quiet']}
        themeName={String(context.globals['theme'] ?? '')}
        values={[signals.simulator, signals.speedingUp, signals.quiet]}
        ways={[
          { name: 'Off', options: {} },
          { name: 'Up to 1 m/s', options: { limit: 1 } },
          { name: 'Up to 2 m/s', options: { limit: 2 } },
          { name: 'Up to 5 m/s', options: { limit: 5 } }
        ]}
      />
    );
  }
};

/** Showing a new number at most so many times a second, while the value moves fast. */
export const UpdatesPerSecond: StoryObj = {
  render: function Render(_args, context) {
    const signals = useSignals();

    return (
      <Steadying
        columns={['Simulator', 'Speeding up, braking']}
        themeName={String(context.globals['theme'] ?? '')}
        values={[signals.simulator, signals.ramp]}
        ways={[
          { name: 'Off', options: {} },
          { name: '10 a second', options: { perSecond: 10 } },
          { name: '4 a second', options: { perSecond: 4 } },
          { name: '2 a second', options: { perSecond: 2 } }
        ]}
      />
    );
  }
};

/**
 * Temporary: motion blur on the rolling drums (0018), on steady numbers up to 2 m/s, by how far a
 * drum rolled: none for a step, most for a turn. The blur filter softens the digits every way; the
 * blurred strip fades in a copy of 0–9 blurred only vertically, drawn once at build time.
 */
export const MotionBlur: StoryObj = {
  render: function Render(_args, context) {
    const signals = useSignals();

    return (
      <Steadying
        columns={['Simulator', 'Speeding up slowly', 'Speeding up, braking']}
        themeName={String(context.globals['theme'] ?? '')}
        values={[signals.simulator, signals.speedingUp, signals.ramp]}
        ways={[
          { name: 'Drum', options: { limit: 2 } },
          { motionBlur: 'filter', name: 'Blur filter', options: { limit: 2 } },
          { motionBlur: 'strip', name: 'Blurred strip', options: { limit: 2 } }
        ]}
      />
    );
  }
};
