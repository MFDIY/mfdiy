import type { PreviewItem } from './preview.js';
import type { TokenValues } from '@mfdiy/schema';

import { Box, Stack, Text } from '@mfdiy/ui/components';

import { ReferenceWidget } from './WidgetArea.js';
import { previewGroups } from './preview.js';
import { themeSections } from './sections.js';

export type ThemeOverviewProps = {
  /** Fires with the id of the section that edits the specimen pressed. */
  onPick: (section: string) => void;
  /** The theme being edited. */
  values: TokenValues;
};

const titleOf = (section: string) => themeSections.find(entry => entry.id === section)?.title ?? section;

/**
 * The theme editor's preview (themes/theme-editor.md): the theme being edited on every widget, a
 * group each, at the sizes and in the states that change how it's laid out, each on the reference
 * screen. A group wraps to the width it's given, and the preview scrolls. Pressing a widget opens the
 * section of the panel that edits it.
 */
export function ThemeOverview({ onPick, values }: ThemeOverviewProps) {
  return (
    <Stack spacing='6x'>
      {previewGroups.map(group => (
        <Stack key={group.section} spacing='3x'>
          <Text tagName='h3' variant='heading'>
            {titleOf(group.section)}
          </Text>
          <Box alignItems='flex-start' display='flex' flexWrap='wrap' gap='2x'>
            {group.items.map((entry, index) => (
              <Specimen
                item={entry}
                key={index}
                label={`Edit ${titleOf(group.section)}`}
                onPick={() => onPick(group.section)}
                values={values}
              />
            ))}
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}

type SpecimenProps = {
  item: PreviewItem;
  label: string;
  onPick: () => void;
  values: TokenValues;
};

function Specimen({ item, label, onPick, values }: SpecimenProps) {
  return (
    <Box position='relative'>
      <ReferenceWidget size={item.size} values={values}>
        {item.specimen}
      </ReferenceWidget>
      <Box
        appearance='none'
        aria-label={label}
        backgroundColor='transparent'
        borderStyle='hidden'
        cursor='pointer'
        height='full'
        inset='none'
        onClick={onPick}
        outlineColor='focus'
        outlineStyle={{ default: 'none', focusVisible: 'solid' }}
        outlineWidth='focus'
        padding='none'
        position='absolute'
        tagName='button'
        type='button'
        width='full'
      />
    </Box>
  );
}
