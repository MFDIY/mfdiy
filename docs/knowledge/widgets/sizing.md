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
measures the page's cell, so neighbours line up inside and the canvas shows the MFD as it will look.
See `Layout/Page cell` in the instruments' Storybook.

## How it works

### Sized by the page's cell

A widget's insides are sized in the page's cells, not in its own size
([ADR-0018](../../adrs/ADR-0018-size-a-widget-s-insides-in-shares-of-the-page-s-cell.md)): padding,
gaps, lanes, the corners' arms and labels measure one cell of the page's grid (from a cell's edge to
the next one's; its shorter side where cells are stretched). So widgets of any size side by side line
up inside as their boxes do.

- **Padding** is the theme's `padding`, a share of the cell (token type `cells`) rather than in units
  like the theme's other lengths, so labels and padding keep their proportion on any grid.
- **Labels are one size on the page**, `LABEL` of a cell, and smaller only in a widget less than 1.25
  cells across (`LABEL_IN_SMALL`). The other shares are in one place, `sizes.ts`, read by the styles
  and by the Bar's measuring.
- **What fills a widget still grows with it**: a value, a track's length, a Light's legend.
- The page's grid measures the cell (`LayoutGrid`'s `measuresCell`, on the MFD and the canvas), and
  widgets read it as `cells(n)` (`styleHelpers.ts`). A shared subgrid's widgets use the page's cell.
  Outside a page, as in the library, a widget sizes as if it were 4 cells square.

### No sizes in pixels

A widget looks the same at any size, so the canvas is an accurate picture of the MFD at any zoom, and
the MFD looks the same on any screen of its shape. No least or greatest size in pixels: a profile
stores its shape, not its size, so a label held to a size in pixels takes a different share of its
widget on the canvas and on the screen. Nothing guarantees legibility; the player sees on the canvas,
zoomed out to about the screen's size, what they'll get. The theme's own lengths (outlines, `gap`,
the corners' thickness, glow, radius) scale with the screen too, in units
([ADR-0009](../../adrs/ADR-0009-give-a-theme-s-lengths-in-thousandths-of-the-screen.md)).

The one floor: a cut through a Bar is never thinner than a device pixel (`devicePixel`), so it always
draws.

### Outlines

Every widget's outline is its own token, so a theme can set one kind of widget's line without the
others': `readout.line` (when boxed), `bar.line`, `light.line` (while unlit; lit, the rim takes the
light's colour) and `label.key.line`, each falling back to `line`. Their widths too:
`readout.line.width`, `bar.line.width`, `light.line.width` and `label.key.line.width`, each falling
back to `border.width`; a bare Label keeps the same room, so its legend sits where a key's would.

A widget sets the width on its parts (`outline` in `shared.css.ts`), which leave room for it, and on
its corner box, so a press's ripple stays inside the outline. See `Instruments/Showcase` → Outlines.

### In Storybook

The instruments' Storybook gives every story a page cell of `STORY_CELL` (the theme editor's reference
cell) and the theme's lengths on the theme editor's reference screen (`referenceTheme` in
`layout/referenceScreen.ts`, used by `mfdFrame` and `Comparison`). So a story draws a widget as the
theme editor and the app do, and comparisons take their sizes in cells.

### A short horizontal Bar gives way in steps

Each step only when the one before isn't enough (`fitHorizontalBar` in `barFit.ts`):

1. The value moves onto the top line, after the label and before the unit, at the label's size, in
   the value's colour, once it would be smaller than the label under it.
2. The end labels go, even when set.
3. The lanes for the band and the recent range halve (`THIN_LANE`).
4. One line: the track alone fills the room inside the padding, and the label, value and unit are drawn
   over it twice: on the track, cut away where the fill is, and in `surface` (`bar.critical` on a
   critical bar's fill) over the fill, so they read inverted where the fill passes, following it as it
   slides. The standard themes hold that ink to 4.5:1 on the fill in each state (`themes.test.ts`), so
   it needs no token of its own.

Steps 2 to 4 come in once the track would be thinner than two lanes. **The step is the same at any
size**: the Bar measures its room inside its outline in the page's cells, which is the same at any
size, so the canvas shows what the MFD will. A new Bar (5 × 3 cells) keeps its value under the top line,
even with end labels, a band and a range (`barFit.test.ts`). See `Primitives/Bar` → Collapsing, One Line.

### A narrow vertical Bar turns

Upright while a horizontal bar as tall as it is wide would show everything. Narrower, it's drawn as a
horizontal bar turned a quarter anticlockwise, its text reading up along its length (label from the
bottom, value and unit at the top; the recent range on the left, the band and end labels on the right,
as upright), and takes that bar's steps (`fitVerticalBar`; `turned` on `Frame`). It measures its
unturned cell, so turning never changes the step. A bar without end labels, a band or a range stays
upright longer, its label cut short, as it then has nothing to give up. See `Primitives/Bar` →
Narrowing, Narrow.

### Fitting another widget

A widget that changes its layout as its cell shrinks measures its room in the page's cells, never in
pixels, so its step is the same at any size, and gets a section here.
