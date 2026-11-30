import type { Theme } from '@mfdiy/schema';

import { builtInThemes } from '../themes.js';

import { manufacturerThemes } from './manufacturers.js';

export { manufacturerThemes } from './manufacturers.js';

/**
 * Stories only: the themes Storybook's toolbar offers, the built-in ones and then the
 * manufacturers' exploration themes, which never ship.
 */
export const storybookThemes: Theme[] = [...builtInThemes, ...manufacturerThemes];

/** Stories only: the theme picked in the toolbar, by name, else the first built-in theme. */
export function findStorybookTheme(name: unknown): Theme | undefined {
  return storybookThemes.find(theme => theme.name === name) ?? builtInThemes[0];
}
