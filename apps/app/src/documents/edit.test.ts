import type { Snapshot } from './edit.js';
import type { StoredDocument } from '@mfdiy/schema';

import { createBlankDocument } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { change, changedPageId, changeThemes, isDirty, redo, saved, startEdit, undo } from './edit.js';

const [a, b, c] = ['A', 'B', 'C'].map(name => createBlankDocument(name, 'test')) as [
  StoredDocument['document'],
  StoredDocument['document'],
  StoredDocument['document']
];

const start = startEdit({ id: 'abcdef0123456789', revision: 1, updatedAt: 0, document: a });

const documents = (snapshots: readonly Snapshot[]) => snapshots.map(snapshot => snapshot.document);

describe('undo and redo', () => {
  it('goes back and forth', () => {
    const edit = change(change(start, b), c);

    expect(undo(edit).document).toBe(b);
    expect(undo(undo(edit)).document).toBe(a);
    expect(redo(undo(edit))).toEqual(edit);
  });

  it('does nothing at either end', () => {
    expect(undo(start)).toBe(start);
    expect(redo(start)).toBe(start);
  });

  it('forgets what was undone after a new change', () => {
    expect(change(undo(change(start, b)), c).future).toEqual([]);
  });

  it('makes typing in one field one step', () => {
    const typed = change(change(change(start, b, 'label 0'), c, 'label 0'), b, 'label 0');

    expect(documents(typed.past)).toEqual([a]);
    expect(undo(typed).document).toBe(a);
    expect(documents(change(typed, c, 'label 1').past)).toEqual([a, b]);
    expect(documents(change(typed, c).past)).toEqual([a, b]);
  });

  it('starts a new step after undo, even in the same field', () => {
    const typed = change(change(start, b, 'label 0'), c, 'other 0');

    expect(documents(change(undo(typed), c, 'other 0').past)).toEqual([a, b]);
  });

  it('keeps a limited number of steps', () => {
    let edit = start;

    for (let step = 0; step < 150; step++) {
      edit = change(edit, step % 2 ? b : c);
    }

    expect(edit.past).toHaveLength(100);
  });
});

describe('isDirty', () => {
  it('follows undo and redo', () => {
    const edit = change(start, b);

    expect(isDirty(start)).toBe(false);
    expect(isDirty(edit)).toBe(true);
    expect(isDirty(undo(edit))).toBe(false);
  });

  it('is measured from the last save, which undo reaches past', () => {
    const edit = saved(change(start, b), { document: b, themes: undefined }, 2);

    expect(isDirty(edit)).toBe(false);
    expect(isDirty(undo(edit))).toBe(true);
    expect(isDirty(redo(undo(edit)))).toBe(false);
  });

  it('includes changes made while saving', () => {
    const edit = saved(change(change(start, b), c), { document: b, themes: undefined }, 2);

    expect(isDirty(edit)).toBe(true);
    expect(edit.base.revision).toBe(2);
  });
});

describe('themes', () => {
  it('are a step of their own, undone and redone with the document', () => {
    const edit = changeThemes(change(start, b), { profile: 'paper' });

    expect(edit.document).toBe(b);
    expect(undo(edit).themes).toBeUndefined();
    expect(undo(edit).document).toBe(b);
    expect(redo(undo(edit)).themes).toEqual({ profile: 'paper' });
  });

  it('make the edit dirty, until saved', () => {
    const themes = { profile: 'paper' };
    const edit = changeThemes(start, themes);

    expect(isDirty(edit)).toBe(true);
    expect(isDirty(saved(edit, { document: a, themes }, 2))).toBe(false);
  });
});

it('finds the page that changed', () => {
  const [page] = a.pages;
  const before = { document: a, themes: undefined };

  expect(
    page && changedPageId(before, { document: { ...a, pages: [page, { ...page, id: 'other' }] }, themes: undefined })
  ).toBe('other');
  expect(changedPageId(before, { document: { ...a, name: 'Renamed' }, themes: undefined })).toBeUndefined();
  expect(changedPageId(before, { document: a, themes: { pages: { 'page-1': 'paper' } } })).toBe('page-1');
  expect(changedPageId(before, { document: a, themes: { profile: 'paper' } })).toBeUndefined();
});
