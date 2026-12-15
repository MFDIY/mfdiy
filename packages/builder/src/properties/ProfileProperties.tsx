import type { MfdDocument, ScreenFit } from '@mfdiy/schema';

import { defaultThemeOption } from '@mfdiy/instruments';
import { MAX_DOCUMENT_NAME_LENGTH } from '@mfdiy/schema';
import { Box, SegmentedControl, Stack, Text, TextField, usePanelForm } from '@mfdiy/ui/components';
import { useState } from 'react';

import { ShapeField } from './ShapeField.js';
import { ThemeField } from './ThemeField.js';
import { Typing, useTyping } from './fields.js';

/**
 * What the profile's settings change: its name and shape, and how displays use the shape
 * (builder/shapes-and-grids.md).
 */
export type ProfileSettings = Pick<MfdDocument, 'fit' | 'name' | 'shape'>;

const fitItems = [
  { label: 'Keep shape', value: 'contain' },
  { label: 'Stretch', value: 'stretch' }
] as const satisfies readonly { label: string; value: ScreenFit }[];

export type ProfilePropertiesProps = {
  /**
   * `merge` names a run of typing in one field; changes with the same one are one undo step
   * (builder/profile-editor.md).
   */
  onChange: (profile: ProfileSettings, merge?: string) => void;
  /** Chooses the profile's theme (themes/choosing-a-theme.md). Without it, there's no theme field. */
  onThemeChange?: ((id: string) => void) | undefined;
  profile: ProfileSettings;
  /** The id of the profile's theme, if one is chosen (themes/choosing-a-theme.md). */
  theme?: string | undefined;
};

/**
 * What the panel shows after pressing the canvas's label (builder/shapes-and-grids.md): the profile's
 * name, its shape, what a display does on a screen of another shape, and its theme
 * (themes/choosing-a-theme.md). Changing the shape leaves every page's grid as it is; pages added
 * later get square-ish cells for the new shape.
 */
export function ProfileProperties({ onChange, onThemeChange, profile, theme }: ProfilePropertiesProps) {
  const typing = useTyping('profile', profile);
  const sidebar = usePanelForm() === 'sidebars';
  /** The name as typed; an empty one isn't saved, as a profile always has a name, and goes on leaving. */
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <Box>
      {sidebar ? (
        <Box alignItems='center' display='flex' height='control' paddingBottom='4x'>
          <Text tagName='h2' truncate variant='heading'>
            Profile
          </Text>
        </Box>
      ) : null}
      <Stack spacing='5x'>
        <Box
          onBlur={event => {
            setDraft(null);
            typing.onBlur(event);
          }}
        >
          <TextField
            label='Name'
            maxLength={MAX_DOCUMENT_NAME_LENGTH}
            onChange={name => {
              setDraft(name);

              if (name.trim() !== '') {
                onChange({ ...profile, name }, typing.merge('name'));
              }
            }}
            placeholder={profile.name}
            value={draft ?? profile.name}
          />
        </Box>
        <Typing onBlur={typing.onBlur}>
          <ShapeField
            onChange={shape => onChange({ ...profile, shape }, typing.merge('shape'))}
            value={profile.shape}
          />
        </Typing>
        <SegmentedControl
          description='On a screen of another shape, keep this shape with bars beside or above it, or stretch the pages to fill the screen.'
          items={fitItems}
          label='Other screens'
          onChange={fit => onChange({ ...profile, fit: fit === 'stretch' ? 'stretch' : 'contain' })}
          value={profile.fit}
        />
        {onThemeChange ? (
          <ThemeField
            description={`Every page wears it, unless the page overrides it. Until one is chosen, the profile wears ${defaultThemeOption.theme.name}.`}
            impliedId={defaultThemeOption.id}
            onChange={onThemeChange}
            value={theme ?? null}
          />
        ) : null}
      </Stack>
    </Box>
  );
}
