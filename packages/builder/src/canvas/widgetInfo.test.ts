import { defaultSize, widgetManifests } from '@mfdiy/instruments';
import { DEFAULT_GRID } from '@mfdiy/schema';
import { describe, expect, it } from 'vitest';

import { subgridManifest } from '../subgrids/subgrids.js';

import { widgetDefaultSize } from './widgetInfo.js';

describe('a new page of the default shape', () => {
  it('is 24 × 15 cells', () => {
    expect(DEFAULT_GRID).toEqual({ columns: 24, rows: 15 });
  });

  it('gives every widget exactly 5 × 3 cells, a shared subgrid included', () => {
    expect(defaultSize.width * DEFAULT_GRID.columns).toBe(5);
    expect(defaultSize.height * DEFAULT_GRID.rows).toBe(3);

    for (const manifest of [...Object.values(widgetManifests), subgridManifest]) {
      expect(widgetDefaultSize(manifest, DEFAULT_GRID)).toEqual({ columns: 5, rows: 3 });
    }
  });
});
