import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState, type ComponentProps } from 'react';

import { ColorSwatch } from './ColorSwatch.js';

/** ColorSwatch is controlled; in a story, something has to hold the colour, like a page would. */
function EditableColorSwatch({ value: initialValue, onChange, ...restProps }: ComponentProps<typeof ColorSwatch>) {
  const [value, setValue] = useState(initialValue);

  return (
    <ColorSwatch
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
  title: 'Components / ColorSwatch',
  component: ColorSwatch,
  argTypes: {
    attached: { control: { type: 'boolean' } },
    disabled: { control: { type: 'boolean' } },
    label: { control: { type: 'text' } },
    value: { control: { type: 'text' } }
  },
  args: {
    attached: false,
    disabled: false,
    label: 'Pick a colour',
    onChange: () => undefined,
    value: ''
  },
  render: args => <EditableColorSwatch {...args} key={args.value} />,
  decorators: [
    Story => (
      <div style={{ width: '48px' }}>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof ColorSwatch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every prop at its default: no colour yet. */
export const Default = {} satisfies Story;

export const Filled = { args: { value: '#59ff9c' } } satisfies Story;

/** A row of a scale's nine steps, each its own swatch, filling the width it's given. */
export const Scale = {
  args: { value: '#59ff9c' },
  render: args => (
    <div style={{ display: 'grid', gap: '4px', gridTemplateColumns: 'repeat(9, 1fr)', width: '248px' }}>
      {['#030905', '#0f2017', '#19402c', '#246242', '#2e8758', '#3bad6f', '#49d685', '#59ff9c', '#bafece'].map(
        (value, index) => (
          <EditableColorSwatch {...args} key={value} label={`Step ${index + 1}`} value={value} />
        )
      )}
    </div>
  ),
  decorators: []
} satisfies Story;
