import { findSubgridOverlaps, MfdDocumentSchema, subgridArea } from '@mfdiy/schema';
import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { demoProfile } from './demoProfile.js';

describe('demoProfile', () => {
  it('is a document a player could save', () => {
    expect(v.safeParse(MfdDocumentSchema, demoProfile).issues).toBeUndefined();
  });

  const layouts = demoProfile.pages.flatMap(page => page.layouts.map(layout => ({ layout, page: page.id })));

  it.each(layouts)('has its page keys across the last row of $page, $layout.orientation', ({ layout }) => {
    const keys = demoProfile.subgrids!.find(subgrid => subgrid.id === 'page-keys')!;

    expect(subgridArea(keys.place, layout.grid)).toEqual({
      column: 1,
      columnSpan: layout.grid.columns,
      row: layout.grid.rows,
      rowSpan: 1
    });
    expect(findSubgridOverlaps(layout, demoProfile.subgrids!)).toEqual([]);
  });
});
