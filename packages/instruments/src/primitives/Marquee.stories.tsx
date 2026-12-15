import type { Meta, StoryObj } from '@storybook/react-vite';

import { Box } from '@mfdiy/ui/components';
import { useState } from 'react';

import { referenceTheme } from '../layout/referenceScreen.js';
import { root } from '../theme/root.css.js';
import { findStorybookTheme } from '../theme/storybookThemes.js';
import { formatNumber } from '../widgets/format.js';

import { Bar } from './Bar.js';
import { CornerBox } from './CornerBox.js';
import { Marquee } from './Marquee.js';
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
    unit: { control: { type: 'text' } }
  },
  args: {
    children: 'Quantum fuel remaining',
    unit: undefined
  }
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

const en = (value: number, options: { decimals?: number; digits?: number } = {}) =>
  formatNumber(value, { ...options, locale: 'en' });

/**
 * A line that doesn't fit rests cut short. When it appears, it shows whole up to the line's end,
 * then scrolls once to show the rest and scrolls back (widgets/labels-and-legends.md). With reduced
 * motion, as in these screenshots, it stays cut.
 */
export const Default = {
  render: args => <Marquee {...args} labelClassName={labelClass} />
} satisfies Story;

/**
 * With a unit: it rests in its place at the end. While the text scrolls, the unit starts out of
 * view and comes in at the end of the text; it then stays in its place as the text scrolls back.
 */
export const WithUnit = {
  args: { unit: '%' },
  render: args => <Marquee {...args} gap='1x' labelClassName={labelClass} unitClassName={labelClass} />
} satisfies Story;

const readouts = [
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
function PhonePage({ themeName }: { themeName: string }) {
  const theme = findStorybookTheme(themeName);
  const [opened, setOpened] = useState(0);

  return (
    <Box display='flex' flexDirection='column' gap='2x'>
      <Box padding='4x' paddingBottom='none'>
        <button onClick={() => setOpened(count => count + 1)} type='button'>
          Open page again
        </button>
      </Box>
      <Box className={root} cssVariables={referenceTheme(theme?.tokens)} key={opened} padding='4x'>
        <div style={{ display: 'grid', gap: '8px', gridAutoRows: '72px', gridTemplateColumns: 'repeat(4, 80px)' }}>
          {readouts.map(widget => (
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
    </Box>
  );
}

/**
 * A phone's page as it opens: every cut label scrolls at once, 2 s after the page opens, and rests
 * again (widgets/labels-and-legends.md). Turn reduced motion off to see it move; "Open page again"
 * replays it.
 */
export const Live: Story = {
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  render: (_args, context) => <PhonePage themeName={String(context.globals['theme'] ?? '')} />
};
