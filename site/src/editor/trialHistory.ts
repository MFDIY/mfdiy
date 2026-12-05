import type { MfdDocument } from '@mfdiy/schema';

/** How far back undo goes. */
const MAX_UNDO_STEPS = 100;

/**
 * The trial's profile and its undo history: as the app's (`documents/edit.ts`), with nothing
 * saved and no themes to choose, so only the document.
 */
export type TrialHistory = {
  document: MfdDocument;
  future: readonly MfdDocument[];
  /** Names the run of typing the last change belonged to, if any (0023). */
  merge?: string | undefined;
  past: readonly MfdDocument[];
};

export function startHistory(document: MfdDocument): TrialHistory {
  return { document, future: [], past: [] };
}

/** A change; one with the same `merge` as the last is part of the same undo step (0023). */
export function changed(history: TrialHistory, document: MfdDocument, merge?: string): TrialHistory {
  if (merge !== undefined && merge === history.merge) {
    return { ...history, document, future: [] };
  }

  return {
    document,
    future: [],
    merge,
    past: [...history.past, history.document].slice(-MAX_UNDO_STEPS)
  };
}

export function undone(history: TrialHistory): TrialHistory {
  const previous = history.past.at(-1);

  return previous
    ? { document: previous, future: [history.document, ...history.future], past: history.past.slice(0, -1) }
    : history;
}

export function redone(history: TrialHistory): TrialHistory {
  const [next, ...future] = history.future;

  return next ? { document: next, future, past: [...history.past, history.document] } : history;
}

/** The first page that differs, so undo and redo can show what they changed. */
export function changedPageId(before: MfdDocument, after: MfdDocument): string | undefined {
  return after.pages.find(page => !before.pages.includes(page))?.id;
}
