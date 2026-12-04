import type { Meta, StoryObj } from '@storybook/react-vite';

import { amberCrt, pageToken } from '@mfdiy/instruments';
import { Box, MenuItem } from '@mfdiy/ui/components';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import { ThemeEditorHeader } from './ThemeEditorHeader.js';

const phone = { viewport: { value: 'mobile2', isRotated: false } };

const meta = {
  title: 'Builder/ThemeEditorHeader',
  component: ThemeEditorHeader,
  argTypes: {
    menu: { control: false }
  },
  args: {
    accent: undefined,
    canRedo: false,
    canUndo: false,
    dirty: false,
    menu: undefined,
    name: 'New theme',
    onExit: fn(),
    onRedo: fn(),
    onRename: fn(),
    onSave: fn(),
    onUndo: fn(),
    saving: false
  },
  render: args => (
    <Box backgroundColor='surface' borderBottomColor='line' borderBottomStyle='solid' borderBottomWidth='hairline'>
      <ThemeEditorHeader {...args} />
    </Box>
  )
} satisfies Meta<typeof ThemeEditorHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

const menu = (
  <>
    <MenuItem icon='quick_reference_all' onClick={fn()}>
      Import
    </MenuItem>
    <MenuItem icon='file_export' onClick={fn()}>
      Export
    </MenuItem>
  </>
);

/** A theme just opened: nothing to save, undo or redo. */
export const Default = {} satisfies Story;

/** Changed: Save in the accent, and undo can be pressed. The logomark wears the theme's accent. */
export const Changed = {
  args: {
    accent: pageToken('accent', amberCrt.tokens, undefined),
    canUndo: true,
    dirty: true,
    menu,
    name: 'Amber CRT copy'
  }
} satisfies Story;

/** On a phone undo and redo move into the menu, so the name has the row. */
export const Phone = {
  args: { canUndo: true, dirty: true, menu, name: 'A theme with a rather long name' },
  globals: phone
} satisfies Story;

/** On a phone, the menu open: undo and redo, then Import and Export. */
export const PhoneMenu = {
  args: { canUndo: true, dirty: true, menu },
  globals: phone,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Menu' }));
    await expect(await screen.findByRole('menuitem', { name: 'Import' })).toBeVisible();
  }
} satisfies Story;

/** Each control does one thing. */
export const Pressing = {
  args: { canRedo: true, canUndo: true, dirty: true },
  tags: ['!dev', '!visual'],
  play: async ({ args, canvasElement }) => {
    const header = within(canvasElement);

    await userEvent.click(header.getByRole('button', { name: 'Rename “New theme”' }));
    await expect(args.onRename).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Undo' }));
    await expect(args.onUndo).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Redo' }));
    await expect(args.onRedo).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Save' }));
    await expect(args.onSave).toHaveBeenCalledOnce();
    await userEvent.click(header.getByRole('button', { name: 'Back to themes' }));
    await expect(args.onExit).toHaveBeenCalledOnce();
  }
} satisfies Story;
