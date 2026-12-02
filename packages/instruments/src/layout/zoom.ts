import { setElementVars } from '@vanilla-extract/dynamic';

import { zoom } from '../primitives/shared.css.js';

/**
 * Tells the widgets inside an element how far the builder's canvas is zoomed in from fitting the
 * page (1 at fit), so they magnify with it rather than lay themselves out anew (0018, 0024). Set
 * straight on the element, as the canvas moves its view outside React.
 */
export function setCanvasZoom(element: HTMLElement, scale: number) {
  setElementVars(element, { [zoom]: String(scale) });
}
