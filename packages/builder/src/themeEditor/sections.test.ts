import { tokenNames } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { scaleSection, themeSections } from './sections.js';

describe('the theme editor’s sections', () => {
  it('edit every token in exactly one place', () => {
    const edited = [...scaleSection.tokens, ...themeSections.flatMap(section => section.tokens)];

    expect(edited.toSorted()).toEqual(tokenNames.toSorted());
  });
});
