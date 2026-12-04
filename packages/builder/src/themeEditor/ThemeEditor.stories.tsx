import type { Meta, StoryObj } from '@storybook/react-vite';

import { cherenkov } from '@mfdiy/instruments';
import { Box } from '@mfdiy/ui/components';
import { useState, type ComponentProps } from 'react';
import { expect, screen, userEvent } from 'storybook/test';

import { ThemeEditor } from './ThemeEditor.js';

/** ThemeEditor is controlled; in a story, something has to hold the theme, like a page would. */
function EditableThemeEditor({ values: initialValues, onChange, ...restProps }: ComponentProps<typeof ThemeEditor>) {
  const [values, setValues] = useState(initialValues);

  return (
    <Box display='flex' flexDirection='column' height='viewport'>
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
    values: cherenkov
  },
  render: args => <EditableThemeEditor {...args} />
} satisfies Meta<typeof ThemeEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Seeded from Cherenkov. */
export const Default = {} satisfies Story;

/** On the narrowest phone the theme editor works on, 320 px across (Storybook's `mobile1`). */
export const Narrowest = {
  globals: { viewport: { value: 'mobile1', isRotated: false } }
} satisfies Story;

/** On a tablet held upright (Storybook's `tablet`, 834 px): wide enough for each section's head beside its fields. */
export const Tablet = {
  globals: { viewport: { value: 'tablet', isRotated: false } }
} satisfies Story;

/** On a phone, the preview opened from its handle: the theme on a page of widgets, in a sheet. */
export const Preview = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  play: async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'Open Preview' }));
    await expect(await screen.findAllByRole('button', { name: 'Edit Readout' })).not.toHaveLength(0);
  },
  tags: ['!dev']
} satisfies Story;

/** On a tablet, the preview over the fields: nothing the panel lifts, such as a field's toggletip, shows through the sheet. */
export const PreviewOnATablet = {
  ...Preview,
  globals: { viewport: { value: 'tablet', isRotated: false } }
} satisfies Story;

/** A step of the palette, focused, says what it's generally for. */
export const PaletteTooltip = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: async () => {
    screen.getByLabelText('neutral.4').focus();
    await expect(await screen.findByText('Outlines')).toBeVisible();
  },
  tags: ['!dev']
} satisfies Story;

/** The Typography section on a tablet, in bundled fonts other than Martian Mono: Jost for labels, Oxanium for numbers. */
export const Typography = {
  tags: ['!dev'],
  args: { values: { ...cherenkov, 'font.numeric': 'Oxanium', 'font.text': 'Jost' } },
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: async () => {
    document.getElementById('theme-section-text')?.scrollIntoView();
    await document.fonts.ready;
  }
} satisfies Story;

/** The Warning and critical section on a tablet: the same Readout at warning and at critical. */
export const WarningAndCritical = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: () => {
    document.getElementById('theme-section-alerts')?.scrollIntoView();
  },
  tags: ['!dev']
} satisfies Story;

/** The Spacing section on a tablet: four widgets two by two, seen where they meet, so the gap shows. */
export const Spacing = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: () => {
    document.getElementById('theme-section-spacing')?.scrollIntoView();
  },
  tags: ['!dev']
} satisfies Story;

/** The Interaction section on a tablet: every state of a pressable widget, held still. */
export const Interaction = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: () => {
    document.getElementById('theme-section-pressing')?.scrollIntoView();
  },
  tags: ['!dev']
} satisfies Story;

/** The Widgets heading on a tablet, over the sections each kind of widget has of its own. */
export const Widgets = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: () => {
    document.getElementById('theme-widgets-title')?.scrollIntoView();
  },
  tags: ['!dev']
} satisfies Story;
