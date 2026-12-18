import type { Layout, Page } from '@mfdiy/schema';

import { findThemeOption, useThemeOptions } from '@mfdiy/instruments';
import { MAX_GRID_SIZE, MAX_PAGE_NAME_LENGTH } from '@mfdiy/schema';
import {
  Box,
  Button,
  Columns,
  Group,
  Icon,
  IconButton,
  NumberField,
  Stack,
  Text,
  TextButton,
  TextField,
  usePanelForm
} from '@mfdiy/ui/components';
import { useState } from 'react';

import { ThemeField } from './ThemeField.js';
import { resizeGrid } from './editing.js';
import { Typing, useTyping } from './fields.js';

export type PagePropertiesProps = {
  /** Focuses the name field when shown, e.g. on a page just duplicated. */
  focusName?: boolean | undefined;
  layout: Layout;
  onChange: (page: Page, merge?: string) => void;
  /** Deletes the page; greyed out without it, as on a profile's last page. */
  onDelete?: (() => void) | undefined;
  /** Duplicates the page; greyed out without it. */
  onDuplicate?: (() => void) | undefined;
  /** Shows the profile's properties, from the page's theme, where the profile's theme is chosen. */
  onShowProfile?: (() => void) | undefined;
  /**
   * Overrides the profile's theme on the page, or with `undefined` wears the profile's again
   * (ADR-0012). Without it, there's no theme field.
   */
  onThemeChange?: ((id: string | undefined) => void) | undefined;
  page: Page;
  /**
   * The id of the theme the profile wears, which the page wears unless it overrides it.
   */
  profileTheme?: string | undefined;
  /** The id of the page's own theme, overriding the profile's, if it has one. */
  theme?: string | undefined;
  /** No page button leads to the page. */
  unreachable?: boolean | undefined;
};

/**
 * What the panel shows while no widget is selected: the page's name and grid, with Duplicate and
 * Delete in its header, as a widget's are. Delete asks nothing first, as undo brings the page back. A
 * page no page button leads to says so with a warning (ADR-0017).
 */
export function PageProperties({
  focusName = false,
  layout,
  onChange,
  onDelete,
  onDuplicate,
  onShowProfile,
  onThemeChange,
  page,
  profileTheme,
  theme,
  unreachable = false
}: PagePropertiesProps) {
  const typing = useTyping(page.id, page);
  const sidebar = usePanelForm() === 'sidebars';
  /** The name as typed; an empty one isn't saved, as a page always has a name, and goes on leaving. */
  const [draft, setDraft] = useState<string | null>(null);

  function gridField(axis: 'columns' | 'rows', label: string) {
    return (
      <Typing onBlur={typing.onBlur}>
        <NumberField
          label={label}
          max={MAX_GRID_SIZE}
          min={1}
          onChange={value => {
            const base = typing.base();
            const baseLayout = base.layouts.find(candidate => candidate.orientation === layout.orientation);

            if (value !== null && baseLayout) {
              onChange(resizeGrid(base, baseLayout, { ...baseLayout.grid, [axis]: value }), typing.merge(axis));
            }
          }}
          value={layout.grid[axis]}
        />
      </Typing>
    );
  }

  return (
    <Box>
      <Box flexShrink='0' paddingBottom='4x'>
        {sidebar ? (
          <Box alignItems='center' display='flex' gap='2x' height='control'>
            <Box flexGrow='1' minWidth='none'>
              <Text tagName='h2' truncate variant='heading'>
                Page
              </Text>
            </Box>
            <IconButton disabled={!onDuplicate} icon='content_copy' label='Duplicate' onClick={onDuplicate} />
            <IconButton disabled={!onDelete} icon='delete' label='Delete' onClick={onDelete} />
          </Box>
        ) : (
          <Columns spacing='3x'>
            <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
              <Button disabled={!onDuplicate} icon='content_copy' onClick={onDuplicate} width='full'>
                Duplicate
              </Button>
            </Box>
            <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
              <Button disabled={!onDelete} icon='delete' onClick={onDelete} width='full'>
                Delete
              </Button>
            </Box>
          </Columns>
        )}
      </Box>
      <Stack spacing='5x'>
        {unreachable ? (
          <Box alignItems='flex-start' color='status.warning' display='flex' gap='2x' role='note'>
            <Icon name='warning' size='small' />
            <Text color='status.warning' variant='body'>
              No page button shows this page, so it can only be seen here. Add a page button for it, such as in a shared
              subgrid.
            </Text>
          </Box>
        ) : null}
        <Box
          onBlur={event => {
            setDraft(null);
            typing.onBlur(event);
          }}
        >
          <TextField
            focus={focusName}
            label='Name'
            maxLength={MAX_PAGE_NAME_LENGTH}
            onChange={name => {
              setDraft(name);

              if (name.trim() !== '') {
                onChange({ ...page, name }, typing.merge('name'));
              }
            }}
            placeholder={page.name}
            value={draft ?? page.name}
          />
        </Box>
        <Group description='Widgets keep their share of the page when the grid changes.' title='Grid'>
          <Columns spacing='3x'>
            <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
              {gridField('columns', 'Columns')}
            </Box>
            <Box flexBasis='fluid' flexGrow='1' minWidth='none'>
              {gridField('rows', 'Rows')}
            </Box>
          </Columns>
        </Group>
        {onThemeChange ? (
          <ThemeField
            impliedId={profileTheme}
            note={
              <ThemeNote
                onReset={() => onThemeChange(undefined)}
                onShowProfile={onShowProfile}
                overridden={theme !== undefined}
                profileTheme={profileTheme}
              />
            }
            onChange={id => onThemeChange(id === profileTheme ? undefined : id)}
            value={theme ?? null}
          />
        ) : null}
      </Stack>
    </Box>
  );
}

type ThemeNoteProps = {
  onReset: () => void;
  onShowProfile?: (() => void) | undefined;
  overridden: boolean;
  profileTheme?: string | undefined;
};

/**
 * Says that a page's theme overrides the profile's, which it links to, or that it wears it.
 * Choosing the profile's theme on a page is the same as Reset, so the page keeps following the
 * profile.
 */
function ThemeNote({ onReset, onShowProfile, overridden, profileTheme }: ThemeNoteProps) {
  const profiles = onShowProfile ? <TextButton onClick={onShowProfile}>profile’s theme</TextButton> : 'profile’s theme';
  const name = findThemeOption(profileTheme, useThemeOptions())?.theme.name;

  return overridden ? (
    <>
      Overrides the {profiles}
      {name ? `, ${name}` : ''}. <TextButton onClick={onReset}>Reset</TextButton>
    </>
  ) : (
    <>Uses the {profiles}.</>
  );
}
