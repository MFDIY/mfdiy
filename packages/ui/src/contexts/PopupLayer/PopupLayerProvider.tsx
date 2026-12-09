import { useRef, type ReactNode } from 'react';

import { designSystem } from '../../styles/design-system.js';

import { PopupLayerContext } from './popupLayer.js';

const layerClass = designSystem({ position: 'absolute', zIndex: '1' });

export type PopupLayerProviderProps = {
  children: ReactNode;
};

/**
 * Popups opened inside it (menus, selects, tooltips, toggletips) render into a layer after it,
 * rather than at the end of the page, so they stack within the stacking context it's in: put it
 * inside an isolated box, and the box's own layers can go above its popups (the landing page's
 * pretend pointer), while whatever the page lifts over the box (a sticky header) covers them as it
 * covers the box. The layer is at z-index 1 in that context, so what it holds should be isolated.
 */
export function PopupLayerProvider({ children }: PopupLayerProviderProps) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <>
      <PopupLayerContext value={ref}>{children}</PopupLayerContext>
      <div className={layerClass} ref={ref} />
    </>
  );
}
