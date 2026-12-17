import type { MfdDocument, ProfileThemes } from '@mfdiy/schema';

/** How far back undo goes. */
const MAX_UNDO_STEPS = 100;

/**
 * What the profile editor changes: the document, and the player's themes for it, which are kept
 * with it but aren't part of it (ADR-0012).
 */
export type ProfileSnapshot = {
  document: MfdDocument;
  themes: ProfileThemes | undefined;
};

/**
 * A profile being edited, with its undo history. A host can keep more on it, such as the saved
 * version the changes were made to; every step keeps it.
 */
export type ProfileHistory = ProfileSnapshot & {
  future: readonly ProfileSnapshot[];
  /** Names the run of typing the last change belonged to, if any. */
  merge?: string | undefined;
  past: readonly ProfileSnapshot[];
};

/** A history with nothing to undo or redo yet. */
export function startProfileHistory({ document, themes }: ProfileSnapshot): ProfileHistory {
  return { document, future: [], past: [], themes };
}

/**
 * A change to the document; one with the same `merge` as the last is part of the same undo step. A
 * pick or a toggle is a step of its own; typing in a field becomes one step when the field is left,
 * never one per keystroke.
 */
export function changeProfile<H extends ProfileHistory>(history: H, document: MfdDocument, merge?: string): H {
  return step(history, { document, themes: history.themes }, merge);
}

/** A change of theme for the profile or a page (themes/choosing-a-theme.md): an undo step of its own. */
export function changeProfileThemes<H extends ProfileHistory>(history: H, themes: ProfileThemes | undefined): H {
  return step(history, { document: history.document, themes });
}

function step<H extends ProfileHistory>(history: H, next: ProfileSnapshot, merge?: string): H {
  if (merge !== undefined && merge === history.merge) {
    return { ...history, ...next, future: [] };
  }

  return {
    ...history,
    ...next,
    future: [],
    merge,
    past: [...history.past, snapshot(history)].slice(-MAX_UNDO_STEPS)
  };
}

function snapshot({ document, themes }: ProfileSnapshot): ProfileSnapshot {
  return { document, themes };
}

export function undoProfile<H extends ProfileHistory>(history: H): H {
  const previous = history.past.at(-1);

  return previous
    ? {
        ...history,
        ...previous,
        future: [snapshot(history), ...history.future],
        merge: undefined,
        past: history.past.slice(0, -1)
      }
    : history;
}

export function redoProfile<H extends ProfileHistory>(history: H): H {
  const [next, ...future] = history.future;

  return next ? { ...history, ...next, future, merge: undefined, past: [...history.past, snapshot(history)] } : history;
}

/** The first page that differs, or whose own theme does, so undo and redo can show what they changed. */
export function changedPageId(before: ProfileSnapshot, after: ProfileSnapshot): string | undefined {
  return (
    after.document.pages.find(page => !before.document.pages.includes(page))?.id ??
    after.document.pages.find(page => before.themes?.pages?.[page.id] !== after.themes?.pages?.[page.id])?.id
  );
}
