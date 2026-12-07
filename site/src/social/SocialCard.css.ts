import { style } from '@vanilla-extract/css';

/**
 * The card's size in CSS pixels: half of the 1200 × 630 picture a link shows, drawn at twice the
 * pixel density, so the brand's type reads at the size a link preview shrinks it to.
 */
export const card = style({
  height: '315px',
  width: '600px'
});

/** The MFD beside the words. */
export const beside = style({
  width: '290px'
});

/** The MFD alone, nearly as tall as the card. */
export const alone = style({
  width: '440px'
});

/** The wordmark's page, filling the card: a size container, so its `cqmin` resolves against it as on a device. */
export const screen = style({
  containerType: 'size'
});
