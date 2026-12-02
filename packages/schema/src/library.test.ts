import { describe, expect, it } from 'vitest';

import { createBlankDocument } from './blankDocument.js';
import { chosenTheme, pruneThemes, withPageTheme, withProfileTheme } from './library.js';
import { addPage } from './pageEditing.js';

describe('chosenTheme', () => {
  const themes = { pages: { 'page-2': 'paper' }, profile: 'amber-crt' };

  it("takes the page's own theme first", () => {
    expect(chosenTheme(themes, 'page-2')).toBe('paper');
  });

  it("falls back to the profile's", () => {
    expect(chosenTheme(themes, 'page-1')).toBe('amber-crt');
  });

  it('is undefined when nothing is chosen', () => {
    expect(chosenTheme(undefined, 'page-1')).toBeUndefined();
  });
});

describe('withProfileTheme', () => {
  it("sets the profile's theme, keeping the pages'", () => {
    expect(withProfileTheme({ pages: { 'page-1': 'paper' } }, 'phosphor')).toEqual({
      pages: { 'page-1': 'paper' },
      profile: 'phosphor'
    });
  });

  it('leaves nothing when the last choice is cleared', () => {
    expect(withProfileTheme({ profile: 'paper' }, undefined)).toBeUndefined();
  });
});

describe('withPageTheme', () => {
  it("overrides one page's theme", () => {
    expect(withPageTheme({ profile: 'phosphor' }, 'page-1', 'paper')).toEqual({
      pages: { 'page-1': 'paper' },
      profile: 'phosphor'
    });
  });

  it("resets a page to the profile's theme", () => {
    expect(withPageTheme({ pages: { 'page-1': 'paper' }, profile: 'phosphor' }, 'page-1', undefined)).toEqual({
      profile: 'phosphor'
    });
  });
});

describe('pruneThemes', () => {
  it('drops the themes of pages the document no longer has', () => {
    const { document } = addPage(createBlankDocument('Test', 'star-citizen'));

    expect(
      pruneThemes({ pages: { 'page-1': 'paper', 'page-2': 'paper', gone: 'paper' }, profile: 'phosphor' }, document)
    ).toEqual({ pages: { 'page-1': 'paper', 'page-2': 'paper' }, profile: 'phosphor' });
  });
});
