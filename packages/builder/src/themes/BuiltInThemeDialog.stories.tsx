import type { Meta, StoryObj } from '@storybook/react-vite';

import { DialogPresentationContext } from '@mfdiy/ui/components';
import { expect, fn, screen, userEvent } from 'storybook/test';

import { BuiltInThemeDialog } from './BuiltInThemeDialog.js';

const meta = {
  title: 'Builder / BuiltInThemeDialog',
  component: BuiltInThemeDialog,
  args: {
    name: 'Cherenkov',
    onClose: fn(),
    onDuplicate: fn(),
    onNew: fn()
  },
  decorators: [
    (Story, context) => (
      <DialogPresentationContext value={context.viewMode === 'docs' ? 'inline' : 'modal'}>
        <Story />
      </DialogPresentationContext>
    )
  ]
} satisfies Meta<typeof BuiltInThemeDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Choosing Cherenkov on the Themes tab. */
export const Default = {} satisfies Story;

/** On a phone. */
export const Phone = {
  globals: { viewport: { value: 'mobile2', isRotated: false } }
} satisfies Story;

/** Each button does one thing. */
export const Pressing = {
  tags: ['!dev', '!visual'],
  play: async ({ args }) => {
    await userEvent.click(await screen.findByRole('button', { name: 'Duplicate' }));
    await expect(args.onDuplicate).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'New theme' }));
    await expect(args.onNew).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await expect(args.onClose).toHaveBeenCalledOnce();
  }
} satisfies Story;
