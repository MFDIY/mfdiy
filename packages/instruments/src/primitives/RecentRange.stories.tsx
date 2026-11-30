import type { Meta, StoryObj } from '@storybook/react-vite';

import { Bar, barOrientations } from './Bar.js';
import { RecentRange } from './RecentRange.js';
import { mfdFrame } from './mfdFrame.js';

const meta = {
  title: 'Primitives / RecentRange',
  component: RecentRange,
  decorators: [
    (Story, context) => (
      <Bar
        ends={['0', '100']}
        label='Cooler temp'
        max={100}
        min={0}
        number={{ digits: '64', sign: '', value: 64, zeros: '' }}
        orientation={context.args.orientation}
        recent={<Story />}
        thresholds={context.args.thresholds}
        unit='°C'
        value={64}
      />
    ),
    mfdFrame
  ],
  parameters: { mfdFrameSize: { height: 240, width: 120 } },
  argTypes: {
    high: { control: { type: 'number' } },
    low: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    orientation: { control: 'select', options: barOrientations },
    thresholds: { control: false }
  },
  args: {
    high: 72,
    low: 41,
    max: 100,
    min: 0,
    orientation: 'vertical',
    thresholds: undefined
  }
} satisfies Meta<typeof RecentRange>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A value's lowest and highest lately, on the rail beside a Bar. */
export const Default = {} satisfies Story;

/** The part past a threshold takes its colour. */
export const PastAThreshold = {
  args: { high: 88, thresholds: { high: { critical: 85, warning: 70 } } }
} satisfies Story;
