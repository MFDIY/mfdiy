import type { Thresholds } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Bar, type BarState } from '../primitives/Bar.js';
import { Comparison } from '../primitives/Comparison.js';
import { CornerBox } from '../primitives/CornerBox.js';
import { Label } from '../primitives/Label.js';
import { Light } from '../primitives/Light.js';
import { Pressable } from '../primitives/Pressable.js';
import { Readout, type ReadoutState } from '../primitives/Readout.js';
import { formatNumber } from '../widgets/format.js';

import { ThemePreview } from './ThemePreview.js';
import { candidateThemeOptions, themeOptions } from './themes.js';

/**
 * Candidates for more standard themes (2026-12-07), beside the four that ship, so the maintainer
 * can pick which join them. Temporary: once chosen, the winners move into `themeOptions` and this
 * page goes.
 */
const meta = {
  title: 'Theme / Candidates',
  tags: ['!autodocs'],
  parameters: { mfdFrame: false }
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const en = (value: number, options: { decimals?: number; digits?: number } = {}) =>
  formatNumber(value, { ...options, locale: 'en' });

const states = ['normal', 'warning', 'critical'] as const;

const readouts: Record<(typeof states)[number], { label: string; value: number }> = {
  normal: { label: 'SCM speed', value: 212 },
  warning: { label: 'Quantum fuel', value: 18 },
  critical: { label: 'Hull', value: 9 }
};

const bars: Record<(typeof states)[number], { label: string; value: number }> = {
  normal: { label: 'Shield front', value: 72 },
  warning: { label: 'Quantum fuel', value: 18 },
  critical: { label: 'Hull', value: 9 }
};

const thresholds: Thresholds = { low: { critical: 10, warning: 25 } };

const lights = { normal: 'on', warning: 'warning', critical: 'critical' } as const;

/** The same widgets in one theme: a Readout, a Bar and a Light at each level, then a Light off and two Labels. */
function Specimen({ name }: { name: string }) {
  return (
    <Comparison
      columns={['Normal', 'Warning', 'Critical']}
      rows={[
        {
          name,
          cells: states.map(state => (
            <CornerBox key={state}>
              <Readout
                boxed
                characters={4}
                label={readouts[state].label}
                state={state as ReadoutState}
                unit={state === 'normal' ? 'm/s' : '%'}
                value={en(readouts[state].value, { digits: state === 'normal' ? 4 : 3 })}
              />
            </CornerBox>
          ))
        },
        {
          name: 'Bar',
          cells: states.map(state => (
            <CornerBox key={state}>
              <Bar
                characters={3}
                ends={['0', '100']}
                label={bars[state].label}
                max={100}
                min={0}
                number={en(bars[state].value)}
                state={state as BarState}
                thresholds={thresholds}
                unit='%'
                value={bars[state].value}
              />
            </CornerBox>
          ))
        },
        {
          name: 'Light',
          cells: states.map(state => (
            <Pressable current={state === 'normal'} key={state} onPress={() => undefined}>
              <Light label={readouts[state].label} state={lights[state]} />
            </Pressable>
          ))
        },
        {
          name: 'Off, keys',
          cells: [
            <Pressable key='off' onPress={() => undefined}>
              <Light label='Gear' state='off' />
            </Pressable>,
            <Pressable key='key' onPress={() => undefined}>
              <Label text='Request landing' />
            </Pressable>,
            <CornerBox key='label'>
              <Label align='start' text='Power distribution' />
            </CornerBox>
          ]
        }
      ]}
      size={{ columns: 3, rows: 2 }}
      themeName={name}
    />
  );
}

const shipped = themeOptions.map(option => option.theme);
const candidates = candidateThemeOptions.map(option => option.theme);

const specimens = (themes: typeof shipped) => (
  <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(2, max-content)' }}>
    {themes.map(theme => (
      <Specimen key={theme.name} name={theme.name} />
    ))}
  </div>
);

/** Every candidate's widgets, at each level. */
export const SideBySide: Story = { render: () => specimens(candidates) };

/** The candidates, then the standard themes, to judge them beside what ships. Taller than a screenshot. */
export const WithStandardThemes: Story = {
  tags: ['!visual'],
  render: () => specimens([...candidates, ...shipped])
};

/** The candidates' cards, as the theme picker shows them, after the standard themes'. */
export const Cards: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(4, 160px)' }}>
      {[...shipped, ...candidates].map(theme => (
        <ThemePreview key={theme.name} theme={theme} />
      ))}
    </div>
  )
};

/** One candidate at a time, picked here rather than in the toolbar. */
export const KittyCat: Story = { render: () => <Specimen name='Kitty Cat' /> };

export const Halide: Story = { render: () => <Specimen name='Halide' /> };

export const Safelight: Story = { render: () => <Specimen name='Safelight' /> };

export const Fluorite: Story = { render: () => <Specimen name='Fluorite' /> };
