import type { TokenName, TokenValues } from '@mfdiy/schema';

import { Box, ScrollContainer } from '@mfdiy/ui/components';

import { ThemePanel } from './ThemePanel.js';

export type ThemeEditorProps = {
  /** Fires with a token's new value, or `undefined` to follow its fallback again. */
  onChange: (name: TokenName, value: string | undefined) => void;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * Makes and changes a theme (0028): one column of sections, the same on every device down to a
 * 320 px phone, each showing what it changes on the reference screen as it's edited.
 */
export function ThemeEditor({ onChange, values }: ThemeEditorProps) {
  return (
    <ScrollContainer hideEdges>
      <Box display='flex' justifyContent='center'>
        <Box maxWidth='column' paddingBottom='8x' paddingLeft='4x' paddingRight='4x' width='full'>
          <ThemePanel onChange={onChange} values={values} />
        </Box>
      </Box>
    </ScrollContainer>
  );
}
