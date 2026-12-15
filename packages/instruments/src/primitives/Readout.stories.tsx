import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';
import { Fragment, useEffect, useState } from 'react';

import { referenceTheme } from '../layout/referenceScreen.js';
import { root } from '../theme/root.css.js';
import { findStorybookTheme } from '../theme/storybookThemes.js';
import { formatNumber } from '../widgets/format.js';

import { Bar } from './Bar.js';
import { Comparison, STORY_CELL } from './Comparison.js';
import { CornerBox } from './CornerBox.js';
import { numberWidth } from './Digits.js';
import { Pressable } from './Pressable.js';
import { Readout, readoutStates, type ReadoutProps } from './Readout.js';
import { mfdFrame } from './mfdFrame.js';

const meta = {
  title: 'Primitives / Readout',
  component: Readout,
  decorators: [mfdFrame],
  argTypes: {
    boxed: { control: { type: 'boolean' } },
    characters: { control: { type: 'number', min: 0, max: 16 } },
    decimals: { control: { type: 'number', min: 0, max: 3 } },
    label: { control: { type: 'text' } },
    state: { control: 'select', options: readoutStates },
    unit: { control: { type: 'text' } },
    value: { control: false }
  },
  args: {
    boxed: false,
    characters: undefined,
    decimals: undefined,
    label: 'Readout',
    state: undefined,
    unit: undefined,
    value: '—'
  }
} satisfies Meta<typeof Readout>;

export default meta;
type Story = StoryObj<typeof meta>;

const en = (value: number, options: { decimals?: number; digits?: number } = {}) =>
  formatNumber(value, { ...options, locale: 'en' });

/** A value as text, with no value yet. */
export const Default = {} satisfies Story;

/**
 * Numbers are right-aligned so the last digit never moves (design/numbers.md). The unit shares the
 * top line with the label, so the number gets the whole width, sized for the most its signal can show
 * (`1400`).
 */
export const WithUnit = {
  args: { boxed: true, characters: 4, label: 'SCM speed', unit: 'm/s', value: en(212) }
} satisfies Story;

/** Padded to four digits: the leading zeros are dimmer than the digits that count (design/numbers.md). */
export const LeadingZeros = {
  args: { boxed: true, characters: 4, label: 'SCM speed', unit: 'm/s', value: en(212, { digits: 4 }) }
} satisfies Story;

export const Negative = {
  args: { boxed: true, characters: 5, label: 'G-force', unit: 'g', value: en(-1.5, { decimals: 1 }) }
} satisfies Story;

/** Text is left-aligned, sized for the longest option. */
export const Text = { args: { boxed: true, characters: 3, label: 'Master mode', value: 'SCM' } } satisfies Story;

/** No value yet: a dash in each place, so nothing jumps when one arrives. */
export const NoValue = {
  args: { boxed: true, characters: 4, label: 'SCM speed', unit: 'm/s', value: null }
} satisfies Story;

/** Warning: the whole number turns amber, its leading zeros dimmer. */
export const Warning = {
  args: { boxed: true, characters: 3, label: 'Quantum fuel', state: 'warning', unit: '%', value: en(18, { digits: 3 }) }
} satisfies Story;

/** Critical: the whole readout turns red, like an annunciator, as red digits on black are hard to read. */
export const Critical = {
  args: { boxed: true, characters: 3, label: 'Hull', state: 'critical', unit: '%', value: en(9, { digits: 3 }) }
} satisfies Story;

/** Without a box, only the value and its label show. */
export const Bare = {
  args: { characters: 4, label: 'SCM speed', unit: 'm/s', value: en(212) }
} satisfies Story;

const shapes = [
  { name: 'Small', height: 96, width: 120 },
  { name: 'Square', height: 160, width: 160 },
  { name: 'Default', height: 120, width: 240 },
  { name: 'Tall', height: 240, width: 120 },
  { name: 'Strip', height: 64, width: 400 },
  { name: 'Large', height: 280, width: 440 }
] as const;

function Shapes({ readout, themeName }: { readout: ReadoutProps; themeName: string }) {
  const theme = findStorybookTheme(themeName);

  return (
    <Box className={root} cssVariables={referenceTheme(theme?.tokens)} padding='4x'>
      <div style={{ alignItems: 'start', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        {shapes.map(shape => (
          <div key={shape.name} style={{ display: 'grid', gap: '4px' }}>
            <div style={{ font: '12px monospace', opacity: 0.7 }}>{shape.name}</div>
            <div style={{ height: `${shape.height}px`, width: `${shape.width}px` }}>
              <CornerBox>
                <Readout {...readout} />
              </CornerBox>
            </div>
          </div>
        ))}
      </div>
    </Box>
  );
}

/**
 * The number fills the width for the characters it's sized for, up to the height left under the
 * label. In a cell at least three times as wide as it's high, the label moves to its left.
 */
export const CellShapes: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  args: { boxed: true, characters: 4, label: 'SCM speed', unit: 'm/s', value: en(212, { digits: 4 }) },
  render: (args, context) => <Shapes readout={args} themeName={String(context.globals['theme'] ?? '')} />
};

const cases: { name: string; props: ReadoutProps }[] = [
  { name: 'Normal', props: { characters: 4, label: 'SCM speed', unit: 'm/s', value: en(212, { digits: 4 }) } },
  {
    name: 'Warning',
    props: { characters: 3, label: 'Fuel', state: 'warning', unit: '%', value: en(18, { digits: 3 }) }
  },
  {
    name: 'Critical',
    props: { characters: 3, label: 'Hull', state: 'critical', unit: '%', value: en(9, { digits: 3 }) }
  },
  { name: 'No value', props: { characters: 4, label: 'Altitude', unit: 'm', value: null } },
  { name: 'Text', props: { characters: 3, label: 'Mode', value: 'SCM' } }
];

function inCornerBox(content: ReactNode, pressable: boolean) {
  return pressable ? <Pressable onPress={() => undefined}>{content}</Pressable> : <CornerBox>{content}</CornerBox>;
}

/** Every state, boxed and bare, without and with an action; a row of readouts lines up on label and value. */
export const States: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <Comparison
      columns={cases.map(entry => entry.name)}
      rows={[true, false].flatMap(boxed =>
        [false, true].map(pressable => ({
          name: `${boxed ? 'Boxed' : 'Bare'}${pressable ? ', with an action' : ''}`,
          cells: cases.map(entry => (
            <Fragment key={entry.name}>{inCornerBox(<Readout {...entry.props} boxed={boxed} />, pressable)}</Fragment>
          ))
        }))
      )}
      size={{ columns: 4, rows: 2 }}
      themeName={String(context.globals['theme'] ?? '')}
    />
  )
};

type DecimalValues = { gForce: number; hull: number; shield: number; track: number };

const stillValues: DecimalValues = { gForce: -2.45, hull: 6.5, shield: 72.5, track: 52.5 };

/** The values at a moment: each drifts around its still value at its own pace, the g-force jittering too. */
function valuesAt(seconds: number): DecimalValues {
  return {
    gForce: stillValues.gForce + 1.2 * Math.sin(seconds * 0.9) + 0.04 * Math.sin(seconds * 23),
    hull: stillValues.hull + 2 * Math.sin(seconds * 0.7),
    shield: stillValues.shield + 8 * Math.sin(seconds * 0.5),
    track: stillValues.track + 20 * Math.sin(seconds * 0.3)
  };
}

const TICK_MS = 100;

/** Stories only: the values, changing 10 times a second, as telemetry does. */
function useDriftingValues(): DecimalValues {
  const [values, setValues] = useState(stillValues);

  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => setValues(valuesAt((performance.now() - start) / 1000)), TICK_MS);

    return () => clearInterval(timer);
  }, []);

  return values;
}

function decimalCases(values: DecimalValues): { content: ReactNode; name: string; rows: number }[] {
  const gForce = {
    characters: numberWidth(en(-5, { decimals: 2 })),
    label: 'G-force',
    unit: 'g',
    value: en(values.gForce, { decimals: 2 })
  };
  const shield = {
    characters: numberWidth(en(100, { decimals: 1 })),
    label: 'Shield front',
    max: 100,
    min: 0,
    unit: '%'
  };
  const tenths = (value: number) => en(value, { decimals: 1 });

  return [
    { name: 'Readout', rows: 3, content: <Readout {...gForce} boxed /> },
    { name: 'Warning', rows: 3, content: <Readout {...gForce} boxed state='warning' /> },
    { name: 'Critical', rows: 3, content: <Readout {...gForce} boxed state='critical' /> },
    { name: 'Bare', rows: 3, content: <Readout {...gForce} /> },
    { name: 'No value', rows: 3, content: <Readout {...gForce} boxed decimals={2} value={null} /> },
    {
      name: 'Bar',
      rows: 3,
      content: <Bar {...shield} ends={['0', '100']} number={tenths(values.shield)} value={values.shield} />
    },
    {
      name: 'Bar, critical',
      rows: 3,
      content: <Bar {...shield} ends={['0', '100']} number={tenths(values.hull)} state='critical' value={values.hull} />
    },
    {
      name: 'Bar, over its track',
      rows: 1,
      content: <Bar {...shield} number={tenths(values.track)} value={values.track} />
    },
    {
      name: 'Bar, no value',
      rows: 3,
      content: <Bar {...shield} decimals={1} ends={['0', '100']} number={null} value={null} />
    }
  ];
}

function DecimalsExamples({ themeName, values }: { themeName: string; values: DecimalValues }) {
  const theme = findStorybookTheme(themeName);

  return (
    <Box className={root} cssVariables={referenceTheme(theme?.tokens)} padding='4x'>
      <div style={{ alignItems: 'start', display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        {decimalCases(values).map(entry => (
          <div key={entry.name} style={{ display: 'grid', gap: '4px' }}>
            <div style={{ font: '12px monospace', opacity: 0.7 }}>{entry.name}</div>
            <div style={{ height: `${entry.rows * STORY_CELL}px`, width: `${5 * STORY_CELL}px` }}>
              <CornerBox>{entry.content}</CornerBox>
            </div>
          </div>
        ))}
      </div>
    </Box>
  );
}

function LiveDecimals({ themeName }: { themeName: string }) {
  return <DecimalsExamples themeName={themeName} values={useDriftingValues()} />;
}

/**
 * Decimals without a decimal separator (widgets/digits.md): smaller, on the whole digits' baseline,
 * and counted smaller when a widget sizes its digits, on a Readout in every state and on Bars,
 * including one too short for anything but its track; with no value yet, their dashes are smaller
 * too. The values change 10 times a second, so the decimals' drums roll.
 */
/**
 * Every state in Phosphor CRT, a monochrome theme: warning fills (`warning.fill`), as critical does,
 * and critical is told from it by its blink; letters and digits bloom (`text.glow`).
 */
export const StatesOnPhosphorCrt: Story = { ...States, globals: { theme: 'Phosphor CRT' } };

export const Decimals: Story = {
  tags: ['!autodocs', '!visual'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <LiveDecimals themeName={String(context.globals['theme'] ?? '')} />
};

/** `Decimals` held still, for its screenshot. */
export const DecimalsStill: Story = {
  tags: ['!autodocs', '!dev'],
  parameters: { mfdFrame: false },
  render: (_args, context) => (
    <DecimalsExamples themeName={String(context.globals['theme'] ?? '')} values={stillValues} />
  )
};
