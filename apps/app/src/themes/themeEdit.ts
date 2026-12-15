import type { StoredTheme, Theme } from '@mfdiy/schema';

/** How far back undo goes. */
const MAX_UNDO_STEPS = 100;

/**
 * A theme being changed in the theme editor (themes/theme-library.md). Saving doesn't clear its
 * history, so undo reaches past a save.
 */
export type ThemeEdit = {
  /** The saved version these changes were made to. */
  base: StoredTheme;
  future: readonly Theme[];
  /** Names the run of changes the last one belonged to, such as one token's (themes/theme-library.md). */
  merge?: string | undefined;
  past: readonly Theme[];
  theme: Theme;
};

export function startThemeEdit(base: StoredTheme): ThemeEdit {
  return { base, future: [], past: [], theme: base.theme };
}

/** Whether there are changes to save. Undoing all of them counts as none. */
export function isThemeDirty(edit: ThemeEdit): boolean {
  return edit.theme !== edit.base.theme;
}

/**
 * A change to the theme; one with the same `merge` as the last is part of the same undo step
 * (themes/theme-library.md).
 */
export function changeTheme(edit: ThemeEdit, theme: Theme, merge?: string): ThemeEdit {
  if (merge !== undefined && merge === edit.merge) {
    return { ...edit, future: [], theme };
  }

  return { ...edit, future: [], merge, past: [...edit.past, edit.theme].slice(-MAX_UNDO_STEPS), theme };
}

export function undoTheme(edit: ThemeEdit): ThemeEdit {
  const previous = edit.past.at(-1);

  return previous
    ? { ...edit, future: [edit.theme, ...edit.future], merge: undefined, past: edit.past.slice(0, -1), theme: previous }
    : edit;
}

export function redoTheme(edit: ThemeEdit): ThemeEdit {
  const [next, ...future] = edit.future;

  return next ? { ...edit, future, merge: undefined, past: [...edit.past, edit.theme], theme: next } : edit;
}

/** After `sent` was saved as `revision`. Changes made in the meantime are still unsaved. */
export function themeSaved(edit: ThemeEdit, sent: Theme, revision: number): ThemeEdit {
  return { ...edit, base: { ...edit.base, revision, theme: sent } };
}
