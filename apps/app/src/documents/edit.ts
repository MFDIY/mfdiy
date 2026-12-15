import type { ProfileHistory, ProfileSnapshot } from '@mfdiy/builder/profileHistory';
import type { StoredDocument } from '@mfdiy/schema';

import { startProfileHistory } from '@mfdiy/builder/profileHistory';

/**
 * A profile being edited in the app: its undo history (builder/profile-editor.md), and the saved
 * version on the bridge the changes were made to. Saving doesn't clear the history, so undo reaches
 * past a save.
 */
export type Edit = ProfileHistory & {
  /** The saved version these changes were made to. */
  base: StoredDocument;
};

export function startEdit(base: StoredDocument): Edit {
  return { ...startProfileHistory({ document: base.document, themes: base.themes }), base };
}

/** Whether there are changes to save. Undoing all of them counts as none. */
export function isDirty(edit: Edit): boolean {
  return edit.document !== edit.base.document || edit.themes !== edit.base.themes;
}

/** After `sent` was saved as `revision`. Changes made in the meantime are still unsaved. */
export function saved(edit: Edit, sent: ProfileSnapshot, revision: number): Edit {
  const { themes: _, ...base } = edit.base;

  return {
    ...edit,
    base: { ...base, document: sent.document, revision, ...(sent.themes ? { themes: sent.themes } : {}) }
  };
}
