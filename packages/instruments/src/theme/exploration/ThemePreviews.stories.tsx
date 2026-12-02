import type { Meta, StoryObj } from '@storybook/react-vite';

import '@fontsource-variable/azeret-mono';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/jost';
import '@fontsource-variable/oxanium';
import '@fontsource-variable/saira/wdth';
import '@fontsource-variable/space-grotesk';
import '@fontsource/barlow-condensed';
import '@fontsource/barlow-condensed/500';
import '@fontsource/barlow-condensed/600';
import '@fontsource/barlow-condensed/700';
import '@fontsource/ibm-plex-mono';
import '@fontsource/space-mono';
import '@fontsource/space-mono/700';

import { ThemePreview } from '../ThemePreview.js';

import { fontPairings, pairingFonts } from './fonts.js';
import { manufacturerThemes } from './manufacturers.js';

/** Every manufacturer theme's preview with its pairing of fonts, as the theme picker would show it. */
function Previews({ width }: { width: number }) {
  return (
    <div
      style={{
        background: '#111',
        display: 'grid',
        gap: '16px',
        gridTemplateColumns: `repeat(auto-fill, ${width}px)`,
        padding: '16px'
      }}
    >
      {manufacturerThemes.map(theme => {
        const pairing = fontPairings[theme.name];
        const fonts = pairing ? pairingFonts(pairing) : undefined;

        return (
          <div key={theme.name} style={fonts?.type}>
            <ThemePreview fontVariables={fonts?.variables} theme={theme} />
          </div>
        );
      })}
    </div>
  );
}

export default {
  title: 'Exploration/Theme previews',
  // Exploration, not a component, so no docs page.
  tags: ['!autodocs'],
  parameters: { mfdFrame: false },
  play: async () => {
    await document.fonts.ready;
  }
} satisfies Meta;

/** At a card's size in the properties panel. Never shipped under these names. */
export const AtCardSize: StoryObj = { render: () => <Previews width={160} /> };

/** The same, larger, to see the details. */
export const Larger: StoryObj = { tags: ['!test'], render: () => <Previews width={320} /> };
