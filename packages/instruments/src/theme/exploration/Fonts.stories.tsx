import type { Theme } from '@mfdiy/schema';
import type { Meta, StoryObj } from '@storybook/react-vite';

import '@fontsource-variable/azeret-mono';
import '@fontsource-variable/exo-2';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/jost';
import '@fontsource-variable/oxanium';
import '@fontsource-variable/recursive/full';
import '@fontsource-variable/saira/wdth';
import '@fontsource-variable/space-grotesk';
import '@fontsource/barlow-condensed';
import '@fontsource/barlow-condensed/500';
import '@fontsource/barlow-condensed/600';
import '@fontsource/barlow-condensed/700';
import '@fontsource/ibm-plex-mono';
import '@fontsource/space-mono';
import '@fontsource/space-mono/700';
import { Box } from '@mfdiy/ui/components';

import { applyTokens } from '../applyTokens.js';
import { root } from '../root.css.js';
import { builtInThemes } from '../themes.js';

import { fontCandidates, fontPairings, pairingFonts } from './fonts.js';
import { manufacturerThemes } from './manufacturers.js';
import { FlightPage, Mfd } from './pages.js';

const caption = { color: '#ccc', font: '12px monospace' } as const;

function Pairings({ themes }: { themes: Theme[] }) {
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
      {themes.map(theme => {
        const pairing = fontPairings[theme.name];

        return pairing ? (
          <div key={theme.name} style={{ display: 'grid', gap: '4px' }}>
            <div style={caption}>{theme.name}</div>
            <div style={{ ...caption, color: '#888' }}>
              {pairing.labels} · {pairing.numbers}
              {pairing.was ? ` (was ${pairing.was})` : ''}
            </div>
            <Mfd fonts={pairingFonts(pairing)} height={410} theme={theme} width={360}>
              <FlightPage />
            </Mfd>
          </div>
        ) : null;
      })}
    </div>
  );
}

/** Text in labels' capitals and as typed, digits, and letters from scripts beyond basic Latin. */
function Specimens() {
  return (
    <Box className={root} cssVariables={applyTokens(builtInThemes[0]?.tokens)} padding='4x'>
      <div style={{ display: 'grid', gap: '20px' }}>
        {fontCandidates.map(font => (
          <div key={font.name} style={{ display: 'grid', gap: '4px' }}>
            <div style={caption}>
              {font.name}: {font.kind}; {font.character}. Digits {font.advance} em. {font.scripts}.
            </div>
            <div style={{ fontFamily: `'${font.family}'`, fontSize: '28px', fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ letterSpacing: '0.12em', textTransform: 'uppercase' }}>Quantum fuel</span> 0123456789
            </div>
            <div style={{ fontFamily: `'${font.family}'`, fontSize: '20px' }}>
              Shields front · Żółć, Čeština, Ångström · Щит, Топливо · Ωμέγα
            </div>
          </div>
        ))}
      </div>
    </Box>
  );
}

export default {
  title: 'Exploration/Fonts',
  // Exploration, not a component, so no docs page.
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  // Screenshots wait for the fonts, which load once something uses them.
  play: async () => {
    await document.fonts.ready;
  }
} satisfies Meta;

/**
 * Each manufacturer theme with a pair of fonts, for labels and for numbers, on the same page. Only
 * fonts with tabular digits and more than basic Latin; where the research's pairing used one that
 * doesn't qualify, the caption says what it replaces. Never shipped under these names.
 */
export const AllPairings: StoryObj = {
  tags: ['!test'],
  render: () => <Pairings themes={manufacturerThemes} />
};

/** Aegis to Consolidated Outland, for the screenshot tests. */
export const PairingsAToC: StoryObj = {
  tags: ['!dev'],
  render: () => <Pairings themes={manufacturerThemes.slice(0, 6)} />
};

/** Crusader to Kruger, for the screenshot tests. */
export const PairingsCToK: StoryObj = {
  tags: ['!dev'],
  render: () => <Pairings themes={manufacturerThemes.slice(6, 12)} />
};

/** MISC to Tumbril, for the screenshot tests. */
export const PairingsMToT: StoryObj = {
  tags: ['!dev'],
  render: () => <Pairings themes={manufacturerThemes.slice(12)} />
};

/** Every candidate font: labels, digits, and the scripts it covers (a missing letter falls back to another font). */
export const AllSpecimens: StoryObj = {
  render: () => <Specimens />
};
