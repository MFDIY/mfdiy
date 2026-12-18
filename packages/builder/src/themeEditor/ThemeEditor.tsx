import type { TokenName, TokenValues } from '@mfdiy/schema';

import { Box, ScrollContainer, Sheet, SheetPeekSpace } from '@mfdiy/ui/components';
import { useState } from 'react';

import { ThemeOverview } from './ThemeOverview.js';
import { BESIDE } from './ThemePanel.css.js';
import { sectionElementId, ThemePanel } from './ThemePanel.js';

export type ThemeEditorProps = {
  /** Fires with a token's new value, or `undefined` to follow its fallback again. */
  onChange: (name: TokenName, value: string | undefined) => void;
  /** The theme being edited. */
  values: TokenValues;
};

/**
 * Makes and changes a theme, without writing a theme file: one column of sections, the same on every
 * device down to a 320 px phone, each showing what it changes on the reference screen as it's edited;
 * where two columns fit, each section's head stays in view beside its fields. The preview, every
 * widget in the theme, is a sheet on every device, peeking until it's opened; pressing one of its
 * widgets closes it and goes to the section that edits it.
 */
export function ThemeEditor({ onChange, values }: ThemeEditorProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  function goTo(section: string) {
    setPreviewOpen(false);
    document.getElementById(sectionElementId(section))?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <Box display='flex' flexDirection='column' height='full' minHeight='none'>
      <Box display='flex' flexDirection='column' flexGrow='1' minHeight='none'>
        <ScrollContainer hideEdges>
          <Box display='flex' justifyContent='center'>
            <Box
              maxWidth={{ default: 'column', [BESIDE]: 'columns' }}
              paddingBottom='8x'
              paddingLeft='4x'
              paddingRight='4x'
              width='full'
            >
              <ThemePanel onChange={onChange} values={values} />
            </Box>
          </Box>
        </ScrollContainer>
      </Box>
      <SheetPeekSpace />
      <Sheet
        onClose={() => setPreviewOpen(false)}
        onOpen={() => setPreviewOpen(true)}
        open={previewOpen}
        peek
        title='Preview'
      >
        <ThemeOverview onPick={goTo} values={values} />
      </Sheet>
    </Box>
  );
}
