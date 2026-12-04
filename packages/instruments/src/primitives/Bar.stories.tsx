import type { Meta, StoryObj } from '@storybook/react-vite';

import { thresholdState, type Thresholds } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import { useEffect, useRef, useState } from 'react';

import { applyTokens } from '../theme/applyTokens.js';
import { vars } from '../theme/contract.css.js';
import { root } from '../theme/root.css.js';
import { findStorybookTheme } from '../theme/storybookThemes.js';
import { HistoryRange } from '../widgets/HistoryRange.js';
import { formatNumber } from '../widgets/format.js';
import { HISTORY_SECONDS, SignalHistory } from '../widgets/history.js';
import { useHeldStates } from '../widgets/useHeldStates.js';
import { useSteadyNumber } from '../widgets/useSteadyNumber.js';

import {
  Bar,
  barOrientations,
  barStates,
  segmentGapLooks,
  type BarOrientation,
  type BarProps,
  type SegmentGapLook
} from './Bar.js';
import { Comparison, STORY_CELL } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { RecentRange } from './RecentRange.js';
import { mfdFrame } from './mfdFrame.js';
import { cell, pageCell } from './shared.css.js';

const TICK_MS = 50;
const FIXED_NOW = 1_000_000;
/** How long the live stories hold a state, like a binding's Hold alert for (0023). */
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
    range: ['-5', '10'],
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

/** The recent range over the last `seconds` of a history, as a live one draws it. */
function recentOf(signal: Signal, history: SignalHistory, seconds: number) {
  const range = history.range(FIXED_NOW - seconds * 1000, FIXED_NOW) ?? { high: signal.min, low: signal.min };

  return <RecentRange high={range.high} low={range.low} />;
}

function barProps(signal: Signal, value: number | null, shown: number | null = value): BarProps {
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

/** Sizes in the page's cells (`STORY_CELL`): a new horizontal bar's, and two vertical ones. */
const cells: Record<BarOrientation | 'narrow', { columns: number; rows: number }> = {
  horizontal: { columns: 5, rows: 3 },
  narrow: { columns: 2, rows: 6 },
  vertical: { columns: 3, rows: 6 }
};

const meta = {
  title: 'Primitives / Bar',
  component: Bar,
  decorators: [mfdFrame],
  parameters: { mfdFrameSize: { height: 240, width: 120 } },
  argTypes: {
    characters: { control: { type: 'number' } },
    decimals: { control: { type: 'number', min: 0, max: 3 } },
    ends: { control: false },
    label: { control: { type: 'text' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    number: { control: false },
    orientation: { control: 'select', options: barOrientations },
    recent: { control: false },
    state: { control: 'select', options: barStates },
    thresholds: { control: false },
    unit: { control: { type: 'text' } },
    value: { control: { type: 'number' } }
  },
  args: {
    characters: undefined,
    decimals: undefined,
    ends: undefined,
    label: 'Bar',
    max: 100,
    min: 0,
    number: null,
    orientation: 'horizontal',
    recent: undefined,
    state: 'normal',
    thresholds: undefined,
    unit: undefined,
    value: null
  }
} satisfies Meta<typeof Bar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A linear gauge with no value yet: a dash where the value goes, an empty track. */
export const Default = {} satisfies Story;

/** Filled to its value from the low end, the value under the label on drums. */
export const Filled = {
  args: {
    characters: 3,
    ends: ['0', '100'],
    label: 'Shield front',
    number: { digits: '72', fraction: '', sign: '', value: 72, zeros: '' },
    unit: '%',
    value: 72
  }
} satisfies Story;

/** Warning: an amber fill and value, the empty track tinted amber, the thresholds beside the bar. */
export const Warning = {
  args: {
    characters: 3,
    ends: ['0', '100'],
    label: 'Quantum fuel',
    number: { digits: '18', fraction: '', sign: '', value: 18, zeros: '' },
    state: 'warning',
    thresholds: { low: { critical: 10, warning: 25 } },
    unit: '%',
    value: 18
  }
} satisfies Story;

/** Critical: the whole bar turns red, as a Readout does, and everything on it takes the text colour. */
export const Critical = {
  args: {
    characters: 3,
    ends: ['0', '100'],
    label: 'Hull',
    number: { digits: '6', fraction: '', sign: '', value: 6, zeros: '' },
    state: 'critical',
    thresholds: { low: { critical: 10, warning: 25 } },
    unit: '%',
    value: 6
  }
} satisfies Story;

/** Centre-zero: the scale includes zero, so the fill runs from it, cut out of the track as a hairline. */
export const CentreZero = {
  args: {
    characters: 4,
    ends: ['-5', '10'],
    label: 'G-force',
    max: 10,
    min: -5,
    number: { digits: '2', fraction: '4', sign: '-', value: -2.4, zeros: '' },
    state: 'warning',
    thresholds: { high: { critical: 8, warning: 6 }, low: { critical: -3, warning: -2 } },
    unit: 'g',
    value: -2.4
  }
} satisfies Story;

type Ends = 'none' | 'range' | 'words';

const endsRows: { ends: Ends; name: string }[] = [
  { ends: 'range', name: 'Range at the ends' },
  { ends: 'words', name: 'Words at the ends' },
  { ends: 'none', name: 'No ends' }
];

function endsOf(signal: Signal, ends: Ends): BarProps['ends'] {
  return ends === 'none' ? undefined : ends === 'words' ? (signal.words ?? signal.range) : signal.range;
}

function SizeComparison({
  cell,
  orientation,
  reversed = false,
  themeName
}: {
  cell: { columns: number; rows: number };
  orientation: BarOrientation;
  reversed?: boolean;
  themeName: string;
}) {
  return (
    <Comparison
      columns={signalNames.map(name => signals[name].label)}
      rows={endsRows.map(row => ({
        name: row.name,
        cells: signalNames.map(name => {
          const signal: Signal = signals[name];
          const { history, value } = fixed(name);

          return (
            <CornerBox key={name}>
              <Bar
                {...barProps(signal, value)}
                ends={endsOf(signal, row.ends)}
                orientation={orientation}
                recent={recentOf(signal, history, 10)}
                reversed={reversed}
              />
            </CornerBox>
          );
        })
      }))}
      size={cell}
      themeName={themeName}
    />
  );
}

/**
 * Vertical bars 120 px wide: the label and unit on the top line, the label cut short when it doesn't
 * fit; the value under them on drums, its leading zeros dim (fuel is padded to three digits); a 10 s
 * recent range on the left, thresholds on the right; end labels right-aligned with the value, as
 * numbers or words. Without ends, their rows keep their room, so bars side by side line up.
 */
export const Vertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison cell={cells.vertical} orientation='vertical' themeName={String(context.globals['theme'] ?? '')} />
  )
};

/** The same, 72 px wide, about one column of a phone's page. */
export const Narrow: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison cell={cells.narrow} orientation='vertical' themeName={String(context.globals['theme'] ?? '')} />
  )
};

/** Horizontal bars: the recent range above, thresholds below, end labels at the ends they name. */
export const Horizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison
      cell={cells.horizontal}
      orientation='horizontal'
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/**
 * Reversed vertical bars fill from the top: the end labels, the recent range, the thresholds and
 * G-force's zero turn round with them.
 */
export const ReversedVertical: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison
      cell={cells.vertical}
      orientation='vertical'
      reversed
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/** Reversed horizontal bars fill from the right. */
export const ReversedHorizontal: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SizeComparison
      cell={cells.horizontal}
      orientation='horizontal'
      reversed
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

type Counter = { label: string; max: number; value: number };

const counters: Counter[] = [
  { label: 'Missiles', max: 8, value: 5 },
  { label: 'Decoys', max: 24, value: 14 }
];

const segmentSizes: { height: number; orientation: BarOrientation; width: number }[] = [
  { height: 160, orientation: 'vertical', width: 72 },
  { height: 240, orientation: 'vertical', width: 96 },
  { height: 360, orientation: 'vertical', width: 120 },
  { height: 120, orientation: 'horizontal', width: 200 },
  { height: 120, orientation: 'horizontal', width: 480 }
];

/**
 * Counted things, one segment each, at several sizes: the gaps show only while each segment is at
 * least a sixth of a cell long, so 8 missiles are segmented at every size, and 24 decoys only once the bar is
 * long enough.
 */
export const Segments: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
        <div style={{ display: 'grid', gap: '16px' }}>
          {counters.map(counter => (
            <div key={counter.label} style={{ alignItems: 'start', display: 'flex', gap: '16px' }}>
              {segmentSizes.map(size => (
                <div
                  key={`${size.width}-${size.height}`}
                  style={{ height: `${size.height}px`, width: `${size.width}px` }}
                >
                  <CornerBox>
                    <Bar
                      characters={2}
                      ends={['0', String(counter.max)]}
                      label={counter.label}
                      max={counter.max}
                      min={0}
                      number={formatNumber(counter.value, { locale: 'en' })}
                      orientation={size.orientation}
                      segments={counter.max}
                      value={counter.value}
                    />
                  </CornerBox>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Box>
    );
  }
};

/** Screens to compare segment gaps on: a page's cell, and a unit (a thousandth of the shorter side). */
const gapScreens = [
  { cell: 40, name: 'Phone', unit: 0.39 },
  { cell: 53, name: 'Tablet', unit: 0.82 }
] as const;

const gapLookNames: Record<SegmentGapLook, string> = {
  outline: 'Twice the outline (now)',
  thin: '0.04 of a cell',
  wide: '0.06 of a cell'
};

const gapBars: { columns: number; counter: Counter; orientation: BarOrientation; rows: number }[] = [
  { columns: 1.5, counter: counters[0]!, orientation: 'vertical', rows: 4 },
  { columns: 1.5, counter: counters[1]!, orientation: 'vertical', rows: 4 },
  { columns: 5, counter: counters[1]!, orientation: 'horizontal', rows: 1.5 }
];

/**
 * The gap between segments, to compare (temporary, 0018), on a phone's page (left) and a tablet's
 * (right), their theme's lengths in pixels as a page measures them: twice the outline (1.3 units),
 * as now, about a pixel on a phone; or a share of the page's cell, as the bar's lanes and gaps are.
 */
export const CompareSegmentGaps: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
        <div style={{ display: 'grid', gap: '16px' }}>
          {segmentGapLooks.map(look => (
            <div key={look} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 40px' }}>
              <div style={{ font: '12px monospace', opacity: 0.7, width: '100%' }}>{gapLookNames[look]}</div>
              {gapScreens.map(screen => (
                <div
                  key={screen.name}
                  style={{
                    ...assignInlineVars({
                      [cell]: `${screen.cell}px`,
                      [pageCell]: `${screen.cell}px`,
                      [vars['border.width']]: `${1.3 * screen.unit}px`
                    }),
                    alignItems: 'start',
                    display: 'flex',
                    gap: '8px'
                  }}
                >
                  {gapBars.map(({ columns, counter, orientation, rows }) => (
                    <div
                      key={`${counter.label}-${orientation}`}
                      style={{ height: `${rows * screen.cell}px`, width: `${columns * screen.cell}px` }}
                    >
                      <CornerBox>
                        <Bar
                          characters={2}
                          label={counter.label}
                          max={counter.max}
                          min={0}
                          number={formatNumber(counter.value, { locale: 'en' })}
                          orientation={orientation}
                          segmentGap={look}
                          segments={counter.max}
                          value={counter.value}
                        />
                      </CornerBox>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Box>
    );
  }
};

const CELL = 53;

/** Heights, in cells, at which a new bar (5 cells wide) takes each step as it gets shorter. */
const collapseHeights = [3, 2.5, 2, 1.8, 1.4, 1] as const;

const collapseStates = [
  { name: 'Everything', state: 'normal', value: 72, withAll: true },
  { name: 'Track only', state: 'normal', value: 72, withAll: false },
  { name: 'Warning', state: 'warning', value: 18, withAll: true },
  { name: 'Critical', state: 'critical', value: 6, withAll: true }
] as const;

/**
 * A horizontal bar 5 cells wide on a tablet's page (a cell of 53 px), getting shorter (0018): the
 * value moves onto the top line once it would be smaller than the label, then the end labels go,
 * then the lanes thin, and last the top line is drawn over the track, inked where the fill passes.
 * "Track only" has no end labels, band or recent range, so it keeps more as it shrinks.
 */
export const Collapsing: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
        <div
          style={{
            ...assignInlineVars({ [cell]: `${CELL}px`, [pageCell]: `${CELL}px` }),
            display: 'grid',
            gap: '16px'
          }}
        >
          {collapseStates.map(row => (
            <div key={row.name} style={{ alignItems: 'start', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ font: '12px monospace', opacity: 0.7, width: '100%' }}>{row.name}</div>
              {collapseHeights.map(rows => (
                <div key={rows} style={{ height: `${rows * CELL}px`, width: `${5 * CELL}px` }}>
                  <CornerBox>
                    <Bar
                      characters={3}
                      ends={row.withAll ? ['0', '100'] : undefined}
                      label='Shield front'
                      max={100}
                      min={0}
                      number={formatNumber(row.value, { locale: 'en' })}
                      recent={
                        row.withAll ? <RecentRange high={row.value + 6} low={Math.max(0, row.value - 8)} /> : undefined
                      }
                      state={row.state}
                      thresholds={row.withAll ? signals.fuel.thresholds : undefined}
                      unit='%'
                      value={row.value}
                    />
                  </CornerBox>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Box>
    );
  }
};

/** Widths, in cells, at which a vertical bar (6 cells tall) takes each step as it gets narrower. */
const narrowWidths = [3, 2.4, 2, 1.7, 1.4, 1] as const;

/** Vertical bars getting narrower, a row per state. */
function NarrowingBars({
  states = collapseStates,
  themeName
}: {
  states?: readonly (typeof collapseStates)[number][];
  themeName: string;
}) {
  const theme = findStorybookTheme(themeName);

  return (
    <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
      <div
        style={{
          ...assignInlineVars({ [cell]: `${STORY_CELL}px`, [pageCell]: `${STORY_CELL}px` }),
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px 40px'
        }}
      >
        {states.map(row => (
          <div
            key={row.name}
            style={{ alignItems: 'start', display: 'flex', flexWrap: 'wrap', gap: '12px', width: '520px' }}
          >
            <div style={{ font: '12px monospace', opacity: 0.7, width: '100%' }}>{row.name}</div>
            {narrowWidths.map(columns => (
              <div key={columns} style={{ height: `${6 * STORY_CELL}px`, width: `${columns * STORY_CELL}px` }}>
                <CornerBox>
                  <Bar
                    characters={3}
                    ends={row.withAll ? ['0', '100'] : undefined}
                    label='Shield front'
                    max={100}
                    min={0}
                    number={formatNumber(row.value, { locale: 'en' })}
                    orientation='vertical'
                    recent={
                      row.withAll ? <RecentRange high={row.value + 6} low={Math.max(0, row.value - 8)} /> : undefined
                    }
                    state={row.state}
                    thresholds={row.withAll ? signals.fuel.thresholds : undefined}
                    unit='%'
                    value={row.value}
                  />
                </CornerBox>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Box>
  );
}

/**
 * A vertical bar 6 cells tall (a cell of 40 px), getting narrower (0018): upright
 * while a horizontal bar as tall as it is wide would show everything; narrower, it turns a quarter
 * anticlockwise, its text reading up along its length, and gives way as a horizontal bar does: the value onto the top line,
 * then no end labels, then thin lanes, then the top line over the track. "Track only" has no end
 * labels, band or recent range, so it stays upright longer.
 */
export const Narrowing: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <NarrowingBars themeName={String(context.globals['theme'] ?? '')} />
};

const oneLineStates = [
  { name: 'Normal', state: 'normal', values: [30, 72] },
  { name: 'Warning', state: 'warning', values: [18, 60] },
  { name: 'Critical', state: 'critical', values: [6, 60] }
] as const;

/**
 * One-line bars in every state, horizontal (5 × 1 cells) and turned (1 × 6), with end labels, a band
 * and a recent range they have no room for, the fill short of the
 * label and past it: the top line is inked over the fill in the widget's own colour (red when
 * critical), so it reads wherever the fill passes.
 */
export const OneLine: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
        <div
          style={{
            ...assignInlineVars({ [cell]: `${STORY_CELL}px`, [pageCell]: `${STORY_CELL}px` }),
            display: 'grid',
            gap: '24px'
          }}
        >
          {oneLineStates.map(row => (
            <div key={row.name} style={{ alignItems: 'start', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ font: '12px monospace', opacity: 0.7, width: '100%' }}>{row.name}</div>
              {row.values.flatMap(value =>
                barOrientations.map(orientation => (
                  <div
                    key={`${value}-${orientation}`}
                    style={
                      orientation === 'horizontal'
                        ? { height: `${STORY_CELL}px`, width: `${5 * STORY_CELL}px` }
                        : { height: `${6 * STORY_CELL}px`, width: `${STORY_CELL}px` }
                    }
                  >
                    <CornerBox>
                      <Bar
                        characters={3}
                        ends={['0', '100']}
                        label='Shield front'
                        max={100}
                        min={0}
                        number={formatNumber(value, { locale: 'en' })}
                        orientation={orientation}
                        recent={<RecentRange high={value + 6} low={Math.max(0, value - 8)} />}
                        state={row.state}
                        thresholds={signals.fuel.thresholds}
                        unit='%'
                        value={value}
                      />
                    </CornerBox>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </Box>
    );
  }
};

const windows = [
  { name: 'No history', seconds: 0 },
  { name: 'History, 10 s', seconds: 10 },
  { name: 'History, 5 min', seconds: 300 }
];

/**
 * History as a recent range: off, over 10 s (a new Bar's default) and over 5 min; its parts past a
 * threshold take its colour.
 */
export const History: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      columns={windows.map(entry => entry.name)}
      rows={signalNames.map(name => {
        const signal: Signal = signals[name];
        const { history, value } = fixed(name);

        return {
          name: signal.label,
          cells: windows.map(entry => (
            <CornerBox key={entry.name}>
              <Bar
                {...barProps(signal, value)}
                recent={entry.seconds ? recentOf(signal, history, entry.seconds) : undefined}
              />
            </CornerBox>
          ))
        };
      })}
      size={cells.vertical}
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
  orientation: BarOrientation;
  /** Without a recent range, to compare what one costs. */
  rangeless?: boolean | undefined;
  signal: Signal;
  steady: boolean;
};

/**
 * A live bar, its state held for a second as the app holds a binding's state (0023), its number
 * steadied when asked (0018); the fill always follows the value.
 */
function LiveBar({ live, orientation, rangeless = false, signal, steady }: LiveBarProps) {
  const shown = useSteadyNumber(live.value, {
    limit: steady ? signal.steadyUpTo : undefined,
    perSecond: undefined,
    step: 10 ** -(signal.decimals ?? 0)
  });
  const bar = barProps(signal, live.value, shown);
  const held = useHeldStates({ value: bar.state ?? 'normal' }, { value: HOLD_SECONDS });

  return (
    <CornerBox>
      <Bar
        {...bar}
        orientation={orientation}
        recent={rangeless ? undefined : <HistoryRange recorded={live.history} seconds={10} />}
        state={held['value']}
      />
    </CornerBox>
  );
}

const MANY = 24;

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

function ManyBars({ rangeless, themeName }: { rangeless: boolean; themeName: unknown }) {
  const live = useLiveSignals();
  const rate = useFrameRate();
  const theme = findStorybookTheme(themeName);

  return (
    <Box className={root} cssVariables={applyTokens(theme?.tokens)} padding='4x'>
      <div style={{ font: '12px monospace', marginBottom: '8px', opacity: 0.7 }}>{rate} frames a second</div>
      <div
        style={{
          display: 'grid',
          gap: '8px',
          gridAutoRows: '200px',
          gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))'
        }}
      >
        {Array.from({ length: MANY }, (_, index) => {
          const name = signalNames[index % signalNames.length] ?? 'fuel';

          return (
            <LiveBar
              key={index}
              live={live[name]}
              orientation='vertical'
              rangeless={rangeless}
              signal={signals[name]}
              steady={false}
            />
          );
        })}
      </div>
    </Box>
  );
}

/**
 * Load: 24 live Bars with a 10 s recent range each, more than a page on a tablet shows, with the
 * browser's frames a second, to try on a phone or tablet.
 */
export const Many: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <ManyBars rangeless={false} themeName={context.globals['theme']} />
};

/** The same 24 live Bars without recent ranges, to compare what the ranges cost. */
export const ManyWithoutRanges: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <ManyBars rangeless themeName={context.globals['theme']} />
};

function LiveComparison({ orientation, themeName }: { orientation: BarOrientation; themeName: string }) {
  const live = useLiveSignals();

  return (
    <Comparison
      columns={signalNames.map(name => signals[name].label)}
      rows={[false, true].map(steady => ({
        name: steady ? 'Steady numbers' : 'Live',
        cells: signalNames.map(name => (
          <LiveBar key={name} live={live[name]} orientation={orientation} signal={signals[name]} steady={steady} />
        ))
      }))}
      size={orientation === 'vertical' ? { columns: 2, rows: 6 } : cells.horizontal}
      themeName={themeName}
    />
  );
}

/**
 * Live values, fed a value a tick like the game's feed, with a 10 s recent range: as they come, and
 * with steady numbers (up to 1 %, 2 °C and 0.3 g).
 */
export const LiveVertical: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LiveComparison orientation='vertical' themeName={String(context.globals['theme'] ?? '')} />
  )
};

/** Live values on horizontal bars. */
export const LiveHorizontal: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <LiveComparison orientation='horizontal' themeName={String(context.globals['theme'] ?? '')} />
  )
};
