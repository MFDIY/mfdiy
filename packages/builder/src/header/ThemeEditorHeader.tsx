import type { ReactNode } from 'react';

import { Box, Button, IconButton, Logomark, Menu, MenuItem, MenuSeparator, Text, Tooltip } from '@mfdiy/ui/components';

import { HeaderDivider } from './HeaderDivider.js';

export type ThemeEditorHeaderProps = {
  /** The theme's accent, which the logomark takes. */
  accent?: string | undefined;
  canRedo: boolean;
  canUndo: boolean;
  /** There are changes to save: Save turns to the accent and can be pressed. */
  dirty: boolean;
  /** Items for the menu (☰), such as Import and Export. */
  menu?: ReactNode;
  /** The theme's name. */
  name: string;
  /** Leaves the theme editor. */
  onExit: () => void;
  onRedo: () => void;
  /** Pressing the name renames the theme. */
  onRename: () => void;
  onSave: () => void;
  onUndo: () => void;
  /** A save is under way: Save can't be pressed again. */
  saving?: boolean | undefined;
};

/**
 * The theme editor's header (themes/theme-library.md), one row over a hairline like the profile
 * editor's (builder/profile-editor.md): the logomark in the theme's accent, the theme's name, which
 * renames it, then undo, redo, Save, a menu (☰) with Import and Export, and an exit (×) back to
 * Themes. On a phone undo and redo move to the top of the menu, so the name has the row. It draws no
 * hairline: what it's placed in does.
 */
export function ThemeEditorHeader({
  accent,
  canRedo,
  canUndo,
  dirty,
  menu,
  name,
  onExit,
  onRedo,
  onRename,
  onSave,
  onUndo,
  saving = false
}: ThemeEditorHeaderProps) {
  return (
    <Box alignItems='center' display='flex' paddingRight={{ default: 'none', 900: '3x' }} tagName='header'>
      <Box alignItems='center' display={{ default: 'none', 900: 'flex' }} flexShrink='0'>
        <Logomark color={accent} />
        <HeaderDivider />
      </Box>
      <Box display='flex' flexBasis='fluid' flexGrow='1' minWidth='none'>
        <Tooltip label='Rename'>
          <Box
            alignItems='center'
            appearance='none'
            aria-label={`Rename “${name}”`}
            backgroundColor={{ default: 'transparent', hover: 'hover', active: 'pressed' }}
            borderStyle='hidden'
            color='text'
            cursor='default'
            display='flex'
            fontFamily='inherit'
            height='control'
            minWidth='none'
            onClick={onRename}
            outlineColor='focus'
            outlineOffset='focus'
            outlineStyle={{ default: 'none', focusVisible: 'solid' }}
            outlineWidth='focus'
            paddingInline='3x'
            tagName='button'
            type='button'
          >
            <Text truncate variant='body'>
              {name}
            </Text>
          </Box>
        </Tooltip>
      </Box>
      <Box display={{ default: 'none', 600: 'flex' }} flexShrink='0'>
        <IconButton disabled={!canUndo} icon='undo' label='Undo' onClick={onUndo} />
        <IconButton disabled={!canRedo} icon='redo' label='Redo' onClick={onRedo} />
      </Box>
      <Box flexShrink='0'>
        <Button disabled={!dirty || saving} onClick={onSave} variant={dirty ? 'primary' : 'quiet'}>
          Save
        </Button>
      </Box>
      <Menu trigger={<IconButton icon='menu' label='Menu' />}>
        <PhoneOnly>
          <MenuItem disabled={!canUndo} icon='undo' onClick={onUndo}>
            Undo
          </MenuItem>
          <MenuItem disabled={!canRedo} icon='redo' onClick={onRedo}>
            Redo
          </MenuItem>
          {menu ? <MenuSeparator /> : null}
        </PhoneOnly>
        {menu}
      </Menu>
      <IconButton icon='close' label='Back to themes' onClick={onExit} />
    </Box>
  );
}

/** Menu items for where the row has no room for them. Hidden items are skipped by the arrow keys. */
function PhoneOnly({ children }: { children: ReactNode }) {
  return <Box display={{ default: 'block', 600: 'none' }}>{children}</Box>;
}
