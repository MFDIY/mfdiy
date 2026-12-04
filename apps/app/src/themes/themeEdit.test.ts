import type { StoredTheme, Theme } from '@mfdiy/schema';

import { describe, expect, it } from 'vitest';

import { changeTheme, isThemeDirty, redoTheme, startThemeEdit, themeSaved, undoTheme } from './themeEdit.js';

const theme = (accent: string): Theme => ({ schema: 3, name: 'Dusk', tokens: { 'accent.8': accent } });
const stored: StoredTheme = { id: 'abcdef0123456789', revision: 1, updatedAt: 0, theme: theme('#000000') };

describe('theme edits', () => {
  it('undoes and redoes a change, and undoing all of them leaves nothing to save', () => {
    const edited = changeTheme(startThemeEdit(stored), theme('#111111'));

    expect(isThemeDirty(edited)).toBe(true);
    expect(undoTheme(edited).theme).toBe(stored.theme);
    expect(isThemeDirty(undoTheme(edited))).toBe(false);
    expect(redoTheme(undoTheme(edited)).theme).toEqual(theme('#111111'));
  });

  it('merges a run of changes with the same name into one step', () => {
    const edit = changeTheme(
      changeTheme(startThemeEdit(stored), theme('#111111'), 'accent.8'),
      theme('#222222'),
      'accent.8'
    );

    expect(edit.past).toHaveLength(1);
    expect(undoTheme(edit).theme).toBe(stored.theme);
  });

  it('starts a new step for another name, and forgets what was undone', () => {
    const edit = changeTheme(
      changeTheme(startThemeEdit(stored), theme('#111111'), 'accent.8'),
      theme('#222222'),
      'line'
    );

    expect(edit.past).toHaveLength(2);
    expect(changeTheme(undoTheme(edit), theme('#333333')).future).toEqual([]);
  });

  it('keeps its history past a save, and changes since then unsaved', () => {
    const edit = changeTheme(startThemeEdit(stored), theme('#111111'));
    const saved = themeSaved(edit, edit.theme, 2);

    expect(isThemeDirty(saved)).toBe(false);
    expect(saved.base.revision).toBe(2);
    expect(isThemeDirty(undoTheme(saved))).toBe(true);
    expect(isThemeDirty(themeSaved(changeTheme(edit, theme('#222222')), edit.theme, 2))).toBe(true);
  });
});
