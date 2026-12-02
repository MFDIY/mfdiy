import type { MfdDocument, ProfileThemes, StoredDocument } from '@mfdiy/schema';

/** How far back undo goes. */
const MAX_UNDO_STEPS = 100;

/**
 * What the builder changes: the document, and the player's themes for it, which are saved with it
 * but aren't part of it (0027).
 */
export type Snapshot = {
  document: MfdDocument;
  themes: ProfileThemes | undefined;
};

/** A document being edited. Saving doesn't clear its history, so undo reaches past a save. */
export type Edit = Snapshot & {
  /** The saved version these changes were made to. */
  base: StoredDocument;
  future: readonly Snapshot[];
  /** Names the run of typing the last change belonged to, if any (0023). */
  merge?: string | undefined;
  past: readonly Snapshot[];
};

export function startEdit(base: StoredDocument): Edit {
  return { base, past: [], document: base.document, themes: base.themes, future: [] };
}

/** Whether there are changes to save. Undoing all of them counts as none. */
export function isDirty(edit: Edit): boolean {
  return edit.document !== edit.base.document || edit.themes !== edit.base.themes;
}

/** A change to the document; one with the same `merge` as the last is part of the same undo step (0023). */
export function change(edit: Edit, document: MfdDocument, merge?: string): Edit {
  return step(edit, { document, themes: edit.themes }, merge);
}

/** A change of theme for the profile or a page (0027): an undo step of its own. */
export function changeThemes(edit: Edit, themes: ProfileThemes | undefined): Edit {
  return step(edit, { document: edit.document, themes });
}

function step(edit: Edit, next: Snapshot, merge?: string): Edit {
  if (merge !== undefined && merge === edit.merge) {
    return { ...edit, ...next, future: [] };
  }

  return { ...edit, ...next, past: [...edit.past, snapshot(edit)].slice(-MAX_UNDO_STEPS), future: [], merge };
}

function snapshot({ document, themes }: Snapshot): Snapshot {
  return { document, themes };
}

export function undo(edit: Edit): Edit {
  const previous = edit.past.at(-1);

  return previous
    ? { ...edit, ...previous, past: edit.past.slice(0, -1), future: [snapshot(edit), ...edit.future], merge: undefined }
    : edit;
}

export function redo(edit: Edit): Edit {
  const [next, ...future] = edit.future;

  return next ? { ...edit, ...next, past: [...edit.past, snapshot(edit)], future, merge: undefined } : edit;
}

/** After `sent` was saved as `revision`. Changes made in the meantime are still unsaved. */
export function saved(edit: Edit, sent: Snapshot, revision: number): Edit {
  const { themes: _, ...base } = edit.base;

  return {
    ...edit,
    base: { ...base, document: sent.document, revision, ...(sent.themes ? { themes: sent.themes } : {}) }
  };
}

/** The first page that differs, or whose own theme does, so undo and redo can show what they changed. */
export function changedPageId(before: Snapshot, after: Snapshot): string | undefined {
  return (
    after.document.pages.find(page => !before.document.pages.includes(page))?.id ??
    after.document.pages.find(page => before.themes?.pages?.[page.id] !== after.themes?.pages?.[page.id])?.id
  );
}
