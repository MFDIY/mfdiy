---
code:
  - packages/schema/src/subgrids.ts
  - packages/builder/src/subgrids/
  - packages/builder/src/properties/SubgridProperties.tsx
decisions:
  - ADR-0024
  - ADR-0030
---

# Shared subgrids

What a player puts on every page, such as page buttons, a status line, the connection or the time: a
grid of widgets placed once for the whole profile and shown on every page in the same place. The MFD has
no chrome of its own ([ADR-0026](../../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)), so this is how a profile gets
its own. The code starts at `packages/schema/src/subgrids.ts` and `packages/builder/src/subgrids`.

## How it works

### What a shared subgrid is

- A profile can have **any number of shared subgrids**
  ([ADR-0030](../../adrs/ADR-0030-share-widgets-across-pages-in-subgrids-with-grids-of-their.md)). Each
  shows on **every page, in the same place**; a page can't hide one.
- A shared subgrid has **its own columns and rows** and holds **any widget**. Widgets inside it work as
  they do on a page and needn't know they're in one. Shared subgrids **don't nest**.
- **Its place follows the page it's placed on:** it snaps to the cells of the page where it's placed or
  moved, and is kept as a share of the profile's shape, which every page has
  ([Shapes and grids](shapes-and-grids.md)). On a page with another grid it covers every cell it
  touches, even partly, leaving thin gaps beside it. A grid for the whole profile would force every
  page's grid to divide into it.
- **A widget belongs to one grid**, a page or a shared subgrid, and stays in it: where it sits never
  changes which. A page's widget under a subgrid is still the page's.

### Overlap

**A page's widgets under a shared subgrid are overlap**, and so are other shared subgrids
([Shapes and grids](shapes-and-grids.md)). Adding or moving a shared subgrid shows where room has to be
made, and the page tabs mark the pages that have such overlap.

The MFD draws shared subgrids above the page's widgets, so they take the touches where they overlap.
Shared subgrids that overlap each other stack like widgets: later ones on top, and moving one brings it
to the front.

### Adding, copying and duplicating

- **A shared subgrid is added from the widget library**, like any widget, and starts empty, asking nothing. Its grid starts with **one cell per page cell it covers**, so it lines up with the page; resizing it keeps its columns and rows, and its cells stretch.
- **It's copied, pasted and duplicated like a widget**, with its widgets ([Adding and arranging widgets](arranging-widgets.md)), never into a shared subgrid.
- Copy and paste moves a widget into or out of one.

### Outside it

On the canvas, a shared subgrid is one widget. Its contents are visible, faded, under a **neutral
hatching**, like the overlap's but not in the overlap colour, so it doesn't read as overlap. They can't
be touched. It has no label, which could cover its neighbours.

Pressing anywhere on it selects it, to move or resize it, and the properties panel shows its columns ×
rows and **Edit subgrid**. **Double-tapping it enters it.**

### Inside it

**Edit subgrid enters it.** The hatching inverts, covering the canvas with the subgrid cut out, and the
page's contents under it fade. Its widgets are selected, moved, resized and added as on a page, and the
library adds to it.

- **The properties panel follows one level down**, in the same panel rather than a stacked side task, so
  the canvas stays usable (a stacked task is modal, [Panels and sheets](panels-and-sheets.md)). With
  nothing selected it shows the subgrid's properties, with **Exit subgrid**. With a widget selected it
  shows that widget's properties, as on a page, and the widget's own side tasks stack as usual.
- **Switching pages stays inside**, so a subgrid can be checked against each page's widgets.
- **Leaving it:** a single press on the cover outside the subgrid only lets go of the selection, as
  tapping empty cells does. **Double-tapping the cover leaves it**, and so do Exit subgrid and Escape.

Outside a subgrid, a press can only mean the subgrid; inside, only its widgets. So a shared widget and a
page's widget on the same cells are never confused, which dragging widgets between grids would allow.

### Page buttons and unreachable pages

**Switching pages is a widget like any other**: a widget whose action shows a page, placed by the
profile's author, usually in a shared subgrid
([ADR-0017](../../adrs/ADR-0017-provide-the-page-shown-as-signals-the-mfd-provides.md)). The MFD adds no tabs of its
own, which leaves the whole screen to the author, as on a real MFD. The editor **warns about pages no
page button leads to**; they stay reachable through the editor: Edit, pick the page, leave. Starter
profiles with more than one page have page buttons in a shared subgrid.

## On trial

- **Double-tapping to enter and leave** a shared subgrid: confirmed by using it on a phone and a
  desktop.
