import type { FailedOutcome } from '../documents/documentText.js';

import { failureText } from '../documents/documentText.js';

/**
 * Why a request about one of the player's themes failed (themes/theme-library.md), as `failureText`
 * says it for profiles.
 */
export const themeFailureText: Record<FailedOutcome['status'], string> = {
  ...failureText,
  full: 'There’s no room for more themes. Delete one first.',
  'not-found': 'This theme has been deleted on another device.',
  stale: 'This theme was changed on another device. Check it and try again.'
};

/** A new theme's name until it's renamed (themes/theme-library.md). */
export const NEW_THEME_NAME = 'New theme';
