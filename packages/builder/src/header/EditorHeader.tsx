import type { ReactNode } from 'react';

import {
  Box,
  Button,
  IconButton,
  Logomark,
  Menu,
  MenuItem,
  MenuSeparator,
  Tabs,
  type TabsItem
} from '@mfdiy/ui/components';

import { HeaderDivider } from './HeaderDivider.js';

export type EditorHeaderProps = {
  /** The accent of the page shown, which the logomark takes. */
  accent?: string | undefined;
  canRedo: boolean;
  canUndo: boolean;
  /** There are changes to save: Save turns to the accent and can be pressed. */
  dirty?: boolean | undefined;
  /** Names the exit after where it goes, e.g. "Back to Fighter". */
  exitLabel?: string | undefined;
  /** Every profile action but Save, as `MenuItem`s with their keys shown, the host's own included. */
  menu: ReactNode;
  onAddPage: () => void;
  /** Leaves the editor for the profile. */
  onExit: () => void;
  onPageChange: (id: string) => void;
  onRedo: () => void;
  /** Saves the profile; without it there's no Save, e.g. where nothing is kept, such as mfdiy.app/try. */
  onSave?: (() => void) | undefined;
  onUndo: () => void;
  /** The page shown. */
  pageId: string;
  pages: readonly TabsItem[];
  saving?: boolean | undefined;
};

/**
 * The builder's header, in one row exactly a control high: the logomark and a divider, the page tabs
 * with "+", then undo, redo, Save, a menu (☰) with every other profile action, and an exit (×) back
 * to the profile, side by side. The logomark, in the page's accent, is the one coloured part of the
 * chrome. The profile's name isn't here: the canvas's label shows it. The page tabs are navigation,
 * growing with the pages, never a segmented control, and have no menu of their own: a page is
 * renamed, duplicated and deleted in its properties. Tabs that don't fit go behind one icon button
 * rather than a "+N" label, so the row fits the narrowest phone. Save shows whether there's anything
 * to save, itself: no status text beside it, as text of changing length shifts the buttons around it,
 * and it stays beside ☰ on a phone, so pending changes always show. On a desktop a little room
 * follows the exit; on narrower screens the logomark and its divider give way, and on a phone undo
 * and redo move to the top of the menu, so the tabs have the row. Spans the page, and answers to its
 * width: the row and the menu, which opens outside the header, change together. It draws no hairline:
 * what it's placed in does.
 */
export function EditorHeader({
  accent,
  canRedo,
  canUndo,
  dirty = false,
  exitLabel = 'Back',
  menu,
  onAddPage,
  onExit,
  onPageChange,
  onRedo,
  onSave,
  onUndo,
  pageId,
  pages,
  saving = false
}: EditorHeaderProps) {
  return (
    <Box alignItems='center' display='flex' paddingRight={{ default: 'none', 900: '3x' }} tagName='header'>
      <Box alignItems='center' display={{ default: 'none', 900: 'flex' }} flexShrink='0'>
        <Logomark color={accent} />
        <HeaderDivider />
      </Box>
      <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
        <Tabs
          after={<IconButton icon='add' label='Add a page' onClick={onAddPage} />}
          items={pages}
          label='Pages'
          onValueChange={onPageChange}
          value={pageId}
        />
      </Box>
      <Box display={{ default: 'none', 600: 'flex' }} flexShrink='0'>
        <IconButton disabled={!canUndo} icon='undo' label='Undo' onClick={onUndo} />
        <IconButton disabled={!canRedo} icon='redo' label='Redo' onClick={onRedo} />
      </Box>
      {onSave ? (
        <Box flexShrink='0'>
          <Button disabled={!dirty || saving} onClick={onSave} variant={dirty ? 'primary' : 'quiet'}>
            Save
          </Button>
        </Box>
      ) : null}
      <Menu trigger={<IconButton icon='menu' label='Menu' />}>
        <PhoneOnly>
          <MenuItem disabled={!canUndo} icon='undo' onClick={onUndo}>
            Undo
          </MenuItem>
          <MenuItem disabled={!canRedo} icon='redo' onClick={onRedo}>
            Redo
          </MenuItem>
          <MenuSeparator />
        </PhoneOnly>
        {menu}
      </Menu>
      <IconButton icon='close' label={exitLabel} onClick={onExit} />
    </Box>
  );
}

/** Menu items for where the row has no room for them. Hidden items are skipped by the arrow keys. */
function PhoneOnly({ children }: { children: ReactNode }) {
  return <Box display={{ default: 'block', 600: 'none' }}>{children}</Box>;
}
