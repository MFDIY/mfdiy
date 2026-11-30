import type { Meta, StoryObj } from '@storybook/react-vite';

import { thresholdState, type Thresholds } from '@mfdiy/schema';
import { useEffect, useState } from 'react';

import { HISTORY_COLUMNS, HISTORY_SECONDS, SignalHistory } from '../widgets/history.js';
import { useTrace } from '../widgets/useTrace.js';

import {
  BarSketch,
  barSketchHistoryLooks,
  barSketchMarks,
  barSketchOrientations,
  barSketchStates,
  type BarSketchProps
} from './BarSketch.js';
import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { mfdFrame } from './mfdFrame.js';

const TICK_MS = 50;
const SECONDS = 30;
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
  ends: readonly [string, string];
  label: string;
  max: number;
  min: number;
  source: (random: () => number) => (seconds: number) => number;
  thresholds: Thresholds;
};

const signals = {
  fuel: {
    ends: ['Empty', 'Full'],
    label: 'Quantum fuel',
    max: 100,
    min: 0,
    source: random => seconds => 62 - (seconds % 70) * 0.8 + (random() - 0.5) * 0.4,
    thresholds: { low: { critical: 10, warning: 25 } }
  },
  temperature: {
    ends: ['0', '100 °C'],
    label: 'Cooler temp',
    max: 100,
    min: 0,
    source: random => seconds => 58 + 30 * Math.sin(seconds / 5) + (random() - 0.5) * 3,
    thresholds: { high: { critical: 85, warning: 70 } }
  },
  gForce: {
    ends: ['−5', '10 g'],
    label: 'G-force',
    max: 10,
    min: -5,
    source: random => seconds => 1.5 + 5.5 * Math.sin(seconds / 2.5) * Math.sin(seconds / 11) + (random() - 0.5) * 0.3,
    thresholds: { high: { critical: 8, warning: 6 }, low: { critical: -3, warning: -2 } }
  }
} satisfies Record<string, Signal>;

type SignalName = keyof typeof signals;

const signalNames = Object.keys(signals) as SignalName[];

/** The last 30 s of a signal, the same every time, as a live history draws it, and its value at the end. */
function fixed(name: SignalName) {
  const signal: Signal = signals[name];
  const next = signal.source(seeded(name.length));
  const history = new SignalHistory();
  let value = 0;

  for (let time = FIXED_NOW - HISTORY_SECONDS * 1000; time <= FIXED_NOW; time += TICK_MS) {
    value = next(time / 1000 + HISTORY_SECONDS);
    history.push(time, value);
  }

  const to = FIXED_NOW - (SECONDS * 1000) / HISTORY_COLUMNS;

  return { points: history.points(to - SECONDS * 1000, to), value };
}

function barProps(signal: Signal, value: number | null): Omit<BarSketchProps, 'history' | 'historyLook'> {
  return {
    ends: signal.ends,
    label: signal.label,
    max: signal.max,
    min: signal.min,
    state: thresholdState(value, signal.thresholds),
    thresholds: signal.thresholds,
    value
  };
}

type Orientation = (typeof barSketchOrientations)[number];
type Marks = (typeof barSketchMarks)[number];
type Look = (typeof barSketchHistoryLooks)[number];

const lookNames: Record<Look, string> = {
  afterglow: 'Afterglow',
  behind: 'Behind the fill',
  none: 'None',
  range: 'Recent range',
  strip: 'Strip chart'
};

const markNames: Record<Marks, string> = {
  band: 'Band beside',
  lines: 'Lines across',
  off: 'No marks',
  ticks: 'Ticks beside',
  zones: 'Zones in the track'
};

const cells: Record<Orientation, { height: number; width: number }> = {
  horizontal: { height: 110, width: 220 },
  vertical: { height: 220, width: 120 }
};

const meta = {
  title: 'Primitives / Bar sketch',
  component: BarSketch,
  decorators: [mfdFrame],
  argTypes: {
    ends: { control: false },
    history: { control: false },
    historyLook: { control: 'select', options: barSketchHistoryLooks },
    label: { control: { type: 'text' } },
    marks: { control: 'select', options: barSketchMarks },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    orientation: { control: 'select', options: barSketchOrientations },
    state: { control: 'select', options: barSketchStates },
    thresholds: { control: false },
    value: { control: { type: 'number' } }
  },
  args: {
    ends: undefined,
    history: undefined,
    historyLook: 'none',
    label: 'Bar',
    marks: 'off',
    max: 100,
    min: 0,
    orientation: 'vertical',
    state: 'normal',
    thresholds: undefined,
    value: null
  }
} satisfies Meta<typeof BarSketch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Temporary: a sketch of the Bar's redesign, with no value yet. */
export const Default = {} satisfies Story;

function FixedComparison({
  marks,
  orientation,
  themeName
}: {
  marks: Marks;
  orientation: Orientation;
  themeName: string;
}) {
  return (
    <Comparison
      cell={cells[orientation]}
      columns={barSketchHistoryLooks.map(look => lookNames[look])}
      rows={signalNames.map(name => {
        const signal: Signal = signals[name];
        const { points, value } = fixed(name);

        return {
          name: signal.label,
          cells: barSketchHistoryLooks.map(look => (
            <CornerBox key={look}>
              <BarSketch
                {...barProps(signal, value)}
                history={points}
                historyLook={look}
                marks={marks}
                orientation={orientation}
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
 * History on a vertical bar, the last 30 s, in four ways: a rail beside the track spanning its
 * recent low and high; an afterglow of where the fill has been, fading with age; a strip chart
 * running into the bar on the same scale; and the Readout's history behind a faint fill. G-force
 * fills either way from zero. Marks (a control) shows thresholds on the track.
 */
export const HistoryVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { marks: 'ticks' },
  render: (args, context) => (
    <FixedComparison
      marks={args.marks ?? 'off'}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/**
 * The same on a horizontal bar. The strip chart turns a quarter: time runs down to the bar, oldest
 * at the top. Behind the fill, time runs across the bar's own scale, to show why it clashes.
 */
export const HistoryHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { marks: 'ticks' },
  render: (args, context) => (
    <FixedComparison
      marks={args.marks ?? 'off'}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/**
 * Thresholds on the scale: none; a line across the track where each starts; a tick beside the track
 * there; a band beside the track over each one's part of the scale, like a gauge's amber and red
 * arcs; or that part faint in the track, under the fill.
 */
export const Marks: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      cell={{ height: 220, width: 120 }}
      columns={[
        ...signalNames.map(name => signals[name].label),
        ...signalNames.map(name => `${signals[name].label}, across`)
      ]}
      rows={barSketchMarks.map(marks => ({
        name: markNames[marks],
        cells: barSketchOrientations.flatMap(orientation =>
          signalNames.map(name => {
            const signal: Signal = signals[name];

            return (
              <CornerBox key={`${orientation}-${name}`}>
                <BarSketch {...barProps(signal, fixed(name).value)} marks={marks} orientation={orientation} />
              </CornerBox>
            );
          })
        )
      }))}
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

function LiveBar({
  live,
  look,
  marks,
  orientation,
  signal
}: {
  live: Live;
  look: Look;
  marks: Marks;
  orientation: Orientation;
  signal: Signal;
}) {
  const points = useTrace(live.history, SECONDS);

  return (
    <CornerBox>
      <BarSketch
        {...barProps(signal, live.value)}
        history={points}
        historyLook={look}
        marks={marks}
        orientation={orientation}
      />
    </CornerBox>
  );
}

function LiveComparison({
  marks,
  orientation,
  themeName
}: {
  marks: Marks;
  orientation: Orientation;
  themeName: string;
}) {
  const live = useLiveSignals();

  return (
    <Comparison
      cell={cells[orientation]}
      columns={barSketchHistoryLooks.map(look => lookNames[look])}
      rows={signalNames.map(name => ({
        name: signals[name].label,
        cells: barSketchHistoryLooks.map(look => (
          <LiveBar
            key={look}
            live={live[name]}
            look={look}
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

/** Live values, fed a value a tick like the game's feed, on vertical bars, over 30 s. */
export const LiveVertical: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  args: { marks: 'ticks' },
  render: (args, context) => (
    <LiveComparison
      marks={args.marks ?? 'off'}
      orientation='vertical'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** Live values on horizontal bars. */
export const LiveHorizontal: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  args: { marks: 'ticks' },
  render: (args, context) => (
    <LiveComparison
      marks={args.marks ?? 'off'}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
