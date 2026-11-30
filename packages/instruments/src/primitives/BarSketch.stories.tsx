import type { Meta, StoryObj } from '@storybook/react-vite';

import { thresholdState, type Thresholds } from '@mfdiy/schema';
import { useEffect, useState } from 'react';

import { formatNumber } from '../widgets/format.js';
import { HISTORY_COLUMNS, HISTORY_SECONDS, SignalHistory } from '../widgets/history.js';
import { useTrace } from '../widgets/useTrace.js';

import { BarSketch, barSketchOrientations, barSketchStates, type BarSketchProps } from './BarSketch.js';
import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { mfdFrame } from './mfdFrame.js';

const TICK_MS = 50;
const FIXED_NOW = 1_000_000;

function seeded(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;

    let value = Math.imul(state ^ (state >>> 15), 1 | state);

    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

type Signal = {
  decimals?: number;
  label: string;
  max: number;
  min: number;
  range: readonly [string, string];
  source: (random: () => number) => (seconds: number) => number;
  thresholds: Thresholds;
  unit: string;
  words?: readonly [string, string];
};

const signals = {
  fuel: {
    label: 'Quantum fuel',
    max: 100,
    min: 0,
    range: ['0', '100 %'],
    source: random => seconds => 62 - (seconds % 70) * 0.8 + (random() - 0.5) * 0.4,
    thresholds: { low: { critical: 10, warning: 25 } },
    unit: '%',
    words: ['Empty', 'Full']
  },
  temperature: {
    label: 'Cooler temp',
    max: 100,
    min: 0,
    range: ['0', '100 °C'],
    source: random => seconds => 58 + 30 * Math.sin(seconds / 5) + (random() - 0.5) * 3,
    thresholds: { high: { critical: 85, warning: 70 } },
    unit: '°C',
    words: ['Cold', 'Hot']
  },
  gForce: {
    decimals: 1,
    label: 'G-force',
    max: 10,
    min: -5,
    range: ['−5', '10 g'],
    source: random => seconds => 1.5 + 5.5 * Math.sin(seconds / 2.5) * Math.sin(seconds / 11) + (random() - 0.5) * 0.3,
    thresholds: { high: { critical: 8, warning: 6 }, low: { critical: -3, warning: -2 } },
    unit: 'g'
  }
} satisfies Record<string, Signal>;

type SignalName = keyof typeof signals;

const signalNames = Object.keys(signals) as SignalName[];

/** A signal's recorded history, the same every time, and its value at the end. */
function fixed(name: SignalName) {
  const signal: Signal = signals[name];
  const next = signal.source(seeded(name.length));
  const history = new SignalHistory();
  let value = 0;

  for (let time = FIXED_NOW - HISTORY_SECONDS * 1000; time <= FIXED_NOW; time += TICK_MS) {
    value = next(time / 1000 + HISTORY_SECONDS);
    history.push(time, value);
  }

  return { history, value };
}

/** The last `seconds` of a history, as a live one draws it. */
function pointsOf(history: SignalHistory, seconds: number) {
  const to = FIXED_NOW - (seconds * 1000) / HISTORY_COLUMNS;

  return history.points(to - seconds * 1000, to);
}

function barProps(signal: Signal, value: number | null): BarSketchProps {
  return {
    ends: signal.range,
    label: signal.label,
    max: signal.max,
    min: signal.min,
    state: thresholdState(value, signal.thresholds),
    thresholds: signal.thresholds,
    value
  };
}

type Orientation = (typeof barSketchOrientations)[number];

type HistoryCase = { falling?: boolean; name: string; seconds?: number };

const historyCases: HistoryCase[] = [
  { name: 'No history' },
  { name: 'Range, 30 s', seconds: 30 },
  { name: 'Range, 10 s', seconds: 10 },
  { falling: true, name: 'Range, 10 s, falling back', seconds: 10 }
];

const cells: Record<Orientation, { height: number; width: number }> = {
  horizontal: { height: 120, width: 220 },
  vertical: { height: 220, width: 120 }
};

const meta = {
  title: 'Primitives / Bar sketch',
  component: BarSketch,
  decorators: [mfdFrame],
  argTypes: {
    ends: { control: false },
    falling: { control: { type: 'boolean' } },
    label: { control: { type: 'text' } },
    marks: { control: { type: 'boolean' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    orientation: { control: 'select', options: barSketchOrientations },
    recent: { control: false },
    recentSeconds: { control: { type: 'number' } },
    state: { control: 'select', options: barSketchStates },
    thresholds: { control: false },
    value: { control: { type: 'number' } },
    valueText: { control: { type: 'text' } }
  },
  args: {
    ends: undefined,
    falling: false,
    label: 'Bar',
    marks: false,
    max: 100,
    min: 0,
    orientation: 'vertical',
    recent: undefined,
    recentSeconds: 10,
    state: 'normal',
    thresholds: undefined,
    value: null,
    valueText: undefined
  }
} satisfies Meta<typeof BarSketch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Temporary: a sketch of the Bar's redesign, with no value yet. */
export const Default = {} satisfies Story;

function HistoryComparison({
  marks,
  orientation,
  themeName
}: {
  marks: boolean;
  orientation: Orientation;
  themeName: string;
}) {
  return (
    <Comparison
      cell={cells[orientation]}
      columns={historyCases.map(entry => entry.name)}
      rows={signalNames.map(name => {
        const signal: Signal = signals[name];
        const { history, value } = fixed(name);

        return {
          name: signal.label,
          cells: historyCases.map(entry => (
            <CornerBox key={entry.name}>
              <BarSketch
                {...barProps(signal, value)}
                falling={entry.falling}
                marks={marks}
                orientation={orientation}
                recent={entry.seconds ? pointsOf(history, entry.seconds) : undefined}
                recentSeconds={entry.seconds}
              />
            </CornerBox>
          ))
        };
      })}
      themeName={themeName}
    />
  );
}

/**
 * The recent range on a rail beside a vertical bar: over 30 s, over 10 s, and over 10 s with its
 * high and low falling back after a second, like an audio meter's peaks. The parts of the range
 * past a threshold take its colour. The band beside the bar shows the thresholds (Marks).
 */
export const HistoryVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { marks: true },
  render: (args, context) => (
    <HistoryComparison
      marks={args.marks ?? false}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same on a horizontal bar, the rail above it and the band below. */
export const HistoryHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { marks: true },
  render: (args, context) => (
    <HistoryComparison
      marks={args.marks ?? false}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

type ValueLook = 'number' | 'off' | 'percent';

const valueLooks: { look: ValueLook; name: string }[] = [
  { look: 'off', name: 'No value' },
  { look: 'percent', name: 'Percent' },
  { look: 'number', name: 'Number' }
];

/** A percentage of the way from zero to the end the value is on, so −2 g on −5 to 10 g is −40 %. */
function percentOf(signal: Signal, value: number): string {
  const end = value < 0 && signal.min < 0 ? -signal.min : signal.max - Math.max(0, signal.min);
  const share = (value - Math.max(0, signal.min)) / (end || 1);
  const { digits, sign } = formatNumber(Math.round(share * 100), { locale: 'en' });

  return `${sign}${digits}%`;
}

function valueTextOf(signal: Signal, value: number, look: ValueLook): string | undefined {
  if (look === 'off') {
    return undefined;
  }

  if (look === 'percent') {
    return percentOf(signal, value);
  }

  const { digits, sign } = formatNumber(value, { decimals: signal.decimals ?? 0, locale: 'en' });

  return `${sign}${digits} ${signal.unit}`;
}

type EndsCase = { ends: 'none' | 'range' | 'words'; name: SignalName };

const endsCases: EndsCase[] = [
  { ends: 'range', name: 'fuel' },
  { ends: 'range', name: 'temperature' },
  { ends: 'range', name: 'gForce' },
  { ends: 'words', name: 'fuel' },
  { ends: 'words', name: 'temperature' },
  { ends: 'none', name: 'gForce' }
];

const endsNames = { none: 'no ends', range: 'range', words: 'words' } as const;

function ValueComparison({
  marks,
  orientation,
  themeName
}: {
  marks: boolean;
  orientation: Orientation;
  themeName: string;
}) {
  return (
    <Comparison
      cell={orientation === 'vertical' ? cells.vertical : { height: 110, width: 170 }}
      columns={endsCases.map(entry => `${signals[entry.name].label}, ${endsNames[entry.ends]}`)}
      rows={valueLooks.map(({ look, name }) => ({
        name,
        cells: endsCases.map(entry => {
          const signal: Signal = signals[entry.name];
          const { value } = fixed(entry.name);

          return (
            <CornerBox key={`${entry.name}-${entry.ends}`}>
              <BarSketch
                {...barProps(signal, value)}
                ends={entry.ends === 'none' ? undefined : entry.ends === 'range' ? signal.range : signal.words}
                marks={marks}
                orientation={orientation}
                valueText={valueTextOf(signal, value, look)}
              />
            </CornerBox>
          );
        })
      }))}
      themeName={themeName}
    />
  );
}

/**
 * The value on the top line, opposite the label: none, a percentage of the way from zero to the end
 * it's on, or the number with its unit; with the scale's range at its ends, words (Empty, Full) or
 * nothing.
 */
export const ValuesVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { marks: true },
  render: (args, context) => (
    <ValueComparison
      marks={args.marks ?? false}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same on horizontal bars. */
export const ValuesHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { marks: true },
  render: (args, context) => (
    <ValueComparison
      marks={args.marks ?? false}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

type Live = { history: SignalHistory; next: (seconds: number) => number; value: number | null };

function useLiveSignals(): Record<SignalName, Live> {
  const [live] = useState(() => {
    const now = performance.now();

    return Object.fromEntries(
      signalNames.map((name, index) => {
        const history = new SignalHistory();
        const next = signals[name].source(seeded(index + 1));

        for (let time = now - HISTORY_SECONDS * 1000; time <= now; time += TICK_MS) {
          history.push(time, next(time / 1000 + HISTORY_SECONDS));
        }

        return [name, { history, next, value: null }];
      })
    ) as Record<SignalName, Live>;
  });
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

  return live;
}

type LiveBarProps = {
  entry: HistoryCase;
  live: Live;
  marks: boolean;
  orientation: Orientation;
  signal: Signal;
};

function LiveBar({ entry, live, marks, orientation, signal }: LiveBarProps) {
  const points = useTrace(live.history, entry.seconds ?? 10);

  return (
    <CornerBox>
      <BarSketch
        {...barProps(signal, live.value)}
        falling={entry.falling}
        marks={marks}
        orientation={orientation}
        recent={entry.seconds ? points : undefined}
        recentSeconds={entry.seconds}
        valueText={live.value === null ? undefined : valueTextOf(signal, live.value, 'number')}
      />
    </CornerBox>
  );
}

function LiveComparison({
  marks,
  orientation,
  themeName
}: {
  marks: boolean;
  orientation: Orientation;
  themeName: string;
}) {
  const live = useLiveSignals();

  return (
    <Comparison
      cell={cells[orientation]}
      columns={historyCases.map(entry => entry.name)}
      rows={signalNames.map(name => ({
        name: signals[name].label,
        cells: historyCases.map(entry => (
          <LiveBar
            entry={entry}
            key={entry.name}
            live={live[name]}
            marks={marks}
            orientation={orientation}
            signal={signals[name]}
          />
        ))
      }))}
      themeName={themeName}
    />
  );
}

/** Live values, fed a value a tick like the game's feed, on vertical bars, with each recent range. */
export const LiveVertical: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  args: { marks: true },
  render: (args, context) => (
    <LiveComparison
      marks={args.marks ?? false}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** Live values on horizontal bars. */
export const LiveHorizontal: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  args: { marks: true },
  render: (args, context) => (
    <LiveComparison
      marks={args.marks ?? false}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
