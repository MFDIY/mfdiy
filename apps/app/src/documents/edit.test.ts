import type { StoredDocument } from '@mfdiy/schema';

import { changeProfile, changeProfileThemes, redoProfile, undoProfile } from '@mfdiy/builder/profileHistory';
import { createBlankDocument } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { isDirty, saved, startEdit } from './edit.js';

const [a, b, c] = ['A', 'B', 'C'].map(name => createBlankDocument(name, 'test')) as [
  StoredDocument['document'],
  StoredDocument['document'],
  StoredDocument['document']
];

const start = startEdit({ id: 'abcdef0123456789', revision: 1, updatedAt: 0, document: a });

describe('isDirty', () => {
  it('follows undo and redo', () => {
    const edit = changeProfile(start, b);

    expect(isDirty(start)).toBe(false);
    expect(isDirty(edit)).toBe(true);
    expect(isDirty(undoProfile(edit))).toBe(false);
  });

  it('is measured from the last save, which undo reaches past', () => {
    const edit = saved(changeProfile(start, b), { document: b, themes: undefined }, 2);

    expect(isDirty(edit)).toBe(false);
    expect(isDirty(undoProfile(edit))).toBe(true);
    expect(isDirty(redoProfile(undoProfile(edit)))).toBe(false);
  });

  it('includes changes made while saving', () => {
    const edit = saved(changeProfile(changeProfile(start, b), c), { document: b, themes: undefined }, 2);

    expect(isDirty(edit)).toBe(true);
    expect(edit.base.revision).toBe(2);
  });

  it('includes a change of theme, until saved', () => {
    const themes = { profile: 'paper' };
    const edit = changeProfileThemes(start, themes);

    expect(isDirty(edit)).toBe(true);
    expect(isDirty(saved(edit, { document: a, themes }, 2))).toBe(false);
  });
});
