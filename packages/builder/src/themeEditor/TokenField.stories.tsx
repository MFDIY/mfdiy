import type { Meta, StoryObj } from '@storybook/react-vite';

import { tokenNames } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useState, type ComponentProps } from 'react';
import { expect, screen, userEvent } from 'storybook/test';

import { TokenField } from './TokenField.js';

/** TokenField is controlled; in a story, something has to hold the theme, like a page would. */
function EditableTokenFields({
  names,
  onChange,
  values: initialValues
}: Omit<ComponentProps<typeof TokenField>, 'name'> & { names: readonly ComponentProps<typeof TokenField>['name'][] }) {
  const [values, setValues] = useState(initialValues);

  return (
    <Box display='flex' flexDirection='column' gap='4x' padding='4x' width='column'>
      {names.map(name => (
        <TokenField
          key={name}
          name={name}
          onChange={(token, value) => {
            setValues(current => ({ ...current, [token]: value }));
            onChange(token, value);
          }}
          values={values}
        />
      ))}
    </Box>
  );
}

const meta = {
  title: 'Builder / TokenField',
  component: TokenField,
  argTypes: {
    name: { control: 'select', options: tokenNames },
    values: { control: false }
  },
  args: {
    name: 'blink.on',
    onChange: () => undefined,
    values: {}
  },
  render: args => <EditableTokenFields {...args} names={[args.name]} />
} satisfies Meta<typeof TokenField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

/**
 * The blink's steps (widgets/alerts.md): on and fade share the beat's twelve, so the fade goes no
 * further than the steps on leave, and lowering the room lowers the fade with it: 4 fading becomes 2
 * at 10/12.
 */
export const BlinkSteps = {
  tags: ['!dev'],
  args: { values: { 'blink.fade': '4', 'blink.on': '8' } },
  render: args => <EditableTokenFields {...args} names={['blink.on', 'blink.fade']} />,
  play: async () => {
    const [on, fade] = screen.getAllByRole('textbox');

    await userEvent.clear(on!);
    await userEvent.type(on!, '10');
    await userEvent.tab();

    await expect(fade).toHaveValue('2');
  }
} satisfies Story;

/** At 0/12 a widget never lights up, so there's nothing to fade from: the fade is greyed out. */
export const NeverLit = {
  tags: ['!dev'],
  args: { values: { 'blink.fade': '0', 'blink.on': '0' } },
  render: args => <EditableTokenFields {...args} names={['blink.on', 'blink.fade']} />
} satisfies Story;
