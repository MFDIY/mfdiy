import type { Meta, StoryObj } from '@storybook/react-vite';

import { phosphor } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { fn } from 'storybook/test';

import { ThemeOverview } from './ThemeOverview.js';

const meta = {
  title: 'Builder / ThemeEditor / ThemeOverview',
  component: ThemeOverview,
  argTypes: {
    values: { control: false }
  },
  args: {
    onPick: fn(),
    values: phosphor
  },
  decorators: [
    Story => (
      <Box height='viewport'>
        <Story />
      </Box>
    )
  ]
} satisfies Meta<typeof ThemeOverview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The start of the theme editor's preview, which comes later (0028). */
export const Default = {} satisfies Story;
