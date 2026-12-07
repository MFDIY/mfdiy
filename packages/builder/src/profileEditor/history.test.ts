import type { ProfileSnapshot } from './history.js';
import type { MfdDocument } from '@mfdiy/schema';

import { createBlankDocument } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import {
  changedPageId,
  changeProfile,
  changeProfileThemes,
  redoProfile,
  startProfileHistory,
  undoProfile
} from './history.js';

const [a, b, c] = ['A', 'B', 'C'].map(name => createBlankDocument(name, 'test')) as [
  MfdDocument,
  MfdDocument,
  MfdDocument
];

const start = startProfileHistory({ document: a, themes: undefined });

const documents = (snapshots: readonly ProfileSnapshot[]) => snapshots.map(snapshot => snapshot.document);

describe('undo and redo', () => {
  it('goes back and forth', () => {
    const history = changeProfile(changeProfile(start, b), c);

    expect(undoProfile(history).document).toBe(b);
    expect(undoProfile(undoProfile(history)).document).toBe(a);
    expect(redoProfile(undoProfile(history))).toEqual(history);
  });

  it('does nothing at either end', () => {
    expect(undoProfile(start)).toBe(start);
    expect(redoProfile(start)).toBe(start);
  });

  it('forgets what was undone after a new change', () => {
    expect(changeProfile(undoProfile(changeProfile(start, b)), c).future).toEqual([]);
  });

  it('makes typing in one field one step', () => {
    const typed = changeProfile(changeProfile(changeProfile(start, b, 'label 0'), c, 'label 0'), b, 'label 0');

    expect(documents(typed.past)).toEqual([a]);
    expect(undoProfile(typed).document).toBe(a);
    expect(documents(changeProfile(typed, c, 'label 1').past)).toEqual([a, b]);
    expect(documents(changeProfile(typed, c).past)).toEqual([a, b]);
  });

  it('starts a new step after undo, even in the same field', () => {
    const typed = changeProfile(changeProfile(start, b, 'label 0'), c, 'other 0');

    expect(documents(changeProfile(undoProfile(typed), c, 'other 0').past)).toEqual([a, b]);
  });

  it('keeps a limited number of steps', () => {
    let history = start;

    for (let step = 0; step < 150; step++) {
      history = changeProfile(history, step % 2 ? b : c);
    }

    expect(history.past).toHaveLength(100);
  });

  it('keeps what a host keeps on the history', () => {
    const kept = { ...start, base: 'saved' };

    expect(undoProfile(changeProfile(changeProfileThemes(kept, { profile: 'paper' }), b)).base).toBe('saved');
    expect(redoProfile(undoProfile(changeProfile(kept, b))).base).toBe('saved');
  });
});

describe('themes', () => {
  it('are a step of their own, undone and redone with the document', () => {
    const history = changeProfileThemes(changeProfile(start, b), { profile: 'paper' });

    expect(history.document).toBe(b);
    expect(undoProfile(history).themes).toBeUndefined();
    expect(undoProfile(history).document).toBe(b);
    expect(redoProfile(undoProfile(history)).themes).toEqual({ profile: 'paper' });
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
