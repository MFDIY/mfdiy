import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { THEME_SCHEMA_VERSION, type Theme } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';

import { LayoutArea, LayoutGrid } from '../layout/Layout.js';
import { referenceTheme } from '../layout/referenceScreen.js';
import { Bar } from '../primitives/Bar.js';
import { grid } from '../primitives/Comparison.css.js';
import { STORY_CELL } from '../primitives/Comparison.js';
import { CornerBox } from '../primitives/CornerBox.js';
import { Label } from '../primitives/Label.js';
import { Light } from '../primitives/Light.js';
import { Pressable } from '../primitives/Pressable.js';
import { Readout } from '../primitives/Readout.js';
import { Trace } from '../primitives/Trace.js';
import { formatNumber } from '../widgets/format.js';

import { root } from './root.css.js';
import { iceCandidate, phosphor, skyCandidate, tealCandidate } from './themes.js';

/*
 * Temporary: the candidates for the flagship theme beside Phosphor, on one small MFD each, until
 * the maintainer picks one (0020). Removed with the candidates that lose.
 */

const meta = {
  title: 'Theme / Flagship',
  tags: ['!autodocs'],
  parameters: { mfdFrame: false }
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const COLUMNS = 14;
const ROWS = 9;

const candidates: Theme[] = [
  { schema: THEME_SCHEMA_VERSION, name: 'Phosphor', tokens: phosphor },
  iceCandidate,
  tealCandidate,
  skyCandidate
];

const en = (value: number, decimals = 0) => formatNumber(value, { decimals, locale: 'en' });

const samples = 60;
const speedTrace = {
  x: Array.from({ length: samples }, (_, index) => index / (samples - 1)),
  value: Array.from(
    { length: samples },
    (_, index) => 180 + 40 * Math.sin(index / 7) + 12 * Math.sin(index / 2.3) + index * 0.6
  )
};

type Placed = { area: [column: number, row: number, columns: number, rows: number]; content: ReactNode };

const widgets: Placed[] = [
  {
    area: [1, 1, 5, 3],
    content: (
      <CornerBox>
        <Readout
          boxed
          characters={4}
          label='SCM speed'
          surface={<Trace max={260} min={100} points={speedTrace} />}
          unit='m/s'
          value={en(212)}
        />
      </CornerBox>
    )
  },
  {
    area: [6, 1, 4, 3],
    content: (
      <CornerBox>
        <Readout boxed characters={5} decimals={1} label='Fuel' state='warning' unit='%' value={en(22.4, 1)} />
      </CornerBox>
    )
  },
  {
    area: [10, 1, 3, 3],
    content: (
      <Pressable onPress={() => undefined}>
        <Light label='Gear' state='on' />
      </Pressable>
    )
  },
  {
    area: [1, 4, 9, 3],
    content: (
      <CornerBox>
        <Bar
          characters={3}
          ends={['0', '100']}
          label='Shield front'
          max={100}
          min={0}
          number={en(72)}
          thresholds={{ low: { critical: 10, warning: 25 } }}
          unit='%'
          value={72}
        />
      </CornerBox>
    )
  },
  {
    area: [10, 4, 3, 3],
    content: (
      <CornerBox>
        <Light label='Fire' state='critical' tint='critical' />
      </CornerBox>
    )
  },
  {
    area: [1, 7, 3, 3],
    content: (
      <Pressable onPress={() => undefined}>
        <Label text='Request landing' />
      </Pressable>
    )
  },
  {
    area: [4, 7, 3, 3],
    content: (
      <Pressable onPress={() => undefined}>
        <Light label='Lights' state='off' />
      </Pressable>
    )
  },
  {
    area: [7, 7, 3, 3],
    content: (
      <CornerBox>
        <Light label='Quantum' state='warning' tint='warning' />
      </CornerBox>
    )
  },
  {
    area: [10, 7, 3, 3],
    content: (
      <CornerBox>
        <Readout boxed characters={4} label='Hull' state='critical' unit='%' value={en(18)} />
      </CornerBox>
    )
  },
  {
    area: [13, 1, 2, 9],
    content: (
      <CornerBox>
        <Bar
          characters={3}
          label='Throttle'
          max={100}
          min={0}
          number={en(64)}
          orientation='vertical'
          unit='%'
          value={64}
        />
      </CornerBox>
    )
  }
];

function Screen({ theme }: { theme: Theme }) {
  return (
    <div style={{ display: 'grid', gap: '4px' }}>
      <div style={{ font: '12px monospace', opacity: 0.7 }}>{theme.name}</div>
      <Box className={root} cssVariables={referenceTheme(theme.tokens)} padding='4x'>
        <div style={{ height: `${ROWS * STORY_CELL}px`, width: `${COLUMNS * STORY_CELL}px` }}>
          <LayoutGrid className={grid} grid={{ columns: COLUMNS, rows: ROWS }} height='full'>
            {widgets.map(({ area: [column, row, columnSpan, rowSpan], content }) => (
              <LayoutArea
                area={{ column, columnSpan, row, rowSpan }}
                key={`${column}-${row}`}
                minHeight='none'
                minWidth='none'
              >
                {content}
              </LayoutArea>
            ))}
          </LayoutGrid>
        </div>
      </Box>
    </div>
  );
}

/** Phosphor and the three candidates for the flagship theme, on the same widgets. */
export const Compare: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: 'repeat(2, max-content)', padding: '8px' }}>
      {candidates.map(theme => (
        <Screen key={theme.name} theme={theme} />
      ))}
    </div>
  )
};
