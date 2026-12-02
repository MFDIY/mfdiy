import type { Meta, StoryObj } from '@storybook/react-vite';

import { expect, fn, screen, userEvent } from 'storybook/test';

import { Box } from '../Box/Box.js';
import { Text } from '../Text/Text.js';

import { TextButton } from './TextButton.js';

const meta = {
  title: 'Components / TextButton',
  component: TextButton,
  argTypes: { children: { control: { type: 'text' } } },
  args: { children: 'Lorem ipsum', onClick: () => undefined },
  decorators: [
    Story => (
      <Text variant='body'>
        <Story />
      </Text>
    )
  ]
} satisfies Meta<typeof TextButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

/** In running text, as on a page's theme: it reads as a link, and does something in place. */
export const InSentence = {
  render: args => (
    <Text color='text.dim' variant='body'>
      Overrides the <TextButton {...args}>profile’s theme</TextButton>, Amber CRT.
    </Text>
  )
} satisfies Story;

/** Narrow, it wraps onto the next line with the sentence, as a link would. */
export const Wrapping = {
  render: args => (
    <Box style={{ width: '160px' }}>
      <Text color='text.dim' variant='body'>
        Overrides the <TextButton {...args}>profile’s own theme</TextButton>, Amber CRT.
      </Text>
    </Box>
  )
} satisfies Story;

/** It takes focus, and Enter and Space press it, as they would a button. */
export const KeyboardPresses = {
  tags: ['!dev', '!visual'],
  args: { onClick: fn() },
  play: async ({ args }) => {
    await userEvent.tab();
    await expect(screen.getByRole('button', { name: 'Lorem ipsum' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  }
} satisfies Story;
