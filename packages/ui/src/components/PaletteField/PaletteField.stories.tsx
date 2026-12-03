import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState, type ComponentProps } from 'react';
import { expect, screen, userEvent, waitFor } from 'storybook/test';

import { mfdiy } from '../../styles/themes/mfdiy.js';

import { PaletteField, type PaletteGroup } from './PaletteField.js';

/** PaletteField is controlled; in a story, something has to hold the colour, like a page would. */
function PickablePaletteField({ onChange, value: initialValue, ...restProps }: ComponentProps<typeof PaletteField>) {
  const [value, setValue] = useState(initialValue);

  return (
    <PaletteField
      {...restProps}
      onChange={next => {
        setValue(next);
        onChange(next);
      }}
      value={value}
    />
  );
}

const scales = ['neutral', 'accent', 'warning', 'critical'] as const;
const steps = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** The brand theme's scales, as a theme's palette. */
const groups: PaletteGroup[] = scales.map(scale => ({
  label: scale,
  colors: steps.map(step => ({
    color: mfdiy[`${scale}.${step}`],
    label: `${scale}.${step}`,
    value: `${scale}.${step}`
  }))
}));

const meta = {
  title: 'Components / PaletteField',
  component: PaletteField,
  argTypes: {
    clearable: { control: { type: 'boolean' } },
    description: { control: { type: 'text' } },
    disabled: { control: { type: 'boolean' } },
    groups: { control: false },
    label: { control: { type: 'text' } },
    placeholder: { control: false },
    value: { control: { type: 'text' } }
  },
  args: {
    clearable: false,
    description: undefined,
    disabled: false,
    groups,
    label: 'Label',
    onChange: () => undefined,
    placeholder: undefined,
    value: null
  },
  // Keyed on the control, so changing `value` in the controls panel starts the field over.
  render: args => <PickablePaletteField {...args} key={String(args.value)} />,
  decorators: [
    Story => (
      <div style={{ width: '280px' }}>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof PaletteField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing picked, with every prop at its default. */
export const Default = {} satisfies Story;

export const Picked = { args: { label: 'line', value: 'neutral.5' } } satisfies Story;

/** Empty, it shows what it follows: the colour it would have, and its name. */
export const Following = {
  args: { label: 'surface', placeholder: { color: mfdiy['neutral.1'], text: 'background' } }
} satisfies Story;

/** Clearable: a button beside the field empties it, so it follows again. */
export const Clearable = {
  args: {
    clearable: true,
    label: 'line',
    placeholder: { color: mfdiy['neutral.4'], text: 'neutral.4' },
    value: 'neutral.5'
  }
} satisfies Story;

/** A colour from outside the palette, such as a hex a theme already holds, shows as it is until one is picked. */
export const Custom = { args: { label: 'line', value: '#a9a59b' } } satisfies Story;

export const Disabled = { args: { disabled: true, label: 'line', value: 'neutral.5' } } satisfies Story;

/** Open: the steps across, a row per scale, the picked colour marked. */
export const Open = {
  tags: ['!dev'],
  args: { label: 'line', value: 'neutral.5' },
  play: async () => {
    await userEvent.click(screen.getByRole('combobox', { name: 'line' }));
    await expect(await screen.findByRole('option', { name: 'critical.9' })).toBeVisible();
  }
} satisfies Story;

/** Picking a colour closes the palette and shows its name. */
export const ClickPicks = {
  tags: ['!dev', '!visual'],
  args: { label: 'line', value: 'neutral.5' },
  play: async () => {
    const field = screen.getByRole('combobox', { name: 'line' });

    await userEvent.click(field);
    await userEvent.click(await screen.findByRole('option', { name: 'accent.3' }));

    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    await expect(field).toHaveTextContent('accent.3');
  }
} satisfies Story;

/** The keyboard opens it on the picked colour, moves through the palette and picks. */
export const KeyboardPicks = {
  tags: ['!dev', '!visual'],
  args: { label: 'line', value: 'neutral.5' },
  play: async () => {
    const field = screen.getByRole('combobox', { name: 'line' });

    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'neutral.5' })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('option', { name: 'neutral.6' })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Enter}');

    await waitFor(() => expect(field).toHaveTextContent('neutral.6'));
  }
} satisfies Story;

/** Clearing empties the field, shows what it follows again, and leaves focus on the field. */
export const ClearEmpties = {
  tags: ['!dev', '!visual'],
  args: {
    clearable: true,
    label: 'line',
    placeholder: { color: mfdiy['neutral.4'], text: 'neutral.4' },
    value: 'neutral.5'
  },
  play: async () => {
    const field = screen.getByRole('combobox', { name: 'line' });

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

    await expect(field).toHaveTextContent('neutral.4');
    await expect(field).toHaveFocus();
  }
} satisfies Story;
