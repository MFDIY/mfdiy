import type { Meta, StoryObj } from '@storybook/react-vite';

import { useState, type ComponentProps } from 'react';
import { expect, screen, userEvent } from 'storybook/test';

import { NumberField } from './NumberField.js';

/** NumberField is controlled; in a story, something has to hold the value, like a page would. */
function EditableNumberField({
  disabled: initialDisabled,
  onChange,
  onDisabledChange,
  value: initialValue,
  ...restProps
}: ComponentProps<typeof NumberField>) {
  const [value, setValue] = useState(initialValue);
  const [disabled, setDisabled] = useState(initialDisabled);

  return (
    <NumberField
      {...restProps}
      disabled={disabled}
      onChange={next => {
        setValue(next);
        onChange(next);
      }}
      onDisabledChange={
        onDisabledChange
          ? next => {
              setDisabled(next);
              onDisabledChange(next);
            }
          : undefined
      }
      value={value}
    />
  );
}

const meta = {
  title: 'Components / NumberField',
  component: NumberField,
  argTypes: {
    clearable: { control: { type: 'boolean' } },
    description: { control: { type: 'text' } },
    disabled: { control: { type: 'boolean' } },
    error: { control: { type: 'text' } },
    label: { control: { type: 'text' } },
    max: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    placeholder: { control: { type: 'object' } },
    step: { control: { type: 'number' } },
    unit: { control: { type: 'text' } },
    value: { control: { type: 'number' } }
  },
  args: {
    clearable: false,
    description: undefined,
    disabled: false,
    error: undefined,
    label: 'Label',
    max: undefined,
    min: undefined,
    onChange: () => undefined,
    onDisabledChange: undefined,
    placeholder: undefined,
    step: undefined,
    unit: undefined,
    value: null
  },
  // Keyed on the control, so changing `value` in the controls panel starts the field over.
  render: args => <EditableNumberField {...args} key={`${args.value} ${args.disabled}`} />,
  decorators: [
    Story => (
      <div style={{ width: '280px' }}>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty, with every prop at its default. */
export const Default = {} satisfies Story;

/** A threshold: what it's counted in follows the value. */
export const WithUnit = {
  args: { label: 'Warning below', max: 100, min: 0, unit: '%', value: 25 }
} satisfies Story;

/** Focused: the border and the hairlines between the buttons brighten together. */
export const Focused = {
  tags: ['!dev'],
  args: { label: 'Warning below', max: 100, min: 0, unit: '%', value: 25 },
  play: async () => {
    await userEvent.click(screen.getByRole('textbox', { name: 'Warning below' }));
  }
} satisfies Story;

export const WithError = {
  args: { error: 'Warning must be above critical.', label: 'Warning below', unit: '%', value: 5 }
} satisfies Story;

export const Disabled = { args: { disabled: true, label: 'Warning below', unit: '%', value: 25 } } satisfies Story;

/**
 * A level that can be switched off, such as an alert's (builder/connecting-data.md): the switch sits
 * in the label row, which names both.
 */
export const Switchable = {
  args: { label: 'Warning', max: 100, min: 0, onDisabledChange: () => undefined, unit: '%', value: 25 }
} satisfies Story;

/** Switched off, the number is greyed out but keeps its value, ready for when it's switched back on. */
export const SwitchedOff = {
  args: { disabled: true, label: 'Warning', max: 100, min: 0, onDisabledChange: () => undefined, unit: '%', value: 25 }
} satisfies Story;

/** The switch turns the number on and off; while it's off, the number can't be changed. */
export const SwitchingOff = {
  tags: ['!dev', '!visual'],
  args: { label: 'Warning', max: 100, min: 0, onDisabledChange: () => undefined, unit: '%', value: 25 },
  play: async () => {
    const toggle = screen.getByRole('switch', { name: 'Warning' });

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(screen.getByRole('textbox', { name: 'Warning' })).toBeDisabled();
    await expect(screen.getByRole('textbox', { name: 'Warning' })).toHaveValue('25');
    await userEvent.click(toggle);
    await expect(screen.getByRole('textbox', { name: 'Warning' })).toBeEnabled();
  }
} satisfies Story;

/** The buttons and arrow keys step the value, and it stops at `max`. */
export const Stepping = {
  tags: ['!dev', '!visual'],
  args: { label: 'Warning below', max: 27, min: 0, unit: '%', value: 25 },
  play: async () => {
    const field = screen.getByRole('textbox', { name: 'Warning below' });

    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    await expect(field).toHaveValue('26');

    await userEvent.click(field);
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await expect(field).toHaveValue('27');

    await userEvent.click(screen.getByRole('button', { name: 'Decrease' }));
    await expect(field).toHaveValue('26');
  }
} satisfies Story;

/** Empty, it shows what it follows instead of a number, without the unit. */
export const Following = {
  args: {
    clearable: true,
    label: 'readout.glow',
    min: 0,
    placeholder: { text: 'critical.glow', value: 3 },
    step: 0.1,
    unit: 'units'
  }
} satisfies Story;

/** With a value of its own, a button beside it empties it, so it follows again. */
export const Clearable = {
  args: {
    clearable: true,
    label: 'readout.glow',
    min: 0,
    placeholder: { text: 'critical.glow', value: 3 },
    step: 0.1,
    unit: 'units',
    value: 4.5
  }
} satisfies Story;

/** From empty, the buttons and arrow keys step from the number it follows; clearing empties it again. */
export const SteppingFromEmpty = {
  tags: ['!dev', '!visual'],
  args: {
    clearable: true,
    label: 'readout.glow',
    min: 0,
    placeholder: { text: 'critical.glow', value: 3 },
    step: 0.1,
    unit: 'units'
  },
  play: async () => {
    const field = screen.getByRole('textbox', { name: 'readout.glow' });

    await expect(field).toHaveValue('');
    await expect(field).toHaveAttribute('placeholder', 'critical.glow');

    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    await expect(field).toHaveValue('3.1');
    await expect(screen.getByText('units')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await expect(field).toHaveValue('');
    await expect(screen.queryByText('units')).not.toBeInTheDocument();

    await userEvent.click(field);
    await userEvent.keyboard('{ArrowDown}');
    await expect(field).toHaveValue('2.9');
  }
} satisfies Story;

/** The hairlines between the buttons always take the colour of the border around them. */
export const HairlinesFollowTheBorder = {
  tags: ['!dev', '!visual'],
  args: { error: 'Warning must be above critical.', label: 'Warning below', unit: '%', value: 5 },
  play: async () => {
    const increase = screen.getByRole('button', { name: 'Increase' });
    const group = increase.parentElement;

    if (!group) {
      throw new Error('No group around the buttons');
    }

    const matches = () =>
      [increase, screen.getByRole('button', { name: 'Decrease' })].every(
        button => getComputedStyle(button).borderLeftColor === getComputedStyle(group).borderTopColor
      );

    await expect(matches()).toBe(true);
    await userEvent.click(screen.getByRole('textbox', { name: 'Warning below' }));
    await expect(matches()).toBe(true);
  }
} satisfies Story;
