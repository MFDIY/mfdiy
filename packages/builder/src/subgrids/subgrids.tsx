import type { WidgetManifest } from '@mfdiy/instruments';
import type { Layout, Page, SharedSubgrid, WidgetInstance } from '@mfdiy/schema';
import type { ReactNode } from 'react';

import { defaultSize, LayoutArea, LayoutGrid } from '@mfdiy/instruments';
import { areasEqual, subgridArea } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';

import * as styles from '../canvas/Canvas.css.js';

export const SUBGRID_TYPE = 'shared-subgrid';

const PREFIX = `${SUBGRID_TYPE}:`;

export function subgridWidgetId(id: string): string {
  return `${PREFIX}${id}`;
}

export function subgridIdOf(widgetId: string | null): string | undefined {
  return widgetId?.startsWith(PREFIX) ? widgetId.slice(PREFIX.length) : undefined;
}

function Hatching() {
  return <Box backgroundImage='canvas.shared' height='full' width='full' />;
}

export const subgridManifest: WidgetManifest = {
  type: SUBGRID_TYPE,
  label: 'Shared subgrid',
  description: 'A grid of widgets that shows on every page, in the same place. Starts empty.',
  inputs: {},
  options: {},
  actionable: false,
  defaultSize,
  minSize: { columns: 1, rows: 1 },
  tokens: [],
  Component: Hatching
};

/**
 * The page with its shared subgrids standing on it as widgets, above its own (ADR-0030). Outside a
 * shared subgrid it's one widget, selected, moved and resized as one; it has no label, which could
 * cover its neighbours.
 */
export function withSubgridsOnPage(
  page: Page,
  layout: Layout,
  subgrids: readonly SharedSubgrid[]
): { layout: Layout; page: Page } {
  if (subgrids.length === 0) {
    return { layout, page };
  }

  const combined: Layout = {
    ...layout,
    areas: {
      ...layout.areas,
      ...Object.fromEntries(
        subgrids.map(subgrid => [subgridWidgetId(subgrid.id), subgridArea(subgrid.place, layout.grid)])
      )
    }
  };

  return {
    layout: combined,
    page: {
      ...page,
      layouts: page.layouts.map(other => (other === layout ? combined : other)),
      widgets: [
        ...page.widgets,
        ...subgrids.map((subgrid): WidgetInstance => ({ id: subgridWidgetId(subgrid.id), type: SUBGRID_TYPE }))
      ]
    }
  };
}

/** Splits an edit of a page from `withSubgridsOnPage` into what changed: the page or the subgrids. */
export function splitSubgridsFromPage(
  edited: Page,
  page: Page,
  layout: Layout,
  subgrids: readonly SharedSubgrid[]
): { page: Page | null; subgrids: SharedSubgrid[] | null } {
  const index = page.layouts.indexOf(layout);
  const editedLayout = edited.layouts[index] ?? layout;
  const isSubgrid = (id: string) => subgridIdOf(id) !== undefined;
  const widgets = edited.widgets.filter(widget => !isSubgrid(widget.id));
  const areas = Object.fromEntries(Object.entries(editedLayout.areas).filter(([id]) => !isSubgrid(id)));

  const pageChanged =
    widgets.length !== page.widgets.length ||
    widgets.some((widget, position) => widget !== page.widgets[position]) ||
    editedLayout.grid !== layout.grid ||
    Object.entries(areas).some(([id, area]) => {
      const before = layout.areas[id];

      return !before || !areasEqual(area, before);
    });

  const nextSubgrids = edited.widgets.flatMap(widget => {
    const subgrid = subgrids.find(candidate => candidate.id === subgridIdOf(widget.id));
    const area = editedLayout.areas[widget.id];

    if (!subgrid || !area) {
      return [];
    }

    return areasEqual(area, subgridArea(subgrid.place, layout.grid))
      ? [subgrid]
      : [{ ...subgrid, place: { area, grid: layout.grid } }];
  });
  const subgridsChanged =
    nextSubgrids.length !== subgrids.length || nextSubgrids.some((subgrid, position) => subgrid !== subgrids[position]);

  return {
    page: pageChanged
      ? {
          ...edited,
          layouts: edited.layouts.map((other, position) => (position === index ? { ...other, areas } : other)),
          widgets
        }
      : null,
    subgrids: subgridsChanged ? nextSubgrids : null
  };
}

type SubgridContentsProps = {
  renderWidget: (widget: WidgetInstance) => ReactNode;
  subgrid: SharedSubgrid;
};

/**
 * A shared subgrid's widgets on its own grid, under a neutral hatching: seen, but not touched, until
 * it's entered. The hatching is like the overlap's, never in the overlap colour, so it doesn't read
 * as overlap.
 */
export function SubgridContents({ renderWidget, subgrid }: SubgridContentsProps) {
  return (
    <Box height='full' position='relative'>
      <LayoutGrid className={styles.grid} grid={subgrid.grid} height='full' opacity='0.5'>
        {subgrid.widgets.map(widget => {
          const area = subgrid.areas[widget.id];

          return area ? (
            <LayoutArea area={area} key={widget.id} minHeight='none' minWidth='none'>
              {renderWidget(widget)}
            </LayoutArea>
          ) : null;
        })}
      </LayoutGrid>
      <Box backgroundImage='canvas.shared' inset='none' position='absolute' />
    </Box>
  );
}
