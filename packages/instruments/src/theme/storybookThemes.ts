import type { Theme } from '@mfdiy/schema';

import { builtInThemes } from './themes.js';

/** Stories only: the themes Storybook's toolbar offers, the built-in ones. */
export const storybookThemes: Theme[] = builtInThemes;

/** Stories only: the theme picked in the toolbar, by name, else the first built-in theme. */
export function findStorybookTheme(name: unknown): Theme | undefined {
  return storybookThemes.find(theme => theme.name === name) ?? builtInThemes[0];
}
