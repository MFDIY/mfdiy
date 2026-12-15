import { ThemeSchema, type Theme } from '@mfdiy/schema';
import * as v from 'valibot';

/** Far beyond any theme; a larger file isn't one. */
const MAX_FILE_BYTES = 1_000_000;

export type PickedTheme = { status: 'ok'; theme: Theme } | { status: 'unreadable' };

/** Why a picked file isn't imported. */
export const unreadableThemeText = 'This file isn’t a theme MFDIY can read.';

/**
 * Asks the player for a theme file and reads it (themes/theme-library.md), checked against the theme
 * schema, as any theme from outside is. `undefined` when no file is picked.
 */
export function pickThemeFile(): Promise<PickedTheme | undefined> {
  const input = document.createElement('input');

  input.type = 'file';
  input.accept = '.json,application/json';

  return new Promise(resolve => {
    input.addEventListener('cancel', () => resolve(undefined));
    input.addEventListener('change', () => {
      const file = input.files?.[0];

      if (!file) {
        resolve(undefined);
      } else if (file.size > MAX_FILE_BYTES) {
        resolve({ status: 'unreadable' });
      } else {
        void file.text().then(text => resolve(parseTheme(text)));
      }
    });
    input.click();
  });
}

/** A theme from a file's text, or `unreadable`. */
export function parseTheme(text: string): PickedTheme {
  try {
    const parsed = v.safeParse(ThemeSchema, JSON.parse(text));

    return parsed.success ? { status: 'ok', theme: parsed.output } : { status: 'unreadable' };
  } catch {
    return { status: 'unreadable' };
  }
}

/** Saves the theme as a file named after it, through the browser's downloads (themes/theme-library.md). */
export function downloadTheme(theme: Theme): void {
  const url = URL.createObjectURL(new Blob([`${JSON.stringify(theme, null, 2)}\n`], { type: 'application/json' }));
  const link = document.createElement('a');

  link.href = url;
  link.download = `${theme.name.replaceAll(/[\\/:*?"<>|]/g, '-')}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
