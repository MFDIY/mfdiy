/*
 * Shares of the page's cell that widgets size their insides by (ADR-0018), in one place, as both
 * their styles and the Bar's measuring read them.
 */

/** A label's size: the same on every widget of a page. */
export const LABEL = 0.3;

/** A label's size in a widget too small for `LABEL`, as a share of the widget's shorter side. */
export const LABEL_IN_SMALL = 0.24;

/** A label's line, as a multiple of its size. */
export const LABEL_LINE = 1.2;

/** The gap between a Bar's track, its lanes and its end labels. */
export const BAR_GAP = 0.12;

/** The gap between a Bar's rows: its top line, its value and its plot. */
export const BAR_ROW_GAP = 0.16;

/** A Bar's lane for its band or recent range; the track keeps at least two. */
export const LANE = 0.12;

/**
 * A cut through a Bar's track, between segments and at zero, never thinner than a device pixel
 * (`devicePixel`, widgets/sizing.md).
 */
export const CUT = 0.04;

/** The shortest a Bar's segment can be for segments to show; shorter, they'd only make it look striped. */
export const MIN_SEGMENT = 0.16;

/** A lane on a Bar too short for `LANE` (widgets/sizing.md). */
export const THIN_LANE = 0.06;

/** A Bar's end labels, as a multiple of a label's size. */
export const END_SCALE = 0.85;

/** A number's decimals, as a multiple of its whole digits' size, and so of their width (widgets/digits.md). */
export const FRACTION_SCALE = 0.6;
