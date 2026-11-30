import type { Meta, StoryObj } from '@storybook/react-vite';

import { thresholdState, type Thresholds } from '@mfdiy/schema';
import { useEffect, useState } from 'react';

import { formatNumber } from '../widgets/format.js';
import { HISTORY_COLUMNS, HISTORY_SECONDS, SignalHistory } from '../widgets/history.js';
import { useHeldStates } from '../widgets/useHeldStates.js';
import { useTrace } from '../widgets/useTrace.js';

import {
  BarSketch,
  barSketchLayouts,
  barSketchOrientations,
  barSketchStates,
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
  ends: readonly [string, string];
  label: string;
  max: number;
  min: number;
  source: (random: () => number) => (seconds: number) => number;
  thresholds: Thresholds;
  unit: string;
};

const signals = {
  fuel: {
    characters: 3,
    ends: ['Empty', 'Full'],
    label: 'Quantum fuel',
    max: 100,
    min: 0,
    source: random => seconds => 62 - (seconds % 70) * 0.8 + (random() - 0.5) * 0.4,
    thresholds: { low: { critical: 10, warning: 25 } },
    unit: '%'
  },
  temperature: {
    characters: 3,
    ends: ['0', '100'],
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
    ends: ['−5', '10'],
    label: 'G-force',
    max: 10,
    min: -5,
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

function textOf(signal: Signal, value: number | null): string | null {
  if (value === null) {
    return null;
  }

  const { digits, sign } = formatNumber(value, { decimals: signal.decimals ?? 0, locale: 'en' });

  return `${sign}${digits}`;
}

function barProps(signal: Signal, value: number | null): BarSketchProps {
  return {
    characters: signal.characters,
    ends: signal.ends,
    label: signal.label,
    max: signal.max,
    min: signal.min,
    state: thresholdState(value, signal.thresholds),
    thresholds: signal.thresholds,
    unit: signal.unit,
    value,
    valueText: textOf(signal, value)
  };
}

type Orientation = (typeof barSketchOrientations)[number];
type Layout = (typeof barSketchLayouts)[number];

const layoutNames: Record<Layout, string> = {
  below: 'Value below the bar',
  shared: "Value on the label's line",
  stacked: 'Value under the label',
  tag: "Value on the fill's edge"
};

const meta = {
  title: 'Primitives / Bar sketch',
  component: BarSketch,
  decorators: [mfdFrame],
  argTypes: {
    characters: { control: { type: 'number' } },
    ends: { control: false },
    label: { control: { type: 'text' } },
    layout: { control: 'select', options: barSketchLayouts },
    marks: { control: { type: 'boolean' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    orientation: { control: 'select', options: barSketchOrientations },
    recent: { control: false },
    state: { control: 'select', options: barSketchStates },
    thresholds: { control: false },
    unit: { control: { type: 'text' } },
    value: { control: { type: 'number' } },
    valueText: { control: { type: 'text' } }
  },
  args: {
    characters: undefined,
    ends: undefined,
    label: 'Bar',
    layout: 'shared',
    marks: false,
    max: 100,
    min: 0,
    orientation: 'vertical',
    recent: undefined,
    state: 'normal',
    thresholds: undefined,
    unit: undefined,
    value: null,
    valueText: null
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
      cell={orientation === 'vertical' ? { height: 240, width: 120 } : { height: 120, width: 220 }}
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

function LayoutComparison({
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
      rows={barSketchLayouts.map(layout => ({
        name: layoutNames[layout],
        cells: signalNames.map(name => {
          const signal: Signal = signals[name];
          const { history, value } = fixed(name);

          return (
            <CornerBox key={name}>
              <BarSketch
                {...barProps(signal, value)}
                layout={layout}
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
 * Where the value goes on a vertical bar, 120 px wide: on the label's line; under the label, as wide
 * as the bar for the most characters it can show; under the bar; or on a tag riding the fill's
 * edge. All but the first let the label wrap onto a second line, with the unit beside the value.
 */
export const LayoutsVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LayoutComparison
      cell={{ height: 190, width: 120 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same, 72 px wide, about one column of a phone's page. */
export const LayoutsNarrow: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LayoutComparison
      cell={{ height: 190, width: 72 }}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** The same on horizontal bars. */
export const LayoutsHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LayoutComparison
      cell={{ height: 130, width: 200 }}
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
  layout: Layout;
  live: Live;
  orientation: Orientation;
  signal: Signal;
};

/** A live bar whose state is held for a second, as the app holds a binding's state (0023). */
function LiveBar({ layout, live, orientation, signal }: LiveBarProps) {
  const points = useTrace(live.history, RECENT_SECONDS);
  const bar = barProps(signal, live.value);
  const held = useHeldStates({ value: bar.state ?? 'normal' }, { value: HOLD_SECONDS });

  return (
    <CornerBox>
      <BarSketch {...bar} layout={layout} marks orientation={orientation} recent={points} state={held['value']} />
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
      columns={barSketchLayouts.map(layout => layoutNames[layout])}
      rows={signalNames.map(name => ({
        name: signals[name].label,
        cells: barSketchLayouts.map(layout => (
          <LiveBar key={layout} layout={layout} live={live[name]} orientation={orientation} signal={signals[name]} />
        ))
      }))}
      themeName={themeName}
    />
  );
}

/**
 * Live values, fed a value a tick like the game's feed, on narrow vertical bars, in each layout,
 * with a 10 s recent range; states are held for a second.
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
      cell={{ height: 130, width: 200 }}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
