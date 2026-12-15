import { createContext, useContext } from 'react';

import { themeOptions, type ThemeOption } from './themes.js';

/**
 * The themes the player has (themes/choosing-a-theme.md): the built-in ones, then their own, which
 * the app gets from the bridge. Without a provider, only the built-in ones.
 */
export const ThemeOptionsContext = createContext<readonly ThemeOption[]>(themeOptions);

/** The themes the player can choose and wear, built-in ones first. */
export function useThemeOptions(): readonly ThemeOption[] {
  return useContext(ThemeOptionsContext);
}
