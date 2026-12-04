import type { Thresholds } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Bar, type BarOrientation } from './Bar.js';
import { RecentRange } from './RecentRange.js';
import { mfdFrame } from './mfdFrame.js';

/** The Bar a story's range sits in, which gives it its scale, orientation and thresholds. */
type InBar = { orientation?: BarOrientation; thresholds?: Thresholds };

const meta = {
  title: 'Primitives / RecentRange',
  component: RecentRange,
  decorators: [
    (Story, context) => {
      const bar = (context.parameters['bar'] ?? {}) as InBar;

      return (
        <Bar
          ends={['0', '100']}
          label='Cooler temp'
          max={100}
          min={0}
          number={{ digits: '64', fraction: '', sign: '', value: 64, zeros: '' }}
          orientation={bar.orientation ?? 'vertical'}
          recent={<Story />}
          thresholds={bar.thresholds}
          unit='°C'
          value={64}
        />
      );
    },
    mfdFrame
  ],
  parameters: { mfdFrameSize: { height: 240, width: 120 } },
  argTypes: {
    high: { control: { type: 'number' } },
    low: { control: { type: 'number' } }
  },
  args: {
    high: 72,
    low: 41
  }
} satisfies Meta<typeof RecentRange>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A value's lowest and highest lately, on the rail beside a Bar. */
export const Default = {} satisfies Story;

/** The part past a threshold takes its colour. */
export const PastAThreshold = {
  args: { high: 88 },
  parameters: { bar: { thresholds: { high: { critical: 85, warning: 70 } } } }
} satisfies Story;

/** In a horizontal Bar the range runs along the rail above the track: the Bar hands it its orientation. */
export const Horizontal = {
  parameters: { bar: { orientation: 'horizontal' }, mfdFrameSize: { height: 120, width: 240 } }
} satisfies Story;
