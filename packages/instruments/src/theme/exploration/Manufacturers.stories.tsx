import type { Theme, Thresholds } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';

import { Bar } from '../../primitives/Bar.js';
import { CornerBox } from '../../primitives/CornerBox.js';
import { Label } from '../../primitives/Label.js';
import { Light } from '../../primitives/Light.js';
import { Pressable } from '../../primitives/Pressable.js';
import { Readout } from '../../primitives/Readout.js';
import { RecentRange } from '../../primitives/RecentRange.js';
import { Trace, type TracePoints } from '../../primitives/Trace.js';
import { formatNumber } from '../../widgets/format.js';
import { applyTokens } from '../applyTokens.js';
import { root } from '../root.css.js';
import { token } from '../token.js';

import { manufacturerThemes } from './manufacturers.js';
import { findStorybookTheme } from './storybookThemes.js';

const en = (value: number, digits = 0) => formatNumber(value, { digits, locale: 'en' });

/** A minute of speed, wandering up to where it is now: the same every time. */
const speedHistory: TracePoints = {
  x: Array.from({ length: 60 }, (_, index) => index / 59),
  value: Array.from(
    { length: 60 },
    (_, index) => 160 + index * 0.9 + Math.sin(index / 4) * 28 + Math.sin(index / 1.7) * 9
  )
};

const fuelThresholds: Thresholds = { low: { critical: 10, warning: 25 } };

const area = (column: number, row: number, columns = 1, rows = 1) => ({
  gridColumn: `${column} / span ${columns}`,
  gridRow: `${row} / span ${rows}`
});

function Cell({ at, children }: { at: ReturnType<typeof area>; children: ReactNode }) {
  return (
    <div style={{ ...at, minHeight: 0, minWidth: 0 }}>
      <CornerBox>{children}</CornerBox>
    </div>
  );
}

/**
 * The starter profile's Flight page, with a widget in every state worth seeing: a value with its
 * history, a critical value, bars nominal and in warning, lights on, off, in warning and critical, press answers,
 * and page buttons.
 */
function FlightPage() {
  return (
    <div
      style={{
        display: 'grid',
        gap: token('gap'),
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        gridTemplateRows: 'repeat(5, minmax(0, 1fr))',
        height: '100%',
        padding: token('gap'),
        boxSizing: 'border-box'
      }}
    >
      <Cell at={area(1, 1, 2)}>
        <Readout
          characters={4}
          label='SCM speed'
          surface={<Trace max={400} min={0} points={speedHistory} />}
          unit='m/s'
          value={en(212, 4)}
        />
      </Cell>
      <Cell at={area(3, 1, 2)}>
        <Readout characters={3} label='Hull' state='critical' unit='%' value={en(9, 3)} />
      </Cell>
      <Cell at={area(1, 2, 2)}>
        <Bar
          label='Hydrogen'
          max={100}
          min={0}
          number={en(76)}
          orientation='horizontal'
          recent={<RecentRange high={81} low={74} max={100} min={0} orientation='horizontal' />}
          unit='%'
          value={76}
        />
      </Cell>
      <Cell at={area(3, 2, 2)}>
        <Bar
          label='Quantum'
          max={100}
          min={0}
          number={en(18)}
          orientation='horizontal'
          recent={
            <RecentRange high={22} low={18} max={100} min={0} orientation='horizontal' thresholds={fuelThresholds} />
          }
          state='warning'
          thresholds={fuelThresholds}
          unit='%'
          value={18}
        />
      </Cell>
      <Cell at={area(1, 3)}>
        <Pressable onPress={() => {}}>
          <Light label='Gear' state='on' />
        </Pressable>
      </Cell>
      <Cell at={area(2, 3)}>
        <Pressable onPress={() => {}}>
          <Light label='Decpl' state='off' />
        </Pressable>
      </Cell>
      <Cell at={area(3, 3)}>
        <Pressable onPress={() => {}} status='ok'>
          <Light label='ESP' state='warning' />
        </Pressable>
      </Cell>
      <Cell at={area(4, 3)}>
        <Light label='Fire' state='critical' />
      </Cell>
      <Cell at={area(1, 4, 2)}>
        <Pressable onPress={() => {}} status='pending'>
          <Label text='Lights' />
        </Pressable>
      </Cell>
      <Cell at={area(3, 4, 2)}>
        <Pressable onPress={() => {}} status='failed'>
          <Label text='Doors' />
        </Pressable>
      </Cell>
      <Cell at={area(1, 5, 2)}>
        <Pressable current onPress={() => {}}>
          <Light label='Flight' state='on' />
        </Pressable>
      </Cell>
      <Cell at={area(3, 5, 2)}>
        <Pressable onPress={() => {}}>
          <Light label='Shields' state='off' />
        </Pressable>
      </Cell>
    </div>
  );
}

/** An MFD the size of a page on a small tablet, in a theme. */
function Mfd({ height, theme, width }: { height: number; theme: Theme | undefined; width: number }) {
  return (
    <Box className={root} cssVariables={applyTokens(theme?.tokens)}>
      <div style={{ containerType: 'size', height: `${height}px`, width: `${width}px` }}>
        <FlightPage />
      </div>
    </Box>
  );
}

function Gallery({ themes }: { themes: Theme[] }) {
  return (
    <div
      style={{
        background: '#000',
        display: 'grid',
        gap: '16px',
        gridTemplateColumns: 'repeat(auto-fill, 360px)',
        padding: '16px'
      }}
    >
      {themes.map(theme => (
        <div key={theme.name} style={{ display: 'grid', gap: '8px' }}>
          <div style={{ color: '#ccc', font: '12px monospace' }}>{theme.name}</div>
          <Mfd height={410} theme={theme} width={360} />
        </div>
      ))}
    </div>
  );
}

export default {
  title: 'Exploration/Manufacturers',
  // Exploration themes, not a component, so no docs page.
  tags: ['!autodocs'],
  parameters: { mfdFrame: false }
} satisfies Meta;

/**
 * Every manufacturer's theme on the same page, side by side: what changes is only the look. Never
 * shipped under these names.
 */
export const AllThemes: StoryObj = {
  // Taller than the test's viewport, which doesn't screenshot reliably; the parts below are tested.
  tags: ['!test'],
  render: () => <Gallery themes={manufacturerThemes} />
};

/** Aegis to Consolidated Outland, for the screenshot tests. */
export const ThemesAToC: StoryObj = {
  tags: ['!dev'],
  render: () => <Gallery themes={manufacturerThemes.slice(0, 6)} />
};

/** Crusader to Kruger, for the screenshot tests. */
export const ThemesCToK: StoryObj = {
  tags: ['!dev'],
  render: () => <Gallery themes={manufacturerThemes.slice(6, 12)} />
};

/** MISC to Tumbril, for the screenshot tests. */
export const ThemesMToT: StoryObj = {
  tags: ['!dev'],
  render: () => <Gallery themes={manufacturerThemes.slice(12)} />
};

/** The page in the theme picked in the toolbar, at the size of a tablet's screen. */
export const OnePage: StoryObj = {
  render: (_args, context) => <Mfd height={760} theme={findStorybookTheme(context.globals['theme'])} width={600} />
};
