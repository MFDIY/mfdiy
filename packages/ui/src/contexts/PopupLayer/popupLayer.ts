import { createContext, use, type RefObject } from 'react';

import { designSystem } from '../../styles/design-system.js';

/** Where popups inside it render: an open modal dialog, or a `PopupLayerProvider`. */
export const PopupLayerContext = createContext<RefObject<HTMLElement | null> | null>(null);

/**
 * The element Base UI renders a popup or a sheet into: a stacking context of its own, on top of
 * whatever the page lifts (a sticky header, a scroll edge, a toggletip's button, the canvas's
 * handles), all of it at most at z-index 3. Popups and sheets opened later render after it, so
 * they stack in the order they open: a menu in a sheet shows above the sheet. It spans the page's
 * width from its top left corner, with no height, so its popups have room to lay out, it covers
 * nothing, and they're placed from whole pixels.
 */
export const portalClass = designSystem({
  left: 'none',
  position: 'absolute',
  right: 'none',
  top: 'none',
  zIndex: '3'
});

/**
 * Where a popup (menu, select, tooltip, toggletip) renders, as props for Base UI's Portal and
 * Positioner. A modal dialog is in the browser's top layer, above everything at the end of the page
 * whatever its z-index, so popups inside one render into it instead, positioned against the screen
 * so the dialog's own clipping doesn't cut them off; so do popups inside a `PopupLayerProvider`.
 * Elsewhere they render at the end of the page. Either way, their portal sits above whatever is
 * beside it.
 */
export function usePopupLayer() {
  const container = use(PopupLayerContext);

  return {
    portal: { className: portalClass, container: container ?? undefined },
    positioner: { positionMethod: container ? ('fixed' as const) : ('absolute' as const) }
  };
}
