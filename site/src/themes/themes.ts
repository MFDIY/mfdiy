import type { Theme } from '@mfdiy/schema';

import { seedTokens, themeOptions, type ThemeSeed } from '@mfdiy/instruments';
import { THEME_SCHEMA_VERSION } from '@mfdiy/schema';

/** A line about each standard theme, by id. */
const about: Record<string, string> = {
  'amber-crt': 'Amber on black, as an old terminal glowed.',
  cherenkov: 'Pale ice cyan on slate, with gold for warning and a true red for critical. The default.',
  paper: 'Black ink on warm paper, as an e-ink screen shows it. Colour only when something needs you.',
  'phosphor-crt': 'Green phosphor on black, glowing as an old monitor did.'
};

/** A theme the section shows, with a line about it. */
export type ShownTheme = { about: string; id: string; theme: Theme };

/** The standard themes, each with its line. */
export const standardThemes: ShownTheme[] = themeOptions.map(option => ({
  about: about[option.id] ?? '',
  id: option.id,
  theme: option.theme
}));

function seeded(id: string, name: string, seed: ThemeSeed): ShownTheme {
  return {
    about: `Seeded from ${seed.accent}${seed.light ? ', light' : ''} in the theme editor.`,
    id,
    theme: { schema: THEME_SCHEMA_VERSION, name, tokens: seedTokens(seed) }
  };
}

/** Two themes a player might make, each seeded from one colour, as the theme editor seeds them (0028). */
export const playerThemes: ShownTheme[] = [
  seeded('orchid', 'Orchid', { accent: '#d58cff' }),
  seeded('signal', 'Signal', { accent: '#e2470f', light: true })
];
