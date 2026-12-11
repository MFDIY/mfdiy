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

How a player adds widgets to a page, moves and resizes them, and copies them between pages, with a
mouse, a pen or a finger. The grid they sit on is in [Shapes and grids](shapes-and-grids.md); moving the
view, in [Panning and zooming](pan-and-zoom.md). See `Builder/PageEditor` and `Builder/Canvas` in the
builder's Storybook.

## How it works

### Built for fingers first

Everything here works by touch, mouse and pen alike, on a phone as well as a desktop
([ADR-0021](../../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)). Dragging,
dropping and resizing are MFDIY's own code on Pointer Events with pointer capture
([ADR-0025](../../adrs/ADR-0025-build-dragging-and-resizing-on-pointer-events-in-our-own.md)), never the
HTML5 drag-and-drop API, which doesn't work on touch.

- Nothing on the canvas scrolls, so widgets are dragged directly with a finger: the canvas claims every
  touch gesture ([Panning and zooming](pan-and-zoom.md)).
- Handles are at least 44 px on touch screens, and nothing depends on hover.
- A press becomes a drag only once it moves past `DRAG_THRESHOLD` (further for touch than a mouse), so a
  tap stays a tap.
- **Select, then adjust:** tapping a widget selects it and opens its properties; it's then moved by
  dragging and resized by its handles.

### Move and resize

- **Move:** drag a widget; a ghost snapped to the cells previews where it lands, with any overlap shown
  in the overlap colour ([Shapes and grids](shapes-and-grids.md)). Moving brings it to the front.
- **Resize:** corner and edge handles, never below the manifest's `minSize`.
- **Without dragging:** the Widget tab's **Place** group has column, row, width and height as number
  fields ([The properties panel](properties-panel.md)), for precise placement on a small screen and for
  assistive technology.
- **Nothing needs a keyboard**; its keys only stand in for buttons: copy and paste, undo and redo, zoom,
  Escape to leave a shared subgrid, and **Delete** or **Backspace** to remove the selected widget or
  shared subgrid (without modifiers, and never while typing in a field or in a dialog, menu or list).
  An MFD is an input device next to the keyboard, not driven by it.

### Add: a spot is always chosen

A widget is added from the **widget library**: its types, each with a small preview, found by search
(`useWidgetLibrary`, `WidgetPreview`). Which form the library takes is in
[Panels and sheets](panels-and-sheets.md). A widget is added as a **type, without data**: what it shows
or does is chosen in its properties afterwards
([Connecting data and alerts](connecting-data.md)), as a widget may take several signals. This keeps
the library one short list of types.

A spot is always chosen, never guessed: a widget is added where a cell was marked, or where it's
dropped. There's no automatic placement.

- **Mark a cell, then pick.** Tapping or clicking an empty cell marks the spot; picking in the library
  adds the widget there. With touch only, this is the way: tapping the cell opens the library's sheet.
- **Drag from the library.** With a mouse or pen and the library as a sidebar, its rows are dragged
  (the cursor shows `grab`) onto the canvas, where the drop area follows the pointer as it does after
  marking a cell (`DragLabel`). The widget is added where it's dropped.
- **Clicking rows without a mark does nothing**; after a few such clicks (`CLICKS_BEFORE_HINT`), a
  toast explains: "Tap a cell, or drag a widget onto the page."

### Where a new widget goes

- **Every widget starts at the same size**, given as a share of the page so it looks the same on any
  grid (`defaultSize` in `packages/instruments/src/widgets/widgets.tsx`): 5 × 3 cells on a new 16:10
  page. Every widget must work at that size. A shared subgrid starts at the same size.
- It's **centred on the pointer**. Beside other widgets and the page's edges it **slides** to keep that
  size, always covering the pointer (`placeArea`). It shrinks only if nothing bigger fits, so adding
  doesn't cause overlap; only if not even its minimum size is free does it overlap.
- Should a widget ever start bigger than that, it **grows from there to the right** and down, and to the
  left and up only for what doesn't fit (`growArea`).
- A widget just added is selected, with its properties open on the Widget tab.

### Before adding: the [+]

Hovering an empty cell with a mouse or pen outlines what any widget would **cover at least** there,
with a **[+]** in the middle, quietly, as it follows the pointer. It only appears when a click would add
one, so not while a widget is selected. Fingers don't hover: after the tap, the same area marks the spot
while a widget is picked, filled in. As every widget starts at the same size, it doesn't change while
one is highlighted or picked.

### Letting go of a selection

With a widget selected, the first tap on an empty cell only lets go of it; the next one marks a spot to
add. Both happen on release, not on press, so a drag across empty cells pans instead
([Panning and zooming](pan-and-zoom.md)). A click anywhere off the grid also lets go.

### Duplicate, remove, undo

**Duplicate** and **Remove** are in the selected widget's properties, next to what they act on
([The properties panel](properties-panel.md)); a duplicate goes in the nearest free spot
(`duplicateWidget`, `nearestFreeArea`). **Undo** and **redo** are in the header
([The profile editor](profile-editor.md)).

### Copy and paste

**Copy** and **Paste** are in the header's menu (☰), with their keys shown, so they work on a tablet
without a keyboard; Ctrl+C and Ctrl+V (⌘C and ⌘V on a Mac) are shortcuts for them.

- **Copy** takes the selected widget, or a shared subgrid with its widgets.
- **Paste** adds a copy to the grid being edited: another page, or a shared subgrid that's entered. A
  shared subgrid is pasted into the profile, on every page, never inside another one, as they don't
  nest ([Shared subgrids](shared-subgrids.md)).
- It's how a widget gets from one grid to another: widgets are never moved between grids.
- The copy lands **exactly where the original was**: the same cells on a grid of the same size,
  otherwise the same share of the grid, scaled as when a grid's size changes, so it's never outside it
  (`pasteWidget`). Anything already there shows as overlap.

## Open

- With touch only, a widget can't be dragged from the library: issue
  [#78](https://github.com/MFDIY/mfdiy/issues/78).
- Selecting several widgets at once isn't planned. A drag on empty cells pans, so if it comes, it needs
  another gesture than dragging a box.
