import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState, type ComponentProps } from 'react';
import { expect, screen, userEvent } from 'storybook/test';

import { Box } from '../Box/Box.js';
import { TextButton } from '../TextButton/TextButton.js';

import { ChoiceCards } from './ChoiceCards.js';

/** ChoiceCards is controlled; in a story, something has to hold the choice, like a page would. */
function ChoosableChoiceCards({ onChange, value: initialValue, ...restProps }: ComponentProps<typeof ChoiceCards>) {
  const [value, setValue] = useState(initialValue);

  return (
    <ChoiceCards
      {...restProps}
      onChange={next => {
        setValue(next);
        onChange(next);
      }}
      value={value}
    />
  );
}

const themes = ['Cherenkov', 'Amber CRT', 'Paper'].map(label => ({
  label,
  preview: <Box style={{ aspectRatio: '16 / 10', backgroundColor: '#9993' }} />,
  value: label.toLowerCase().replace(' ', '-')
}));

const meta = {
  title: 'Components / ChoiceCards',
  component: ChoiceCards,
  argTypes: {
    description: { control: { type: 'text' } },
    impliedValue: { control: { type: 'select' }, options: [undefined, ...themes.map(theme => theme.value)] },
    items: { control: false },
    label: { control: { type: 'text' } },
    note: { control: false },
    value: { control: { type: 'select' }, options: [null, ...themes.map(theme => theme.value)] }
  },
  args: {
    description: undefined,
    impliedValue: undefined,
    items: themes,
    label: 'Label',
    note: undefined,
    onChange: () => undefined,
    value: null
  },
  // Keyed on the control, so changing `value` in the controls panel starts the field over.
  render: args => <ChoosableChoiceCards {...args} key={String(args.value)} />,
  parameters: { width: 320 },
  decorators: [
    (Story, { parameters }) => (
      <Box style={{ width: `${String(parameters['width'])}px` }}>
        <Story />
      </Box>
    )
  ]
} satisfies Meta<typeof ChoiceCards>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing chosen yet, with every prop at its default. */
export const Default = {} satisfies Story;

export const Chosen = { args: { label: 'Theme', value: 'amber-crt' } } satisfies Story;

/** Nothing chosen, so the choice made elsewhere shows through: its card is dashed, as a page's theme from its profile. */
export const Implied = {
  args: {
    impliedValue: 'amber-crt',
    label: 'Theme',
    note: (
      <>
        Uses the <TextButton onClick={() => undefined}>profile’s theme</TextButton>.
      </>
    )
  }
} satisfies Story;

/** Wide enough, the cards share a row. */
export const Wide = {
  args: { label: 'Theme', value: 'cherenkov' },
  parameters: { width: 400 }
} satisfies Story;

export const ClickChooses = {
  tags: ['!dev', '!visual'],
  args: { label: 'Theme', value: 'cherenkov' },
  play: async () => {
    await userEvent.click(screen.getByRole('radio', { name: 'Paper' }));
    await expect(screen.getByRole('radio', { name: 'Paper' })).toBeChecked();
    await expect(screen.getByRole('radio', { name: 'Cherenkov' })).not.toBeChecked();
  }
} satisfies Story;
