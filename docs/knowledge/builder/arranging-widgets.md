---
code:
  - packages/builder/src/PageEditor.tsx
  - packages/builder/src/canvas/Canvas.tsx
  - packages/builder/src/canvas/CanvasWidget.tsx
  - packages/builder/src/palette/
  - packages/schema/src/layoutEditing.ts
decisions:
  - ADR-0021
  - ADR-0024
  - ADR-0025
---

# Adding and arranging widgets

How a player adds widgets to a page, moves and resizes them, and copies them between pages, with a mouse, a pen or a finger. See `Builder/PageEditor` and `Builder/Canvas` in the builder's Storybook.

## How it works

### Built for fingers first

Everything here works by touch, mouse and pen alike, on a phone as well as a desktop
([ADR-0021](../../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)). Dragging,
dropping and resizing are MFDIY's own code on Pointer Events
([ADR-0025](../../adrs/ADR-0025-build-dragging-and-resizing-on-pointer-events-in-our-own.md)), never the
HTML5 drag-and-drop API, which doesn't work on touch.

- The canvas claims every touch gesture, so widgets are dragged directly with a finger ([Panning and zooming](pan-and-zoom.md)).
- Handles are finger-sized on touch screens, nothing depends on hover, and a press becomes a drag only once it moves, so a tap stays a tap.
- **Select, then adjust:** a tap selects a widget and opens its properties.

### Move and resize

- **Move:** drag a widget; a ghost snapped to the cells previews where it lands, with any overlap shown
  ([Shapes and grids](shapes-and-grids.md)). Moving brings it to the front.
- **Resize:** corner and edge handles, never below the widget's smallest size.
- **Without dragging:** the Widget tab's **Place** fields ([The properties panel](properties-panel.md)), for precise placement and for assistive technology.
- **Nothing needs a keyboard**, as an MFD is an input device beside one; keys only stand in for buttons. **Delete** or **Backspace** removes the selection, never while typing or in a dialog, menu or list.

### Add: a spot is always chosen

A widget is added from the **widget library** ([Panels and sheets](panels-and-sheets.md)): its types, each with a small preview, found by search. It's added as a **type, without data**, chosen in its properties afterwards ([Connecting data and alerts](connecting-data.md)), as a widget may take several signals; so the library stays one short list.

A spot is always chosen, never guessed: a widget is added where a cell was marked, or where it's dropped.
There's no automatic placement.

- **Mark a cell, then pick.** Tapping or clicking an empty cell marks the spot; picking in the library
  adds the widget there. With touch only, this is the way: tapping the cell opens the library's sheet.
- **Drag from the library**, as a sidebar, onto the canvas.
- **Clicking rows without a mark does nothing**; after a few such clicks, a toast explains: "Tap a cell,
  or drag a widget onto the page."

### Where a new widget goes

- **Every widget starts at the same size**, a share of the page: 5 × 3 cells on a new 16:10 page. Every widget, and a shared subgrid, must work at that size.
- It's **centred on the pointer**, and **slides** beside other widgets and the page's edges to keep that size, still covering the pointer. It shrinks only if nothing bigger fits, and overlaps only if not even its smallest size is free.
- A widget just added is selected, with its properties open on the Widget tab.

### Before adding: the [+]

Hovering an empty cell with a mouse or pen quietly outlines what a widget would **cover at least** there, with a **[+]** in the middle, only when a click would add one. Fingers don't hover: after the tap, the same area marks the spot, filled in.

### Letting go of a selection

With a widget selected, the first tap on an empty cell only lets go of it; the next marks a spot. Both happen on release, so a drag across empty cells pans instead. A click off the grid also lets go.

### Duplicate, remove, undo

**Duplicate** and **Remove** are in the selected widget's properties, next to what they act on
([The properties panel](properties-panel.md)); a duplicate goes in the nearest free spot. **Undo** and
**redo** are in the header ([The profile editor](profile-editor.md)).

### Copy and paste

**Copy** and **Paste** are in the header's menu (☰), so they work without a keyboard; the usual keys are shortcuts.

- **Copy** takes the selected widget, or a shared subgrid with its widgets.
- **Paste** adds a copy to the grid being edited: another page, or a shared subgrid that's entered. A
  shared subgrid is pasted into the profile, on every page, never inside another one, as they don't nest
  ([Shared subgrids](shared-subgrids.md)).
- It's the only way between grids: widgets are never moved between them.
- The copy lands **exactly where the original was**: the same cells on a grid of the same size, otherwise
  the same share of the grid, so it's never outside it. Anything already there shows as overlap.

## Open

- With touch only, a widget can't be dragged from the library: issue
  [#78](https://github.com/MFDIY/mfdiy/issues/78).
- Selecting several widgets at once isn't planned. A drag on empty cells pans, so if it comes, it needs
  another gesture than dragging a box.
