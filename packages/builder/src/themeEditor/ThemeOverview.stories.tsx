import type { Meta, StoryObj } from '@storybook/react-vite';

import { cherenkov } from '@mfdiy/instruments';
import { Box, ScrollContainer } from '@mfdiy/ui/components';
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
    values: cherenkov
  },
  decorators: [
    Story => (
      <Box height='viewport'>
        <ScrollContainer hideEdges>
          <Box padding='4x'>
            <Story />
          </Box>
        </ScrollContainer>
      </Box>
    )
  ]
} satisfies Meta<typeof ThemeOverview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The theme editor's preview, as wide as a laptop's sheet: each widget's group wraps to the width. */
export const Default = {} satisfies Story;

/** As wide as a phone's sheet. */
export const Phone = {
  decorators: [
    Story => (
      <div style={{ width: '358px' }}>
        <Story />
      </div>
    )
  ]
} satisfies Story;
