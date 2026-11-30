import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';
import { useState } from 'react';

import { applyTokens } from '../theme/applyTokens.js';
import { root } from '../theme/root.css.js';
import { builtInThemes } from '../theme/themes.js';
import { formatNumber } from '../widgets/format.js';

import { Bar } from './Bar.js';
import { Comparison } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import {
  defaultMarqueeSketch,
  Marquee,
  MarqueeProvider,
  marqueeOrders,
  marqueeReturns,
  marqueeUnits,
  type MarqueeSketch
} from './Marquee.js';
import { Readout } from './Readout.js';
import { mfdFrame } from './mfdFrame.js';
import { label as labelClass } from './shared.css.js';

const meta = {
  title: 'Primitives / Marquee',
  component: Marquee,
  decorators: [mfdFrame],
  parameters: { mfdFrameSize: { height: 24, width: 120 } },
  argTypes: {
    children: { control: { type: 'text' } },
    suffix: { control: { type: 'text' } }
  },
  args: {
    children: 'Quantum fuel remaining',
    suffix: undefined
  }
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

const en = (value: number, options: { decimals?: number; digits?: number } = {}) =>
  formatNumber(value, { ...options, locale: 'en' });

/**
 * A line that doesn't fit is cut short; when it appears, it scrolls once to show the rest, then
 * rests (0018). With reduced motion, as in these screenshots, it stays cut.
 */
export const Default = {
  render: args => <Marquee {...args} className={labelClass} />
} satisfies Story;

/** Opens the page again, as switching to it does, so every marquee on it scrolls again. */
function Replay({ children, themeName }: { children: (run: number) => ReactNode; themeName: string }) {
  const theme = builtInThemes.find(candidate => candidate.name === themeName) ?? builtInThemes[0];
  const [run, setRun] = useState(0);

  return (
    <Box display='flex' flexDirection='column' gap='2x'>
      <Box padding='4x' paddingBottom='none'>
        <button onClick={() => setRun(count => count + 1)} type='button'>
          Open page again
        </button>
      </Box>
      <Box className={root} cssVariables={applyTokens(theme?.tokens)} key={run}>
        {children(run)}
      </Box>
    </Box>
  );
}

const page = [
  { characters: 3, label: 'Quantum fuel', unit: '%', value: en(62, { digits: 3 }), width: 1 },
  { characters: 4, label: 'SCM speed', unit: 'm/s', value: en(212, { digits: 4 }), width: 1 },
  { characters: 5, label: 'Distance to quantum target', unit: 'km', value: en(18_250), width: 2 },
  { characters: 3, label: 'Shields, front face', unit: '%', value: en(88, { digits: 3 }), width: 1 },
  { characters: 4, label: 'Power to weapons', unit: 'MW', value: en(1.2, { decimals: 1 }), width: 1 },
  { characters: 3, label: 'Hull', unit: '%', value: en(97, { digits: 3 }), width: 1 },
  { characters: 2, label: 'Countermeasures, decoys', unit: undefined, value: en(12), width: 1 }
] as const;

const bars = [
  { label: 'Hydrogen fuel', unit: '%', value: 74 },
  { label: 'Cooler temperature', unit: '°C', value: 58 },
  { label: 'Missiles remaining', unit: undefined, value: 40 }
] as const;

/** A phone's page, four columns of about 80 px, with labels that fit and labels that don't. */
function PhonePage({ sketch }: { sketch: MarqueeSketch }) {
  return (
    <MarqueeProvider sketch={sketch}>
      <Box padding='4x'>
        <div style={{ display: 'grid', gap: '8px', gridAutoRows: '72px', gridTemplateColumns: 'repeat(4, 80px)' }}>
          {page.map(widget => (
            <div key={widget.label} style={{ gridColumn: `span ${widget.width}` }}>
              <CornerBox>
                <Readout
                  boxed
                  characters={widget.characters}
                  label={widget.label}
                  unit={widget.unit}
                  value={widget.value}
                />
              </CornerBox>
            </div>
          ))}
          {bars.map(bar => (
            <div key={bar.label} style={{ gridRow: 'span 3' }}>
              <CornerBox>
                <Bar
                  characters={3}
                  label={bar.label}
                  max={100}
                  min={0}
                  number={en(bar.value, { digits: 3 })}
                  unit={bar.unit}
                  value={bar.value}
                />
              </CornerBox>
            </div>
          ))}
        </div>
      </Box>
    </MarqueeProvider>
  );
}

type SketchArgs = MarqueeSketch;

/**
 * Temporary: try the marquee on a phone's page, with the choices still open in the controls (0018).
 * Turn reduced motion off to see it move.
 */
export const Live: StoryObj<SketchArgs> = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  argTypes: {
    order: { control: 'select', options: marqueeOrders },
    pauseAfter: { control: { type: 'number', min: 0, max: 5, step: 0.25 } },
    pauseBefore: { control: { type: 'number', min: 0, max: 5, step: 0.25 } },
    return: { control: 'select', options: marqueeReturns },
    speed: { control: { type: 'number', min: 1, max: 12, step: 0.5 } },
    unit: { control: 'select', options: marqueeUnits }
  },
  args: defaultMarqueeSketch,
  render: (args, context) => (
    <Replay themeName={String(context.globals['theme'] ?? '')}>{() => <PhonePage sketch={args} />}</Replay>
  )
};

function narrowReadout(sketch: MarqueeSketch, label: string, unit: string) {
  return (
    <MarqueeProvider sketch={sketch}>
      <CornerBox>
        <Readout boxed characters={3} label={label} unit={unit} value={en(62, { digits: 3 })} />
      </CornerBox>
    </MarqueeProvider>
  );
}

function narrowBar(sketch: MarqueeSketch, label: string, unit: string) {
  return (
    <MarqueeProvider sketch={sketch}>
      <CornerBox>
        <Bar characters={3} label={label} max={100} min={0} number={en(74, { digits: 3 })} unit={unit} value={74} />
      </CornerBox>
    </MarqueeProvider>
  );
}

function SketchComparison({
  cell,
  columns,
  sketches,
  themeName
}: {
  cell: { height: number; width: number };
  columns: readonly string[];
  sketches: readonly MarqueeSketch[];
  themeName: string;
}) {
  return (
    <Replay themeName={themeName}>
      {() => (
        <Comparison
          cell={cell}
          columns={columns}
          rows={[
            { cells: sketches.map(sketch => narrowReadout(sketch, 'Quantum fuel', '%')), name: 'Readout, %' },
            { cells: sketches.map(sketch => narrowReadout(sketch, 'SCM speed', 'm/s')), name: 'Readout, m/s' },
            { cells: sketches.map(sketch => narrowBar(sketch, 'Cooler temperature', '°C')), name: 'Bar' }
          ]}
          themeName={themeName}
        />
      )}
    </Replay>
  );
}

/**
 * Temporary: how the start comes back after the end has shown. Loop runs on until the start comes
 * round again; Back scrolls back, quicker; Fade fades out at the end and in at the start.
 */
export const CompareReturns: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SketchComparison
      cell={{ height: 96, width: 84 }}
      columns={marqueeReturns}
      sketches={marqueeReturns.map(choice => ({ ...defaultMarqueeSketch, return: choice }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

const speeds = [3, 4, 6] as const;

/** Temporary: how fast it scrolls, in ems a second, so the same letters a second at any size. */
export const CompareSpeeds: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SketchComparison
      cell={{ height: 96, width: 84 }}
      columns={speeds.map(speed => `${speed} em/s`)}
      sketches={speeds.map(speed => ({ ...defaultMarqueeSketch, speed }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

/**
 * Temporary: a unit leaving its label less than 3 ems. Joins: the unit leaves its place and scrolls
 * with the label, so it's seen at least once. Stays: the unit keeps its place, the label scrolls in
 * what's left. Both rest on the label's start.
 */
export const CompareUnits: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <SketchComparison
      cell={{ height: 96, width: 64 }}
      columns={marqueeUnits}
      sketches={marqueeUnits.map(unit => ({ ...defaultMarqueeSketch, unit }))}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};
