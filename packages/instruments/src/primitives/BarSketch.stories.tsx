import type { Meta, StoryObj } from '@storybook/react-vite';

import { thresholdState, type Thresholds } from '@mfdiy/schema';
import { useEffect, useState } from 'react';

import { formatNumber } from '../widgets/format.js';
import { HISTORY_COLUMNS, HISTORY_SECONDS, SignalHistory } from '../widgets/history.js';
import { useHeldStates } from '../widgets/useHeldStates.js';
import { useSteadyNumber } from '../widgets/useSteadyNumber.js';
import { useTrace } from '../widgets/useTrace.js';

import {
  BarSketch,
  barSketchOrientations,
  barSketchStates,
  barSketchUnitPlaces,
  type BarSketchProps
} from './BarSketch.js';
import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { mfdFrame } from './mfdFrame.js';

const TICK_MS = 50;
const FIXED_NOW = 1_000_000;
const RECENT_SECONDS = 10;
/** How long the live stories hold a state, like a binding's Hold state for (0023). */
const HOLD_SECONDS = 1;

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
  characters: number;
  decimals?: number;
  digits?: number;
  label: string;
  max: number;
  min: number;
  range: readonly [string, string];
  source: (random: () => number) => (seconds: number) => number;
  /** Steady numbers, up to this much, in the live stories (0018). */
  steadyUpTo: number;
  thresholds: Thresholds;
  unit: string;
  words?: readonly [string, string];
};

const signals = {
  fuel: {
    characters: 3,
    digits: 3,
    label: 'Quantum fuel',
    max: 100,
    min: 0,
    range: ['0', '100'],
    source: random => seconds => 62 - (seconds % 70) * 0.8 + (random() - 0.5) * 0.4,
    steadyUpTo: 1,
    thresholds: { low: { critical: 10, warning: 25 } },
    unit: '%',
    words: ['Empty', 'Full']
  },
  temperature: {
    characters: 3,
    label: 'Cooler temp',
    max: 100,
    min: 0,
    range: ['0', '100'],
    source: random => seconds => 58 + 30 * Math.sin(seconds / 5) + (random() - 0.5) * 3,
    steadyUpTo: 2,
    thresholds: { high: { critical: 85, warning: 70 } },
    unit: '°C',
    words: ['Cold', 'Hot']
  },
  gForce: {
    characters: 4,
    decimals: 1,
    label: 'G-force',
    max: 10,
    min: -5,
    range: ['−5', '10'],
    source: random => seconds => 1.5 + 5.5 * Math.sin(seconds / 2.5) * Math.sin(seconds / 11) + (random() - 0.5) * 0.3,
    steadyUpTo: 0.3,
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

function barProps(signal: Signal, value: number | null, shown: number | null = value): BarSketchProps {
  return {
    characters: signal.characters,
    ends: signal.range,
    label: signal.label,
    max: signal.max,
    min: signal.min,
    number:
      shown === null
        ? null
        : formatNumber(shown, { decimals: signal.decimals ?? 0, digits: signal.digits ?? 0, locale: 'en' }),
    state: thresholdState(value, signal.thresholds),
    thresholds: signal.thresholds,
    unit: signal.unit,
    value
  };
}

type Orientation = (typeof barSketchOrientations)[number];

const meta = {
  title: 'Primitives / Bar sketch',
  component: BarSketch,
  decorators: [mfdFrame],
  argTypes: {
    characters: { control: { type: 'number' } },
    ends: { control: false },
    label: { control: { type: 'text' } },
    marks: { control: { type: 'boolean' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    number: { control: false },
    orientation: { control: 'select', options: barSketchOrientations },
    recent: { control: false },
    state: { control: 'select', options: barSketchStates },
    thresholds: { control: false },
    unit: { control: { type: 'text' } },
    unitAt: { control: 'select', options: barSketchUnitPlaces },
    value: { control: { type: 'number' } }
  },
  args: {
    characters: undefined,
    ends: undefined,
    label: 'Bar',
    marks: false,
    max: 100,
    min: 0,
    number: null,
    orientation: 'vertical',
    recent: undefined,
    state: 'normal',
    thresholds: undefined,
    unit: undefined,
    unitAt: 'value',
    value: null
  }
} satisfies Meta<typeof BarSketch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Temporary: a sketch of the Bar's redesign, with no value yet. */
export const Default = {} satisfies Story;

const windows = [
  { name: 'No history', seconds: 0 },
  { name: 'Range, 30 s', seconds: 30 },
  { name: 'Range, 10 s', seconds: 10 }
];

function HistoryComparison({ orientation, themeName }: { orientation: Orientation; themeName: string }) {
  return (
    <Comparison
      cell={orientation === 'vertical' ? { height: 240, width: 120 } : { height: 150, width: 200 }}
      columns={windows.map(entry => entry.name)}
      rows={signalNames.map(name => {
        const signal: Signal = signals[name];
        const { history, value } = fixed(name);

        return {
          name: signal.label,
          cells: windows.map(entry => (
            <CornerBox key={entry.name}>
              <BarSketch
                {...barProps(signal, value)}
                marks
                orientation={orientation}
                recent={entry.seconds ? pointsOf(history, entry.seconds) : undefined}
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
 * The recent range on a rail beside a vertical bar, over 30 s and over 10 s; its parts past a
 * threshold take its colour. Thresholds on a track of their own on the other side. Zero is cut out
 * of the track as a hairline.
 */
export const HistoryVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <HistoryComparison orientation='vertical' themeName={String(context.globals['theme'] ?? '')} />
  )
};

/** The same on a horizontal bar, the rail above it and the thresholds below. */
export const HistoryHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <HistoryComparison orientation='horizontal' themeName={String(context.globals['theme'] ?? '')} />
  )
};

type Ends = 'none' | 'range' | 'words';

const endsRows: { ends: Ends; name: string }[] = [
  { ends: 'range', name: 'Range at the ends' },
  { ends: 'words', name: 'Words at the ends' },
  { ends: 'none', name: 'No ends' }
];

function endsOf(signal: Signal, ends: Ends): BarSketchProps['ends'] {
  return ends === 'none' ? undefined : ends === 'words' ? (signal.words ?? signal.range) : signal.range;
}

function SizeComparison({
  cell,
  orientation,
  themeName
}: {
  cell: { height: number; width: number };
  orientation: Orientation;
  themeName: string;
}) {
  return (
    <Comparison
      cell={cell}
      columns={signalNames.map(name => signals[name].label)}
      rows={endsRows.map(row => ({
        name: row.name,
        cells: signalNames.map(name => {
          const signal: Signal = signals[name];
          const { history, value } = fixed(name);

          return (
            <CornerBox key={name}>
              <BarSketch
                {...barProps(signal, value)}
                ends={endsOf(signal, row.ends)}
                marks
                orientation={orientation}
                recent={pointsOf(history, RECENT_SECONDS)}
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
 * A vertical bar 120 px wide: the label on the top line, cut short when it doesn't fit; the value
 * under it on drums, the unit after it, its leading zeros dim (fuel is padded to three
 * digits); the end labels right-aligned with the value, as numbers or words (G-force has none).
 */
export const Vertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison
      cell={{ height: 240, width: 120 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same, 72 px wide, about one column of a phone's page. */
export const Narrow: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison
      cell={{ height: 240, width: 72 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same on horizontal bars, whose end labels sit at the ends they name. */
export const Horizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison
      cell={{ height: 150, width: 200 }}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

const unitNames: Record<(typeof barSketchUnitPlaces)[number], string> = {
  both: 'Unit in both places',
  ends: 'Unit at the ends',
  value: 'Unit after the value'
};

function UnitComparison({
  cell,
  orientation,
  themeName
}: {
  cell: { height: number; width: number };
  orientation: Orientation;
  themeName: string;
}) {
  return (
    <Comparison
      cell={cell}
      columns={signalNames.map(name => signals[name].label)}
      rows={barSketchUnitPlaces.map(unitAt => ({
        name: unitNames[unitAt],
        cells: signalNames.map(name => {
          const signal: Signal = signals[name];
          const { history, value } = fixed(name);

          return (
            <CornerBox key={name}>
              <BarSketch
                {...barProps(signal, value)}
                marks
                orientation={orientation}
                recent={pointsOf(history, RECENT_SECONDS)}
                unitAt={unitAt}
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
 * Where the unit goes on a vertical bar 120 px wide: after the value, at half its size; after the
 * numbers at the scale's ends; or both. The label has the top line to itself.
 */
export const UnitsVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <UnitComparison
      cell={{ height: 240, width: 120 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same, 72 px wide. */
export const UnitsNarrow: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <UnitComparison
      cell={{ height: 240, width: 72 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same on horizontal bars. */
export const UnitsHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <UnitComparison
      cell={{ height: 150, width: 200 }}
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
  live: Live;
  orientation: Orientation;
  signal: Signal;
  steady: boolean;
};

/**
 * A live bar, its state held for a second as the app holds a binding's state (0023), its number
 * steadied when asked (0018); the fill always follows the value.
 */
function LiveBar({ live, orientation, signal, steady }: LiveBarProps) {
  const points = useTrace(live.history, RECENT_SECONDS);
  const shown = useSteadyNumber(live.value, {
    limit: steady ? signal.steadyUpTo : undefined,
    perSecond: undefined,
    step: 10 ** -(signal.decimals ?? 0)
  });
  const bar = barProps(signal, live.value, shown);
  const held = useHeldStates({ value: bar.state ?? 'normal' }, { value: HOLD_SECONDS });

  return (
    <CornerBox>
      <BarSketch {...bar} marks orientation={orientation} recent={points} state={held['value']} />
    </CornerBox>
  );
}

function LiveComparison({
  cell,
  orientation,
  themeName
}: {
  cell: { height: number; width: number };
  orientation: Orientation;
  themeName: string;
}) {
  const live = useLiveSignals();

  return (
    <Comparison
      cell={cell}
      columns={signalNames.map(name => signals[name].label)}
      rows={[false, true].map(steady => ({
        name: steady ? 'Steady numbers' : 'Live',
        cells: signalNames.map(name => (
          <LiveBar key={name} live={live[name]} orientation={orientation} signal={signals[name]} steady={steady} />
        ))
      }))}
      themeName={themeName}
    />
  );
}

/**
 * Live values, fed a value a tick like the game's feed, on narrow vertical bars with a 10 s recent
 * range: as they come, and with steady numbers (up to 1 %, 2 °C and 0.3 g).
 */
export const LiveVertical: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LiveComparison
      cell={{ height: 240, width: 96 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** Live values on horizontal bars. */
export const LiveHorizontal: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LiveComparison
      cell={{ height: 150, width: 200 }}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
