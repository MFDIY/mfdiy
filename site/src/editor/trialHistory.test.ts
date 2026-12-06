import { describe, expect, it } from 'vitest';

import { demoProfile } from '../hero/demoProfile.js';

import { changed, changedPageId, redone, startHistory, undone } from './trialHistory.js';

const renamed = (name: string) => ({ ...demoProfile, name });

describe('trialHistory', () => {
  it('undoes and redoes a change', () => {
    const history = changed(startHistory(demoProfile), renamed('A'));

    expect(undone(history).document).toBe(demoProfile);
    expect(redone(undone(history)).document.name).toBe('A');
  });

  it('makes a run of typing one step', () => {
    const typed = changed(changed(startHistory(demoProfile), renamed('A'), 'name'), renamed('AB'), 'name');

    expect(typed.past).toHaveLength(1);
    expect(undone(typed).document).toBe(demoProfile);
  });

  it('forgets what was undone after a new change', () => {
    const history = changed(undone(changed(startHistory(demoProfile), renamed('A'))), renamed('B'));

    expect(history.future).toEqual([]);
    expect(redone(history)).toBe(history);
  });

  it('finds the page a change touched', () => {
    const combat = demoProfile.pages[1]!;
    const after = { ...demoProfile, pages: [demoProfile.pages[0]!, { ...combat, name: 'Fight' }] };

    expect(changedPageId(demoProfile, after)).toBe('combat');
  });
});
