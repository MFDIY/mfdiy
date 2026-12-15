import type { Area, Theme, Thresholds } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Box, Text } from '@mfdiy/ui/components';
import { assignInlineVars } from '@vanilla-extract/dynamic';

import { Bar } from '../primitives/Bar.js';
import { CornerBox } from '../primitives/CornerBox.js';
import { Light } from '../primitives/Light.js';
import { Readout } from '../primitives/Readout.js';
import { cell, pageCell } from '../primitives/shared.css.js';
import { applyTokens } from '../theme/applyTokens.js';
import { root } from '../theme/root.css.js';
import { findStorybookTheme } from '../theme/storybookThemes.js';
import { formatNumber } from '../widgets/format.js';

import { LayoutArea, LayoutGrid } from './Layout.js';
import * as styles from './PageCell.stories.css.js';

const en = (value: number, digits = 0) => formatNumber(value, { digits, locale: 'en' });

const at = (column: number, row: number, columnSpan: number, rowSpan: number): Area => ({
  column,
  columnSpan,
  row,
  rowSpan
});

const fuel: Thresholds = { low: { critical: 10, warning: 25 } };

function Cell({ area, children }: { area: Area; children: ReactNode }) {
  return (
    <LayoutArea area={area} minHeight='none' minWidth='none'>
      <CornerBox>{children}</CornerBox>
    </LayoutArea>
  );
}

/** A 16:10 page of widgets of many sizes, in a 24 × 15 grid as a new page gets (builder/shapes-and-grids.md). */
function Page({ measuresCell, theme, title }: { measuresCell: boolean; theme: Theme | undefined; title: string }) {
  return (
    <Box
      className={root}
      cssVariables={{
        ...applyTokens(theme?.tokens),
        ...(measuresCell ? {} : assignInlineVars({ [cell]: '25cqmin', [pageCell]: '0px' }))
      }}
      display='flex'
      flexDirection='column'
      gap='2x'
      padding='2x'
    >
      <Text variant='label'>{title}</Text>
      <Box className={styles.screen} containerType='size'>
        <Box className={styles.page} height='full'>
          <LayoutGrid
            className={styles.grid}
            grid={{ columns: 24, rows: 15 }}
            height='full'
            measuresCell={measuresCell}
          >
            <Cell area={at(1, 1, 8, 10)}>
              <Bar label='Hydrogen' max={100} min={0} number={en(76)} unit='%' value={76} />
            </Cell>
            <Cell area={at(1, 11, 4, 5)}>
              <Bar label='Quantum' max={100} min={0} number={en(22)} thresholds={fuel} unit='%' value={22} />
            </Cell>
            <Cell area={at(5, 11, 4, 5)}>
              <Bar ends={['0', '100']} label='Shields' max={100} min={0} number={en(91)} unit='%' value={91} />
            </Cell>
            <Cell area={at(9, 1, 8, 4)}>
              <Readout boxed characters={4} label='SCM speed' unit='m/s' value={en(212, 4)} />
            </Cell>
            <Cell area={at(17, 1, 4, 4)}>
              <Readout boxed characters={3} label='Mode' value='SCM' />
            </Cell>
            <Cell area={at(21, 1, 4, 4)}>
              <Readout boxed characters={3} label='Power' unit='%' value={en(64)} />
            </Cell>
            <Cell area={at(9, 5, 8, 3)}>
              <Bar label='Cooler' max={100} min={0} number={en(58)} orientation='horizontal' unit='%' value={58} />
            </Cell>
            <Cell area={at(9, 8, 16, 3)}>
              <Bar label='Boost' max={100} min={0} number={en(40)} orientation='horizontal' unit='%' value={40} />
            </Cell>
            <Cell area={at(17, 5, 4, 3)}>
              <Light label='Gear' state='on' />
            </Cell>
            <Cell area={at(21, 5, 4, 3)}>
              <Light label='Lights' state='off' />
            </Cell>
            <Cell area={at(9, 11, 8, 5)}>
              <Readout boxed characters={5} label='Altitude' unit='m' value={en(12840)} />
            </Cell>
            <Cell area={at(17, 11, 4, 5)}>
              <Readout boxed characters={3} label='Crew' value={en(2)} />
            </Cell>
            <Cell area={at(21, 11, 4, 5)}>
              <Readout boxed characters={4} label='Range' unit='km' value={en(1200)} />
            </Cell>
          </LayoutGrid>
        </Box>
      </Box>
    </Box>
  );
}

export default {
  title: 'Layout/Page cell',
  // A comparison of two ways to size, not a component, so no docs page.
  tags: ['!autodocs'],
  parameters: { mfdFrame: false }
} satisfies Meta;

/**
 * The same page twice: on the left, each widget sizes its padding, gaps and labels by its own size,
 * so a big bar's insides sit further in than a small one's under it; on the right, by the page's
 * cell, so they line up on every widget, and labels are one size (ADR-0018).
 */
export const Comparison: StoryObj = {
  render: (_, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <Box display='flex' flexWrap='wrap' gap='4x' padding='4x'>
        <Page measuresCell={false} theme={theme} title="Each widget's own size (before)" />
        <Page measuresCell theme={theme} title="The page's cell" />
      </Box>
    );
  }
};
