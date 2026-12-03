import type { Meta, StoryObj } from '@storybook/react-vite';

import { DialogPresentationContext } from '@mfdiy/ui/components';
import { expect, fn, screen, userEvent } from 'storybook/test';

import { NewThemeDialog } from './NewThemeDialog.js';

const meta = {
  title: 'Builder / NewThemeDialog',
  component: NewThemeDialog,
  args: {
    onClose: fn(),
    onCreate: fn()
  },
  decorators: [
    (Story, context) => (
      <DialogPresentationContext value={context.viewMode === 'docs' ? 'inline' : 'modal'}>
        <Story />
      </DialogPresentationContext>
    )
  ]
} satisfies Meta<typeof NewThemeDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Dark, with no accent yet: Create waits for one; warning and critical show the colours they'd take. */
export const Default = {} satisfies Story;

/** On a phone. */
export const Phone = {
  globals: { viewport: { value: 'mobile2', isRotated: false } }
} satisfies Story;

/** An accent typed in, a light theme chosen: the neutral shows a grey tinted towards the accent, and the defaults turn darker. */
export const Light = {
  play: async () => {
    await userEvent.click(await screen.findByRole('radio', { name: 'Light' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Accent' }), '#3fa9ff');
    await expect(screen.getByRole('button', { name: 'Create' })).toBeEnabled();
  }
} satisfies Story;

/** Create passes on what was chosen, leaving out the colours left empty. */
export const Creating = {
  tags: ['!dev', '!visual'],
  play: async ({ args }) => {
    await expect(await screen.findByRole('button', { name: 'Create' })).toBeDisabled();
    await userEvent.type(screen.getByRole('textbox', { name: 'Accent' }), '#3fa9ff');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    await expect(args.onCreate).toHaveBeenCalledWith({
      accent: '#3fa9ff',
      critical: undefined,
      light: false,
      neutral: undefined,
      warning: undefined
    });
  }
} satisfies Story;
