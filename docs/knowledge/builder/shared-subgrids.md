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
no chrome of its own ([Showing a profile](../app/showing-a-profile.md)), so this is how a profile gets
its own. The schema's helpers are in `packages/schema/src/subgrids.ts`; the editor's in
`packages/builder/src/subgrids`.

## How it works

### What a shared subgrid is

- A profile can have **any number of shared subgrids** (`subgrids` on the document)
  ([ADR-0030](../../adrs/ADR-0030-share-widgets-across-pages-in-subgrids-with-grids-of-their.md)). Each
  shows on **every page, in the same place**; a page can't hide one.
- A shared subgrid has **its own columns and rows** and holds **any widget**. Widgets inside it work as
  they do on a page and needn't know they're in one. Shared subgrids **don't nest**.
- **Its place follows the page it's placed on:** it snaps to the cells of the page where it's placed or
  moved, and is kept as a share of the profile's shape, which every page has
  ([Shapes and grids](shapes-and-grids.md)). On a page with another grid it covers every cell it
  touches, even partly (`subgridArea`), leaving thin gaps beside it. A grid for the whole profile would
  force every page's grid to divide into it.
- **A widget belongs to one grid**, a page or a shared subgrid, and stays in it: where it sits never
  changes which. A page's widget under a subgrid is still the page's.

### Overlap

**A page's widgets under a shared subgrid are overlap**, shown in the overlap colour, and so are other
shared subgrids ([Shapes and grids](shapes-and-grids.md), `findSubgridOverlaps`). Adding or moving a
shared subgrid shows where room has to be made, and the page tabs mark the pages that have such overlap
(`pagesWithSubgridOverlap`).

The MFD draws shared subgrids above the page's widgets, so they take the touches where they overlap.
Shared subgrids that overlap each other stack like widgets: later ones on top, and moving one brings it
to the front.

### Adding, copying and duplicating

- **A shared subgrid is added from the widget library**, like any widget, at a widget's starting size,
  and starts empty, asking nothing. Its grid starts with **one cell per page cell it covers**, so it
  lines up with the page it's placed on; its columns and rows are changed in its properties. Resizing it
  keeps them, and its cells stretch, as a page's do when the profile's shape changes.
- **It's copied and duplicated like a widget**, with its widgets
  ([Adding and arranging widgets](arranging-widgets.md)). Pasted, the copy lands where the original is,
  on top of it, as overlap; it's never pasted inside a shared subgrid. **Duplicate** sits beside Remove
  in its properties and puts the copy in the nearest free spot on the page shown.
- Copy and paste is how a widget gets into or out of a shared subgrid; there's no move.

### Outside it

On the canvas, a shared subgrid is one widget (`SUBGRID_TYPE`). Its contents are visible, faded to half,
under a **neutral hatching** (`canvas.shared`), like the overlap's but not in the overlap colour, so it
doesn't read as overlap. They can't be touched. It has no label, which could cover its neighbours.

Pressing anywhere on it selects it, to move or resize it, and the properties panel shows its columns ×
rows and **Edit subgrid** (`SubgridProperties`). **Double-tapping it enters it.**

### Inside it

**Edit subgrid enters it.** The hatching inverts, covering the canvas with the subgrid cut out, and the
page's contents under it fade to half. Its widgets are selected, moved, resized and added as on a page,
and the library adds to it. The editor holds which subgrid is entered apart from the page shown.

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
([Pressing a widget → Page buttons](../widgets/pressing.md#page-buttons)). The MFD adds no tabs of its
own, which leaves the whole screen to the author, as on a real MFD. The editor **warns about pages no
page button leads to** (`unreachable`); they stay reachable through the editor: Edit, pick the page,
leave. Starter profiles with more than one page have page buttons in a shared subgrid.

## On trial

- **Double-tapping to enter and leave** a shared subgrid: confirmed by using it on a phone and a
  desktop.
