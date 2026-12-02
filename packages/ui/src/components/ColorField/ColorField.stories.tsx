import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState, type ComponentProps } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ColorField } from './ColorField.js';

/** ColorField is controlled; in a story, something has to hold the colour, like a page would. */
function EditableColorField({ value: initialValue, onChange, ...restProps }: ComponentProps<typeof ColorField>) {
  const [value, setValue] = useState(initialValue);

  return (
    <ColorField
      {...restProps}
      onChange={next => {
        setValue(next);
        onChange(next);
      }}
      value={value}
    />
  );
}

const meta = {
  title: 'Components / ColorField',
  component: ColorField,
  argTypes: {
    clearable: { control: { type: 'boolean' } },
    description: { control: { type: 'text' } },
    disabled: { control: { type: 'boolean' } },
    label: { control: { type: 'text' } },
    placeholder: { control: { type: 'object' } },
    value: { control: { type: 'text' } }
  },
  args: {
    clearable: false,
    description: undefined,
    disabled: false,
    label: 'Label',
    onChange: () => undefined,
    placeholder: undefined,
    value: ''
  },
  // Keyed on the control, so changing `value` in the controls panel starts the field over.
  render: args => <EditableColorField {...args} key={args.value} />,
  decorators: [
    Story => (
      <div style={{ width: '280px' }}>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every prop at its default, and empty. */
export const Default = {} satisfies Story;

export const Filled = { args: { label: 'Background', value: '#050806' } } satisfies Story;

/** Without a colour of its own, it shows the one it would have, and says where it comes from. */
export const Following = {
  args: {
    clearable: true,
    label: 'Labels',
    placeholder: { color: '#2a7a4b', text: 'Follows Dim text' }
  }
} satisfies Story;

/** A colour with alpha keeps it, as the browser's picker has none. */
export const WithAlpha = { args: { label: 'Glow', value: '#59ff9c80' } } satisfies Story;

export const Disabled = { args: { disabled: true, label: 'Background', value: '#050806' } } satisfies Story;

/** Half a colour isn't passed on: the field says what's wrong until it's whole. */
export const Typing = {
  args: { label: 'Background', onChange: fn(), value: '#050806' },
  play: async ({ args, canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox');

    await userEvent.clear(input);
    await userEvent.type(input, '#12');
    await expect(within(canvasElement).getByText('A colour in hex, such as #59ff9c.')).toBeVisible();
    await userEvent.type(input, '3');
    await expect(within(canvasElement).queryByText('A colour in hex, such as #59ff9c.')).toBeNull();
    await expect(args.onChange).toHaveBeenLastCalledWith('#123');
  }
} satisfies Story;
