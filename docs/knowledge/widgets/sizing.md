---
code:
  - packages/instruments/src/primitives/sizes.ts
  - packages/instruments/src/primitives/styleHelpers.ts
  - packages/instruments/src/primitives/shared.css.ts
  - packages/instruments/src/primitives/barFit.ts
  - packages/instruments/src/layout/
  - packages/instruments/src/primitives/storyCell.tsx
decisions:
  - ADR-0018
  - ADR-0009
---

# Sizing and fitting

How a widget sizes what's inside it, and how a widget gives way when its cell is small. Every widget
measures the page's cell, so neighbours line up inside and the canvas shows the MFD as it will look. See
`Layout/Page cell` in the instruments' Storybook; the shares of a cell are in `sizes.ts`.

## How it works

### Sized by the page's cell

A widget's insides are sized in the page's cells, not in its own size
([ADR-0018](../../adrs/ADR-0018-size-a-widget-s-insides-in-shares-of-the-page-s-cell.md)): padding,
gaps, lanes, the corners' arms and labels measure one cell of the page's grid (its shorter side where
cells are stretched). So widgets of any size side by side line up inside as their boxes do.

- **Padding** is a share of the cell rather than in units like the theme's other lengths, so labels and
  padding keep their proportion on any grid.
- **Labels are one size on the page**, and smaller only in a widget too small for them.
- **What fills a widget still grows with it**: a value, a track's length, a Light's legend.
- A shared subgrid's widgets use the page's cell. Outside a page, as in the library, a widget sizes as
  if it were a few cells square.

### No sizes in pixels

A widget looks the same at any size, so the canvas is an accurate picture of the MFD at any zoom, and the
MFD looks the same on any screen of its shape. No least or greatest size in pixels: a profile stores its
shape, not its size, so a label held to a size in pixels takes a different share of its widget on the
canvas and on the screen. Nothing guarantees legibility; the player sees on the canvas, zoomed out to
about the screen's size, what they'll get. The theme's own lengths scale with the screen too, in units
([ADR-0009](../../adrs/ADR-0009-give-a-theme-s-lengths-in-thousandths-of-the-screen.md)).

The one floor: a cut through a Bar is never thinner than a device pixel, so it always draws.

### Outlines

Every widget's outline is its own token, and its width too, so a theme can set one kind of widget's line
without the others'; each follows the theme's shared line. A widget leaves room inside for its outline,
and its corner box is as wide, so a press's ripple stays inside it. See `Instruments/Showcase` →
Outlines.

### In Storybook

Every story in the instruments' Storybook draws on the theme editor's reference screen and cell, so a
story draws a widget as the theme editor and the app do, and comparisons take their sizes in cells.

### A short horizontal Bar gives way in steps

Each step only when the one before isn't enough (`barFit.ts`):

1. The value moves onto the top line, after the label and before the unit, at the label's size, once it
   would be smaller than the label under it.
2. The end labels go, even when set.
3. The lanes for the band and the recent range thin.
4. One line: the track alone fills the room, and the label, value and unit are drawn over it, inverted
   where the fill passes, following it as it slides. The standard themes' contrast check holds that ink
   on the fill, so it needs no token of its own.

**The step is the same at any size**, as the Bar measures its room in the page's cells, so the canvas
shows what the MFD will. A new Bar keeps its value under the top line, even with end labels, a band and
a range (`barFit.test.ts`). See `Primitives/Bar` → Collapsing, One Line.

### A narrow vertical Bar turns

Upright while a horizontal bar as tall as it is wide would show everything. Narrower, it's drawn as a
horizontal bar turned a quarter anticlockwise, its text reading up along its length (label from the
bottom, value and unit at the top; the recent range on the left, the band and end labels on the right,
as upright), and takes that bar's steps. Turning never changes the step. A bar without end labels, a
band or a range stays upright longer, its label cut short, as it then has nothing to give up. See
`Primitives/Bar` → Narrowing, Narrow.

### Fitting another widget

A widget that changes its layout as its cell shrinks measures its room in the page's cells, never in
pixels, so its step is the same at any size, and gets a section here.
