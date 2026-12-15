import { BAR_GAP, BAR_ROW_GAP, END_SCALE, LABEL, LABEL_IN_SMALL, LABEL_LINE, LANE, THIN_LANE } from './sizes.js';

/**
 * How a horizontal Bar fits a height (widgets/sizing.md), from the roomiest: its value under the top
 * line; the value on the top line; without end labels; with thinner lanes; the top line over the
 * track.
 */
export const barFits = ['below', 'line', 'noEnds', 'thin', 'single'] as const;

export type BarFit = (typeof barFits)[number];

export type BarRoom = {
  /** The bar shows a thresholds' band. */
  band: boolean;
  /** The bar's width, in the page's cells. */
  columns: number;
  /** The bar has end labels. */
  ends: boolean;
  /** The padding inside the bar's box, in the page's cells (the theme's `padding`). */
  padding: number;
  /** The bar shows a recent range. */
  rail: boolean;
  /** The bar's height inside its outline, in the page's cells. */
  rows: number;
};

/**
 * The roomiest way a horizontal Bar fits its height (widgets/sizing.md). The value stays under the
 * top line while it would be at least as large as the label; each step after that comes in once the
 * track would be thinner than two lanes. Worked out in the page's cells, so a bar takes the same step
 * at any size, on the canvas as on the MFD.
 */
export function fitHorizontalBar({ band, columns, ends, padding, rail, rows }: BarRoom): BarFit {
  const label = Math.min(LABEL, LABEL_IN_SMALL * Math.min(columns, rows));
  const inside = rows - 2 * padding;
  const top = LABEL_LINE * label;
  const plot = (lane: number, withEnds: boolean) =>
    (rail ? lane + BAR_GAP : 0) + (band ? lane + BAR_GAP : 0) + 2 * lane + (withEnds ? END_SCALE * label + BAR_GAP : 0);

  if (inside >= top + 2 * BAR_ROW_GAP + label + plot(LANE, ends)) {
    return 'below';
  }

  if (inside >= top + BAR_ROW_GAP + plot(LANE, ends)) {
    return 'line';
  }

  if (ends && inside >= top + BAR_ROW_GAP + plot(LANE, false)) {
    return 'noEnds';
  }

  if (inside >= top + BAR_ROW_GAP + plot(THIN_LANE, false)) {
    return 'thin';
  }

  return 'single';
}

/**
 * How a vertical Bar fits its width (widgets/sizing.md): `upright`, its own layout; or narrower, a
 * horizontal bar turned a quarter, its text along its length, taking the step a horizontal bar as
 * tall as this one is wide would take.
 */
export type VerticalBarFit = 'upright' | Exclude<BarFit, 'below'>;

/**
 * The roomiest way a vertical Bar fits its width (widgets/sizing.md). It stays upright while a
 * horizontal bar as tall as it is wide would show everything; narrower, it turns a quarter and gives
 * way as that bar does (`fitHorizontalBar`).
 */
export function fitVerticalBar({ columns, rows, ...room }: BarRoom): VerticalBarFit {
  const fit = fitHorizontalBar({ ...room, columns: rows, rows: columns });

  return fit === 'below' ? 'upright' : fit;
}
