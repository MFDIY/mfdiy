---
code:
  - packages/instruments/src/primitives/Bar.tsx
  - packages/instruments/src/primitives/Bar.css.ts
  - packages/instruments/src/primitives/barScale.ts
  - packages/instruments/src/primitives/RecentRange.tsx
  - packages/instruments/src/widgets/HistoryRange.tsx
decisions:
  - ADR-0020
---

# The Bar

A linear gauge: how much of its range a value uses, at a glance, and side by side with others, where a
short bar stands out before any digit is read. The [Readout](readout.md) is for the exact value. How a
small Bar gives way is in [Sizing and fitting](sizing.md). See `Primitives/Bar` in the instruments'
Storybook.

## How it works

### Direction and scale

- **Orientation**, an option: Horizontal or Vertical. A Bar never follows its cell's shape, which would
  flip it as the cell is resized.
- **Centre-zero:** when the scale includes zero, the fill runs from zero either way, wherever zero falls
  (a third of the way along on −5 to 10 g); otherwise from the low end. Zero is cut out of the track,
  as wide as a segment's gap.
- **Reversed** fills from the top or the right (a value counting down). Everything along the scale
  turns round with it: the end labels, the recent range, the band and zero's cut.
- **Segments** for counted things, such as missiles, which the adapter marks: one segment per thing,
  with no option, while each is long enough to read as one, so shrinking a widget closes the gaps
  rather than striping it. See `Primitives/Bar` → Segments.

### Label, value and unit

- **The label** has the top line, on one line, scrolled once by the marquee when it's cut
  ([Labels and legends](labels-and-legends.md)). **The unit** sits opposite it on the top line in both
  orientations, as on a Readout; not at the scale's ends, where a value reads as any number until the
  eye reaches its unit.
- **The value always shows**, under the label, right-aligned, drawn and steadied as a Readout's is
  ([Digits](digits.md), [Steady numbers](steady-numbers.md)), with its **Decimals** and **Pad to
  digits**. Under the label rather than beside it, where narrow bars leave no room, and not under the
  bar or on a tag riding the fill's edge, so it takes every number treatment a Readout has.
- **End labels** (**Ends**: the scale's range, or words such as Empty and Full in **Low end** and
  **High end**) sit above and below a vertical bar, right-aligned with the value, so a column has one
  right edge; a horizontal bar's sit at the ends they name. Switched off, the bar grows into their rows.

### The track

- **The track always shows**, however small the widget: the value gives way first.
- **The track grows into what isn't shown**, such as a lane without a recent range or alerts. Bars of
  one size are as thick as each other while they show the same parts.
- **As round as the theme:** the track, the fill's leading end, the recent range and the alerts' band
  each have a roundness of their own, following the track's. The fill starts square at zero's cut.

### Alerts and history

- **Alerts** show as a band on a track of its own beside the bar, over each level's part of the scale,
  like a gauge's coloured arcs, whenever the binding has alerts (no option). Not lines across the track,
  which a fill of their colour hides, and not zones in the track, hidden under the fill.
- **History** is a **recent range**: a rail on the other side of the bar from the band, spanning the
  value's lowest and highest over the window, its parts past an alert level in that level's colour, like
  an audio meter's peaks ([History](history.md)). A new Bar's history is on. The range's extremes never
  fall back before they leave the window, or it wouldn't feel like its window.

### Warning and critical

- **Warning** turns the fill to the warning colour and tints the empty track (and the history's rail)
  the same way, like a Readout's leading zeros, and its label, unit, end labels and box too. The tint is
  the warning colour mixed into the surface, never into the track's own colour, where both alert colours
  come out alike.
- A Bar's alert colours are its own tokens, so a theme can recolour a Bar's alerts alone. The band and
  the recent range show data and keep the shared status colours.
- **Critical fills the whole widget**, as on a Readout, and blinks
  ([How widgets show alerts](alerts.md)).
- Where a theme fills what warns, warning fills the whole bar as critical does.
- The colours follow the binding's state, so Hold alert for steadies them
  ([Connecting data and alerts](../builder/connecting-data.md#hold-alert-for)).

### Cost

Many live Bars must cost no more than as many Readouts with history (`Primitives/Bar` → Many, Many
Without Ranges). So nothing along the bar moves by changing the page's layout: every part slides or is
clipped, never resized, and the rail redraws on the clock every history shares, not on every value.
