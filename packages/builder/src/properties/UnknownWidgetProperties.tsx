import type { Page, WidgetInstance } from '@mfdiy/schema';

import { removeWidget } from '@mfdiy/schema';
import { Box, Button, IconButton, Stack, Text, usePanelForm } from '@mfdiy/ui/components';

export type UnknownWidgetPropertiesProps = {
  onChange: (page: Page, merge?: string) => void;
  onSelect: (id: string | null) => void;
  page: Page;
  widget: WidgetInstance;
};

/**
 * The properties of a widget whose type this version doesn't know, e.g. one from a newer version or
 * a type since removed: only Remove, as there's no manifest to build fields from
 * (builder/properties-panel.md).
 */
export function UnknownWidgetProperties({ onChange, onSelect, page, widget }: UnknownWidgetPropertiesProps) {
  const sidebar = usePanelForm() === 'sidebars';

  function remove() {
    onChange(removeWidget(page, widget.id));
    onSelect(null);
  }

  return (
    <Box>
      <Box flexShrink='0' paddingBottom='4x'>
        {sidebar ? (
          <Box alignItems='center' display='flex' gap='2x' height='control'>
            <Box flexGrow='1' minWidth='none'>
              <Text tagName='h2' truncate variant='heading'>
                {widget.type}
              </Text>
            </Box>
            <IconButton icon='delete' label='Remove' onClick={remove} />
          </Box>
        ) : (
          <Button icon='delete' onClick={remove} width='full'>
            Remove
          </Button>
        )}
      </Box>
      <Stack spacing='5x'>
        <Text color='text.dim' variant='body'>
          This widget’s type, “{widget.type}”, isn’t known to this version of MFDIY, so it can’t be shown or changed. It
          may come from a newer version.
        </Text>
      </Stack>
    </Box>
  );
}
