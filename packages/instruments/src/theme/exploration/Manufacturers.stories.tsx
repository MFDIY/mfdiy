import type { Theme } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { manufacturerThemes } from './manufacturers.js';
import { Alarms, FlightPage, Mfd } from './pages.js';
import { findStorybookTheme } from './storybookThemes.js';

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
