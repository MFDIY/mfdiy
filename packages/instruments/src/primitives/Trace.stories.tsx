import type { Meta, StoryObj } from '@storybook/react-vite';

import { thresholdState, type Thresholds } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { memo, useEffect, useRef, useState } from 'react';

import { applyTokens } from '../theme/applyTokens.js';
import { root } from '../theme/root.css.js';
import { builtInThemes } from '../theme/themes.js';
import { formatNumber } from '../widgets/format.js';
import { HISTORY_SECONDS, SignalHistory, traceMethods, type TraceMethod } from '../widgets/history.js';
import { useTrace } from '../widgets/useTrace.js';

import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { Readout } from './Readout.js';
import {
  Trace,
  traceAppearances,
  traceThresholdLooks,
  type TraceAppearance,
  type TracePoints,
  type TraceThresholdLook
} from './Trace.js';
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
 * A history of `signal` over the last five minutes before `now`, one value a tick, like the game's feed.
 * Its clock starts five minutes on, so the time it is given never goes below zero.
 */
function recorded(signal: Signal, now: number, seed: number): { history: SignalHistory; next: Sample } {
  const history = new SignalHistory();
  const next = signal.source(seeded(seed));

  for (let time = now - HISTORY_SECONDS * 1000; time <= now; time += TICK_MS) {
    history.push(time, next(time / 1000 + HISTORY_SECONDS));
  }

  return { history, next };
}

function lastValue(points: TracePoints): number | null {
  const value = points.value.at(-1) ?? Number.NaN;

  return Number.isNaN(value) ? null : value;
}

type TraceReadoutProps = {
  appearance?: TraceAppearance | undefined;
  points: TracePoints;
  signal: Signal;
  thresholdLook?: TraceThresholdLook | undefined;
};

function TraceReadout({ appearance, points, signal, thresholdLook }: TraceReadoutProps) {
  const value = lastValue(points);

  return (
    <CornerBox>
      <Readout
        boxed
        characters={signal.characters}
        label={signal.label}
        state={thresholdState(value, signal.thresholds)}
        surface={
          <Trace
            appearance={appearance}
            max={signal.max}
            min={signal.min}
            points={points}
            thresholdLook={thresholdLook}
            thresholds={signal.thresholds}
          />
        }
        unit={signal.unit}
        value={value === null ? null : formatNumber(value, { decimals: signal.decimals ?? 0, locale: 'en' })}
      />
    </CornerBox>
  );
}

const FIXED_NOW = 1_000_000;

/** The last 10 s of a signal, every value as it came, the same every time. */
function fixedPoints(name: SignalName): TracePoints {
  const { history } = recorded(signals[name], FIXED_NOW, name.length);

  return history.points(FIXED_NOW - 10_000, FIXED_NOW);
}

const meta = {
  title: 'Primitives / Trace',
  component: Trace,
  decorators: [mfdFrame],
  argTypes: {
    appearance: { control: 'select', options: traceAppearances },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    points: { control: false },
    thresholdLook: { control: 'select', options: traceThresholdLooks },
    thresholds: { control: false }
  },
  args: {
    appearance: undefined,
    max: 100,
    min: 0,
    points: fixedPoints('temperature'),
    thresholdLook: undefined,
    thresholds: undefined
  }
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The last 10 s of a value, on its range, in the colour of its container. */
export const Default = {} satisfies Story;

const lookCases: SignalName[] = ['speed', 'speedingUp', 'temperature', 'seated'];

/**
 * How the history could be drawn under a readout's number, over the last 10 s on the signal's range
 * (speeding up on a range set to 390–440 m/s, so its jitter shows). Altitude has no value for a while.
 */
export const Looks: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 110, width: 190 }}
      columns={lookCases.map(name => signals[name].label)}
      rows={traceAppearances.map(appearance => ({
        name: appearance,
        cells: lookCases.map(name => (
          <TraceReadout appearance={appearance} key={name} points={fixedPoints(name)} signal={signals[name]} />
        ))
      }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

const thresholdCases: SignalName[] = ['fuel', 'temperature', 'gForce'];

/** Ways to show the binding's thresholds on the trace, as a line and as an area. */
export const ThresholdLooks: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 110, width: 190 }}
      columns={thresholdCases.flatMap(name => [`${signals[name].label}, line`, `${signals[name].label}, area`])}
      rows={traceThresholdLooks.map(thresholdLook => ({
        name: thresholdLook,
        cells: thresholdCases.flatMap(name =>
          (['line', 'area'] as const).map(appearance => (
            <TraceReadout
              appearance={appearance}
              key={`${name}-${appearance}`}
              points={fixedPoints(name)}
              signal={signals[name]}
              thresholdLook={thresholdLook}
            />
          ))
        )
      }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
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

type LiveTraceProps = {
  appearance?: TraceAppearance | undefined;
  history: SignalHistory | undefined;
  method?: TraceMethod | undefined;
  seconds: number;
  signal: Signal;
  thresholdLook?: TraceThresholdLook | undefined;
};

/** A trace that redraws on the shared clock, apart from the readout around it, which redraws when its value changes. */
const LiveTrace = memo(function LiveTrace({
  appearance,
  history,
  method,
  seconds,
  signal,
  thresholdLook
}: LiveTraceProps) {
  const points = useTrace(history, seconds, method);

  return points ? (
    <Trace
      appearance={appearance}
      max={signal.max}
      min={signal.min}
      points={points}
      thresholdLook={thresholdLook}
      thresholds={signal.thresholds}
    />
  ) : null;
});

type LiveReadoutProps = Omit<LiveTraceProps, 'history' | 'seconds'> & {
  live: LiveSignal | undefined;
  seconds?: number | undefined;
  /** Without a trace, to compare what a trace costs. */
  traceless?: boolean | undefined;
};

function LiveReadout({ live, seconds = 10, signal, traceless = false, ...trace }: LiveReadoutProps) {
  const value = live?.value ?? null;

  return (
    <CornerBox>
      <Readout
        boxed
        characters={signal.characters}
        label={signal.label}
        state={thresholdState(value, signal.thresholds)}
        surface={
          traceless ? undefined : <LiveTrace history={live?.history} seconds={seconds} signal={signal} {...trace} />
        }
        unit={signal.unit}
        value={value === null ? null : formatNumber(value, { decimals: signal.decimals ?? 0, locale: 'en' })}
      />
    </CornerBox>
  );
}

const liveCases: SignalName[] = ['speed', 'speedingUp', 'temperature', 'gForce'];

const methodNames: Record<TraceMethod, string> = {
  average: 'Average, fixed',
  columns: 'Columns (before)',
  every: 'Every value',
  fixed: 'Columns, fixed'
};

const drawingCases: { name: SignalName; seconds: number }[] = [
  { name: 'speedingUp', seconds: 10 },
  { name: 'gForce', seconds: 10 },
  { name: 'speed', seconds: 60 },
  { name: 'gForce', seconds: 300 }
];

/**
 * Ways to turn the values into a line, live: the lowest and highest value in columns counted back
 * from now, as before; the same in columns fixed in time; the average in those; or every value as it
 * came. Speeding up is on a range of 390–440 m/s, so its jitter shows.
 */
export const Drawing: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: function Render(_args, context) {
    const live = useLiveSignals(['speedingUp', 'gForce', 'speed']);

    return (
      <Comparison
        cell={{ height: 110, width: 190 }}
        columns={drawingCases.map(
          entry =>
            `${signals[entry.name].label}, ${entry.seconds < 60 ? `${entry.seconds} s` : `${entry.seconds / 60} min`}`
        )}
        rows={traceMethods.map(method => ({
          name: methodNames[method],
          cells: drawingCases.map(entry => (
            <LiveReadout
              appearance='area'
              key={`${entry.name}-${entry.seconds}`}
              live={live[entry.name]}
              method={method}
              seconds={entry.seconds}
              signal={signals[entry.name]}
              thresholdLook='colour'
            />
          ))
        }))}
        themeName={String(context.globals['theme'] ?? '')}
      />
    );
  }
};

/** The looks on live values, every value as it came, with thresholds as lines. */
export const Live: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: function Render(_args, context) {
    const live = useLiveSignals(liveCases);

    return (
      <Comparison
        cell={{ height: 110, width: 190 }}
        columns={liveCases.map(name => signals[name].label)}
        rows={traceAppearances.map(appearance => ({
          name: appearance,
          cells: liveCases.map(name => (
            <LiveReadout
              appearance={appearance}
              key={name}
              live={live[name]}
              signal={signals[name]}
              thresholdLook='lines'
            />
          ))
        }))}
        themeName={String(context.globals['theme'] ?? '')}
      />
    );
  }
};

const windows = [
  { name: '10 s', seconds: 10 },
  { name: '30 s', seconds: 30 },
  { name: '1 min', seconds: 60 },
  { name: '5 min', seconds: 300 }
] as const;

/** How much history to show: the same live values over four windows, every value as it came. */
export const Windows: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: function Render(_args, context) {
    const live = useLiveSignals(liveCases);

    return (
      <Comparison
        cell={{ height: 110, width: 190 }}
        columns={liveCases.map(name => signals[name].label)}
        rows={windows.map(window => ({
          name: window.name,
          cells: liveCases.map(name => (
            <LiveReadout
              appearance='area'
              key={name}
              live={live[name]}
              seconds={window.seconds}
              signal={signals[name]}
              thresholdLook='colour'
            />
          ))
        }))}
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
  const theme = builtInThemes.find(candidate => candidate.name === themeName) ?? builtInThemes[0];

  return (
    <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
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
              appearance='area'
              key={index}
              live={live[name]}
              signal={signals[name]}
              thresholdLook='colour'
              traceless={traceless}
            />
          );
        })}
      </div>
    </Box>
  );
}

/**
 * Load: 24 live readouts with a trace each, more than a page on a tablet shows, with the browser's
 * frames a second, to try on a phone or tablet.
 */
export const Many: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <ManyReadouts themeName={context.globals['theme']} traceless={false} />
};

/** The same 24 live readouts without traces, to compare what the traces cost. */
export const ManyWithoutTraces: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <ManyReadouts themeName={context.globals['theme']} traceless />
};
