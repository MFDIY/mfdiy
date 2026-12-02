import type { Meta, StoryObj } from '@storybook/react-vite';

import { phosphor } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { useState, type ComponentProps } from 'react';

import { ThemeEditor } from './ThemeEditor.js';

/** ThemeEditor is controlled; in a story, something has to hold the theme, like a page would. */
function EditableThemeEditor({ values: initialValues, onChange, ...restProps }: ComponentProps<typeof ThemeEditor>) {
  const [values, setValues] = useState(initialValues);

  return (
    <Box height='viewport'>
      <ThemeEditor
        {...restProps}
        onChange={(name, value) => {
          setValues(current => ({ ...current, [name]: value }));
          onChange(name, value);
        }}
        values={values}
      />
    </Box>
  );
}

const meta = {
  title: 'Builder / ThemeEditor',
  component: ThemeEditor,
  argTypes: {
    values: { control: false }
  },
  args: {
    onChange: () => undefined,
    values: phosphor
  },
  render: args => <EditableThemeEditor {...args} />
} satisfies Meta<typeof ThemeEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Seeded from Phosphor. */
export const Default = {} satisfies Story;

/** On the narrowest phone the theme editor works on, 320 px across (Storybook's `mobile1`). */
export const Narrowest = {
  globals: { viewport: { value: 'mobile1', isRotated: false } }
} satisfies Story;
