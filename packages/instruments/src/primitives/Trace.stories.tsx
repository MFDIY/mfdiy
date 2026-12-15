import type { Meta, StoryObj } from '@storybook/react-vite';

import { historyWindows, thresholdState, type HistoryWindow, type Thresholds } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useEffect, useRef, useState } from 'react';
import { expect } from 'storybook/test';

import { referenceTheme } from '../layout/referenceScreen.js';
import { root } from '../theme/root.css.js';
import { findStorybookTheme } from '../theme/storybookThemes.js';
import { HistoryTrace } from '../widgets/HistoryTrace.js';
import { formatNumber } from '../widgets/format.js';
import { HISTORY_COLUMNS, HISTORY_SECONDS, SignalHistory } from '../widgets/history.js';

import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { Readout } from './Readout.js';
import { Trace, type TracePoints } from './Trace.js';
import { mfdFrame } from './mfdFrame.js';

const TICK_MS = 50;

/** A repeatable random number generator, so the fixed stories draw the same every time. */
function seeded(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let value = Math.imul(state ^ (state >>> 15), 1 | state);

    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

type Sample = (seconds: number) => number | null;

type Signal = {
  characters: number;
  decimals?: number;
  label: string;
  max: number;
  min: number;
  /** Makes the signal's values, each one tick on from the last. */
  source: (random: () => number) => Sample;
  thresholds?: Thresholds;
  unit: string;
};

const signals = {
  speed: {
    characters: 4,
    label: 'SCM speed',
    max: 1400,
    min: 0,
    source: random => {
      let value = 700;

      return () => {
        value += (random() - 0.5) * 28;
        value = value <= 0 ? 1400 : Math.min(1400, value);

        return value;
      };
    },
    unit: 'm/s'
  },
  speedingUp: {
    characters: 3,
    label: 'Speeding up',
    max: 440,
    min: 390,
    source: random => seconds => {
      const phase = seconds % 20;

      return 400 + (phase < 10 ? phase : 20 - phase) * 3 + (random() - 0.5) * 1.6;
    },
    unit: 'm/s'
  },
  fuel: {
    characters: 3,
    label: 'Quantum fuel',
    max: 100,
    min: 0,
    source: random => seconds => 62 - (seconds % 70) * 0.8 + (random() - 0.5) * 0.4,
    thresholds: { low: { critical: 10, warning: 25 } },
    unit: '%'
  },
  temperature: {
    characters: 3,
    label: 'Cooler temp',
    max: 100,
    min: 0,
    source: random => seconds => 58 + 30 * Math.sin(seconds / 5) + (random() - 0.5) * 3,
    thresholds: { high: { critical: 85, warning: 70 } },
    unit: '°C'
  },
  gForce: {
    characters: 4,
    decimals: 1,
    label: 'G-force',
    max: 10,
    min: -5,
    source: random => seconds => 1.5 + 5.5 * Math.sin(seconds / 2.5) * Math.sin(seconds / 11) + (random() - 0.5) * 0.3,
    thresholds: { high: { critical: 8, warning: 6 }, low: { critical: -3, warning: -2 } },
    unit: 'g'
  },
  hull: {
    characters: 3,
    label: 'Hull',
    max: 100,
    min: 0,
    source: random => seconds => 100 - (seconds % 120) * 0.75 + (random() - 0.5) * 0.4,
    thresholds: { low: { critical: 30, warning: 50 } },
    unit: '%'
  },
  seated: {
    characters: 4,
    label: 'Altitude',
    max: 2000,
    min: 0,
    source: random => seconds =>
      seconds % 30 > 12 && seconds % 30 < 18 ? null : 900 + 400 * Math.sin(seconds / 4) + random() * 10,
    unit: 'm'
  }
} satisfies Record<string, Signal>;

type SignalName = keyof typeof signals;

/**
 * A history of `signal` over the last five minutes before `now`, one value a tick, like the game's
 * feed. Its clock starts five minutes on, so the time it is given never goes below zero.
 */
function recorded(signal: Signal, now: number, seed: number): { history: SignalHistory; next: Sample } {
  const history = new SignalHistory();
  const next = signal.source(seeded(seed));

  for (let time = now - HISTORY_SECONDS * 1000; time <= now; time += TICK_MS) {
    history.push(time, next(time / 1000 + HISTORY_SECONDS));
  }

  return { history, next };
}

function formatted(signal: Signal, value: number | null) {
  return value === null ? null : formatNumber(value, { decimals: signal.decimals ?? 0, locale: 'en' });
}

const FIXED_NOW = 1_000_000;

/** The last `seconds` of a signal, the same every time, as a live trace draws it, and its value at the end. */
function fixed(name: SignalName, seconds: number): { points: TracePoints; value: number | null } {
  const signal: Signal = signals[name];
  const next = signal.source(seeded(name.length));
  const history = new SignalHistory();
  let value: number | null = null;

  for (let time = FIXED_NOW - HISTORY_SECONDS * 1000; time <= FIXED_NOW; time += TICK_MS) {
    value = next(time / 1000 + HISTORY_SECONDS);
    history.push(time, value);
  }

  const to = FIXED_NOW - (seconds * 1000) / HISTORY_COLUMNS;

  return { points: history.points(to - seconds * 1000, to), value };
}

function FixedReadout({ fill = false, name, seconds }: { fill?: boolean; name: SignalName; seconds: number }) {
  const signal: Signal = signals[name];
  const { points, value } = fixed(name, seconds);

  return (
    <CornerBox>
      <Readout
        boxed
        characters={signal.characters}
        label={signal.label}
        state={thresholdState(value, signal.thresholds)}
        surface={<Trace fill={fill} max={signal.max} min={signal.min} points={points} thresholds={signal.thresholds} />}
        unit={signal.unit}
        value={formatted(signal, value)}
      />
    </CornerBox>
  );
}

const meta = {
  title: 'Primitives / Trace',
  component: Trace,
  decorators: [mfdFrame],
  argTypes: {
    fill: { control: { type: 'boolean' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    points: { control: false },
    thresholds: { control: false }
  },
  args: {
    fill: false,
    max: 100,
    min: 0,
    points: fixed('temperature', 10).points,
    thresholds: undefined
  }
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The last 10 s of a value, on its range, in the colour of its container. */
export const Default = {} satisfies Story;

const windowNames: Record<HistoryWindow, string> = { 10: '10 s', 30: '30 s', 60: '1 min', 300: '5 min' };

const stateCases: SignalName[] = ['speedingUp', 'temperature', 'fuel', 'gForce', 'hull', 'seated'];

/**
 * Under a Readout, over 10 s, 1 min and 5 min, as a line and filled: jitter on a range set to
 * 390–440 m/s; high and low thresholds colour the trace in their bands; G-force's range runs below
 * zero, so its area fills from zero; a critical Readout inks its trace in its text colour; altitude
 * has no value for a while.
 */
export const States: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      columns={stateCases.map(name => signals[name].label)}
      rows={([10, 60, 300] as const).flatMap(seconds =>
        [false, true].map(fill => ({
          name: `${windowNames[seconds]}${fill ? ', filled' : ''}`,
          cells: stateCases.map(name => <FixedReadout fill={fill} key={name} name={name} seconds={seconds} />)
        }))
      )}
      size={{ columns: 4, rows: 3 }}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

const strengths = [
  { name: 'none', opacity: '0', state: 'normal', tint: '0%', warningFill: 'off' },
  { name: 'strong', opacity: '0.8', state: 'normal', tint: '80%', warningFill: 'off' },
  { name: 'warning', opacity: '0.8', state: 'warning', tint: '80%', warningFill: 'off' },
  { name: 'warning filled', opacity: '0', state: 'warning', tint: '80%', warningFill: 'on' }
] as const;

/**
 * The area is as strong as the theme's `history.fill.tint`, at warning too, unless warning fills the
 * Readout, which leaves only the line.
 */
export const FillStrengths: Story = {
  tags: ['!autodocs', '!dev'],
  parameters: { mfdFrame: false },
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {strengths.map(({ name, state, tint, warningFill }) => (
          <Box
            className={root}
            cssVariables={referenceTheme({ ...theme?.tokens, 'history.fill.tint': tint, 'warning.fill': warningFill })}
            data-testid={name}
            key={name}
            padding='4x'
          >
            <div style={{ height: '160px', width: '220px' }}>
              <CornerBox>
                <Readout
                  boxed
                  label={name}
                  state={state}
                  surface={<Trace fill max={100} min={0} points={fixed('temperature', 60).points} />}
                  unit='°C'
                  value={formatted(signals.temperature, 64)}
                />
              </CornerBox>
            </div>
          </Box>
        ))}
      </div>
    );
  },
  play: async ({ canvas }) => {
    for (const { name, opacity } of strengths) {
      // The area is the path that isn't the line.
      const area = canvas.getByTestId(name).querySelector('g > path:not([vector-effect])');

      await expect(area && getComputedStyle(area).opacity).toBe(opacity);
    }
  }
};

const shapes = [
  { name: 'Small', height: 96, width: 120 },
  { name: 'Square', height: 160, width: 160 },
  { name: 'Tall', height: 240, width: 120 },
  { name: 'Strip', height: 64, width: 400 },
  { name: 'Large', height: 280, width: 440 }
] as const;

/**
 * The history keeps clear of the label and unit, whatever the cell's shape: exactly as high as the
 * digits, inside the Readout's margins; in a wide cell, after the label.
 */
export const CellShapes: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <Box className={root} cssVariables={referenceTheme(theme?.tokens)} padding='4x'>
        <div style={{ alignItems: 'start', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
          {shapes.map(shape => (
            <div key={shape.name} style={{ display: 'grid', gap: '4px' }}>
              <div style={{ font: '12px monospace', opacity: 0.7 }}>{shape.name}</div>
              <div style={{ height: `${shape.height}px`, width: `${shape.width}px` }}>
                <FixedReadout fill name='temperature' seconds={60} />
              </div>
            </div>
          ))}
        </div>
      </Box>
    );
  }
};

type LiveSignal = { history: SignalHistory; value: number | null };

/**
 * Live signals, each with five minutes recorded already, fed a value a tick like the game's feed.
 * Re-renders with every tick, as a widget does when its signal changes.
 */
function useLiveSignals(names: readonly SignalName[]): Record<string, LiveSignal> {
  const [live] = useState(
    () =>
      Object.fromEntries(
        names.map((name, index) => [name, { ...recorded(signals[name], performance.now(), index + 1), value: null }])
      ) as Record<string, ReturnType<typeof recorded> & { value: number | null }>
  );
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = performance.now();

      for (const entry of Object.values(live)) {
        entry.value = entry.next(now / 1000 + HISTORY_SECONDS);
        entry.history.push(now, entry.value);
      }

      setTick(tick => tick + 1);
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [live]);

  return Object.fromEntries(
    Object.entries(live).map(([name, entry]) => [name, { history: entry.history, value: entry.value }])
  );
}

type LiveReadoutProps = {
  fill?: boolean | undefined;
  live: LiveSignal | undefined;
  seconds?: number | undefined;
  signal: Signal;
  /** Without a history, to compare what one costs. */
  traceless?: boolean | undefined;
};

function LiveReadout({ fill = false, live, seconds = 10, signal, traceless = false }: LiveReadoutProps) {
  const value = live?.value ?? null;

  return (
    <CornerBox>
      <Readout
        boxed
        characters={signal.characters}
        label={signal.label}
        state={thresholdState(value, signal.thresholds)}
        surface={
          traceless || !live ? undefined : (
            <HistoryTrace
              fill={fill}
              max={signal.max}
              min={signal.min}
              recorded={live.history}
              seconds={seconds}
              thresholds={signal.thresholds}
            />
          )
        }
        unit={signal.unit}
        value={formatted(signal, value)}
      />
    </CornerBox>
  );
}

const liveCases: SignalName[] = ['speed', 'speedingUp', 'temperature', 'gForce', 'hull'];

/** Live values over each window a player can pick, as a line and filled, as they move on. */
export const Live: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: function Render(_args, context) {
    const live = useLiveSignals(liveCases);

    return (
      <Comparison
        columns={liveCases.map(name => signals[name].label)}
        rows={historyWindows.flatMap(seconds =>
          [false, true].map(fill => ({
            name: `${windowNames[seconds]}${fill ? ', filled' : ''}`,
            cells: liveCases.map(name => (
              <LiveReadout fill={fill} key={name} live={live[name]} seconds={seconds} signal={signals[name]} />
            ))
          }))
        )}
        size={{ columns: 4, rows: 3 }}
        themeName={String(context.globals['theme'] ?? '')}
      />
    );
  }
};

const MANY = 24;
const manyNames = Object.keys(signals) as SignalName[];

/** How many frames a second the browser manages. */
function useFrameRate(): number {
  const [rate, setRate] = useState(0);
  const frames = useRef(0);

  useEffect(() => {
    let frame = requestAnimationFrame(function count() {
      frames.current++;
      frame = requestAnimationFrame(count);
    });
    const timer = setInterval(() => {
      setRate(frames.current);
      frames.current = 0;
    }, 1000);

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  return rate;
}

function ManyReadouts({ themeName, traceless }: { themeName: unknown; traceless: boolean }) {
  const live = useLiveSignals(manyNames);
  const rate = useFrameRate();
  const theme = findStorybookTheme(themeName);

  return (
    <Box className={root} cssVariables={referenceTheme(theme?.tokens)} padding='4x'>
      <div style={{ font: '12px monospace', marginBottom: '8px', opacity: 0.7 }}>{rate} frames a second</div>
      <div
        style={{
          display: 'grid',
          gap: '8px',
          gridAutoRows: '96px',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))'
        }}
      >
        {Array.from({ length: MANY }, (_, index) => {
          const name = manyNames[index % manyNames.length] ?? 'speed';

          return (
            <LiveReadout
              fill
              key={index}
              live={live[name]}
              seconds={historyWindows[index % historyWindows.length]}
              signal={signals[name]}
              traceless={traceless}
            />
          );
        })}
      </div>
    </Box>
  );
}

/**
 * Load: 24 live Readouts with a history each, over every window, more than a page on a tablet
 * shows, with the browser's frames a second, to try on a phone or tablet.
 */
export const Many: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <ManyReadouts themeName={context.globals['theme']} traceless={false} />
};

/** The same 24 live Readouts without histories, to compare what the histories cost. */
export const ManyWithoutTraces: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <ManyReadouts themeName={context.globals['theme']} traceless />
};
