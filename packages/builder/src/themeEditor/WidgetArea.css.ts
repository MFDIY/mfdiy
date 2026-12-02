import { createVar, style } from '@vanilla-extract/css';

export const areaLeft = createVar();
export const areaTop = createVar();
export const areaWidth = createVar();
export const areaHeight = createVar();

/** A widget's area on the magnified page, in pixels, from the top left corner of what holds it. */
export const area = style({
  height: areaHeight,
  left: areaLeft,
  top: areaTop,
  width: areaWidth
});

export const pageWidth = createVar();
export const pageHeight = createVar();

/** The patch of page a widget is shown on: its area and the gap around it. */
export const page = style({
  height: pageHeight,
  width: pageWidth
});
