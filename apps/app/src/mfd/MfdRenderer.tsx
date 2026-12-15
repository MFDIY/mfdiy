import type { Area, MfdDocument, ProfileThemes, WidgetInstance } from '@mfdiy/schema';

import {
  applyTokens,
  LayoutArea,
  LayoutGrid,
  MarqueeProvider,
  mfdRoot,
  shownTheme,
  useThemeOptions
} from '@mfdiy/instruments';
import { selectLayout, subgridArea } from '@mfdiy/schema';
import { Box } from '@mfdiy/ui/components';
import { useMatchesMediaQuery } from '@mfdiy/ui/hooks';

import * as styles from './MfdRenderer.css.js';
import { MfdWidget } from './MfdWidget.js';
import { PageNavigationProvider } from './PageNavigation.js';

type MfdRendererProps = {
  document: MfdDocument;
  pageId: string;
  onPageChange: (pageId: string) => void;
  /** The player's themes for the profile and its pages (ADR-0012). */
  themes?: ProfileThemes | undefined;
};

/**
 * Renders an MFD document in the theme the page wears (themes/choosing-a-theme.md): its tokens, then
 * the document's, the page's and each widget's overrides cascade over it. Each widget subscribes only
 * to the signals it is bound to. Shared subgrids are drawn above the page's widgets, so they take the
 * touches where they overlap; between their widgets, touches reach the page
 * (builder/shared-subgrids.md). The MFD adds no page tabs of its own: page buttons switch pages
 * (widgets/pressing.md). Cut labels scroll once as their page opens, and again when the MFD comes
 * back into view (widgets/labels-and-legends.md).
 */
export function MfdRenderer({ document, pageId, onPageChange, themes }: MfdRendererProps) {
  const page = document.pages.find(candidate => candidate.id === pageId) ?? document.pages[0];
  const portrait = useMatchesMediaQuery('(orientation: portrait)');
  const options = useThemeOptions();

  if (!page) {
    return null;
  }

  const layout = selectLayout(page, portrait ? 'portrait' : 'landscape');

  return (
    <PageNavigationProvider value={{ pageId: page.id, pages: document.pages, showPage: onPageChange }}>
      <MarqueeProvider>
        <Box
          className={[mfdRoot, styles.screen]}
          cssVariables={applyTokens({ ...shownTheme(themes, page.id, options).theme.tokens, ...document.tokens })}
          display='grid'
          height='full'
        >
          <LayoutGrid
            className={styles.page}
            cssVariables={applyTokens(page.tokens)}
            grid={layout.grid}
            measuresCell
            minHeight='none'
          >
            {page.widgets.map(widget => {
              const area = layout.areas[widget.id];

              return area ? <WidgetSlot area={area} key={widget.id} widget={widget} /> : null;
            })}
            {(document.subgrids ?? []).map(subgrid => (
              <LayoutArea
                area={subgridArea(subgrid.place, layout.grid)}
                key={subgrid.id}
                minHeight='none'
                minWidth='none'
                pointerEvents='none'
              >
                <LayoutGrid className={styles.page} grid={subgrid.grid} height='full'>
                  {subgrid.widgets.map(widget => {
                    const area = subgrid.areas[widget.id];

                    return area ? <WidgetSlot area={area} key={widget.id} widget={widget} /> : null;
                  })}
                </LayoutGrid>
              </LayoutArea>
            ))}
          </LayoutGrid>
        </Box>
      </MarqueeProvider>
    </PageNavigationProvider>
  );
}

function WidgetSlot({ area, widget }: { area: Area; widget: WidgetInstance }) {
  return (
    <LayoutArea
      area={area}
      cssVariables={applyTokens(widget.tokens)}
      minHeight='none'
      minWidth='none'
      pointerEvents='auto'
    >
      <MfdWidget widget={widget} />
    </LayoutArea>
  );
}
