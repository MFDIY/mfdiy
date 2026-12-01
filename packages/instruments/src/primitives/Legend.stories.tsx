import type { Meta, StoryObj } from '@storybook/react-vite';

import { Legend, legendAligns } from './Legend.js';
import { mfdFrame } from './mfdFrame.js';

const meta = {
  title: 'Primitives / Legend',
  component: Legend,
  decorators: [mfdFrame],
  argTypes: {
    align: { control: 'select', options: legendAligns },
    text: { control: { type: 'text' } }
  },
  args: {
    align: undefined,
    text: 'Legend'
  }
} satisfies Meta<typeof Legend>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A legend, as large as its frame allows. */
export const Default = {} satisfies Story;

/** A long legend goes on two lines, then shrinks until its widest word fits. */
export const Long = { args: { text: 'Landing gear down' } } satisfies Story;
