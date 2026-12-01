import type { Theme, Thresholds } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { Box } from '@mfdiy/ui/components';

import { Bar } from '../../primitives/Bar.js';
import { CornerBox } from '../../primitives/CornerBox.js';
import { Label } from '../../primitives/Label.js';
import { Light } from '../../primitives/Light.js';
import { Pressable, type PressableProps } from '../../primitives/Pressable.js';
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

const press = (props: Partial<PressableProps> = {}) => ({ onPress: () => {}, ...props });

/** A widget in its cell: pressable, or keeping the same room in a corner box, as on the MFD (0018). */
function Cell({
  at,
  children,
  pressable
}: {
  at: ReturnType<typeof area>;
  children: ReactNode;
  pressable?: Omit<PressableProps, 'children'>;
}) {
  return (
    <div style={{ ...at, minHeight: 0, minWidth: 0 }}>
      {pressable ? <Pressable {...pressable}>{children}</Pressable> : <CornerBox>{children}</CornerBox>}
    </div>
  );
}

const pageGrid = (columns: number, rows: number) => ({
  boxSizing: 'border-box' as const,
  display: 'grid',
  gap: token('gap'),
  gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
  gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
  height: '100%',
  padding: token('gap')
});

/**
 * The starter profile's Flight page at rest, as it mostly looks in flight: values, their history,
 * lights on and off, buttons and page buttons, and one warning.
 */
function FlightPage() {
  return (
    <div style={pageGrid(4, 5)}>
      <Cell at={area(1, 1, 2)}>
        <Readout
          boxed
          characters={4}
          label='SCM speed'
          surface={<Trace max={400} min={0} points={speedHistory} />}
          unit='m/s'
          value={en(212, 4)}
        />
      </Cell>
      <Cell at={area(3, 1, 2)} pressable={press()}>
        <Readout boxed characters={3} label='Mode' value='SCM' />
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
          number={en(22)}
          orientation='horizontal'
          recent={
            <RecentRange high={26} low={22} max={100} min={0} orientation='horizontal' thresholds={fuelThresholds} />
          }
          state='warning'
          thresholds={fuelThresholds}
          unit='%'
          value={22}
        />
      </Cell>
      <Cell at={area(1, 3)} pressable={press()}>
        <Light label='Gear' state='on' />
      </Cell>
      <Cell at={area(2, 3)} pressable={press()}>
        <Light label='Decpl' state='off' />
      </Cell>
      <Cell at={area(3, 3)} pressable={press()}>
        <Light label='ESP' state='on' />
      </Cell>
      <Cell at={area(4, 3)} pressable={press()}>
        <Light label='G-safe' state='on' />
      </Cell>
      <Cell at={area(1, 4, 2)} pressable={press({ status: 'ok' })}>
        <Label text='Lights' />
      </Cell>
      <Cell at={area(3, 4, 2)} pressable={press()}>
        <Label text='Doors' />
      </Cell>
      <Cell at={area(1, 5, 2)} pressable={press({ current: true })}>
        <Light label='Flight' state='on' />
      </Cell>
      <Cell at={area(3, 5, 2)} pressable={press()}>
        <Light label='Shields' state='off' />
      </Cell>
    </div>
  );
}

/** Everything that should shout: a critical value and bar, lights in warning and critical, a refused press. */
function Alarms() {
  return (
    <div style={pageGrid(4, 2)}>
      <Cell at={area(1, 1, 2)}>
        <Readout boxed characters={3} label='Hull' state='critical' unit='%' value={en(9, 3)} />
      </Cell>
      <Cell at={area(3, 1, 2)}>
        <Readout boxed characters={4} label='Temp' state='warning' unit='°C' value={en(412, 4)} />
      </Cell>
      <Cell at={area(1, 2)}>
        <Light label='QT' state='warning' />
      </Cell>
      <Cell at={area(2, 2)}>
        <Light label='Fire' state='critical' />
      </Cell>
      <Cell at={area(3, 2, 2)} pressable={press({ status: 'failed' })}>
        <Label text='Doors' />
      </Cell>
    </div>
  );
}

/** An MFD in a theme, at the size given. */
function Mfd({
  children,
  height,
  theme,
  width
}: {
  children: ReactNode;
  height: number;
  theme: Theme | undefined;
  width: number;
}) {
  return (
    <Box className={root} cssVariables={applyTokens(theme?.tokens)}>
      <div style={{ containerType: 'size', height: `${height}px`, width: `${width}px` }}>{children}</div>
    </Box>
  );
}

function Gallery({ alarms = false, themes }: { alarms?: boolean; themes: Theme[] }) {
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
          <Mfd height={alarms ? 180 : 410} theme={theme} width={360}>
            {alarms ? <Alarms /> : <FlightPage />}
          </Mfd>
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
 * Every manufacturer's theme on the same page at rest, side by side: what changes is only the
 * look. Never shipped under these names.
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

/** Everything that should shout, in every theme: alarms must stand out on brand (0022). */
export const AllAlarms: StoryObj = {
  tags: ['!test'],
  render: () => <Gallery alarms themes={manufacturerThemes} />
};

/** Aegis to Esperia's alarms, for the screenshot tests. */
export const AlarmsAToE: StoryObj = {
  tags: ['!dev'],
  render: () => <Gallery alarms themes={manufacturerThemes.slice(0, 9)} />
};

/** Gatac to Tumbril's alarms, for the screenshot tests. */
export const AlarmsGToT: StoryObj = {
  tags: ['!dev'],
  render: () => <Gallery alarms themes={manufacturerThemes.slice(9)} />
};

/** The page and its alarms in the theme picked in the toolbar, at the size of a tablet's screen. */
export const OnePage: StoryObj = {
  render: (_args, context) => {
    const theme = findStorybookTheme(context.globals['theme']);

    return (
      <div style={{ display: 'grid', gap: '16px' }}>
        <Mfd height={760} theme={theme} width={600}>
          <FlightPage />
        </Mfd>
        <Mfd height={300} theme={theme} width={600}>
          <Alarms />
        </Mfd>
      </div>
    );
  }
};
