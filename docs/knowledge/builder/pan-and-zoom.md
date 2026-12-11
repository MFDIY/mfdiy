---
code:
  - packages/builder/src/canvas/useCanvasView.ts
  - packages/builder/src/canvas/Canvas.tsx
  - packages/builder/src/canvas/Canvas.css.ts
decisions:
  - ADR-0022
---

# Panning and zooming

How the canvas moves and zooms in the profile editor, so small widgets on dense pages can be grabbed,
and a widget being edited on a phone stays in view above its sheet. It's `useCanvasView` in
`packages/builder/src/canvas` (`Builder/Canvas` → Zoomed In in Storybook). Its numbers were tuned by
feel on a desktop and a phone: change them only when a code owner asks (the `builder` rule).

## How it works

### The canvas never scrolls

The canvas has the shape of a page and is fitted into whatever space the editor leaves it; it never
scrolls, as an MFD page never does
([ADR-0022](../../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)). Panning
and zooming are an editing aid that never changes the layout. The canvas claims every touch gesture
(`touch-action: none`) and stops overscroll (`overscroll-behavior: none`), so a drag never competes with
the page scrolling, pull-to-refresh or the browser's back swipe, and widgets can be dragged directly by
touch.

The display never pans or zooms: it always shows the whole page.

### Fingers: the page stays attached to them

- **Two fingers pan and zoom.** The zoom is the distance between the fingers now divided by their
  distance when they touched down, and the point of the page under the fingers' midpoint stays under
  it. Everything is measured from the start of the gesture, never added up frame by frame, so the page
  can't drift away from the fingers or feel too fast or too slow. There's no rotation: twisting the
  fingers does nothing, and the page slides a little under them while the midpoint stays put.
- Lifting one finger carries the gesture on with the other, as a pan; putting a second one down pinches
  again.
- A second finger landing before the first has started moving a widget turns the press into a pinch.
  Once a widget is being dragged, a second finger does nothing.
- **One finger** keeps doing what it does: select, move and resize widgets, and tap empty cells
  ([Adding and arranging widgets](arranging-widgets.md)). Two fingers for the view keeps one for
  widgets, so they never compete. Dragging one finger across the page's empty cells shows a toast:
  "Use two fingers to move or zoom the page." Around the page, where there's nothing to press, one
  finger pans.
- No double tap to zoom: it would make every tap on a cell wait for a possible second tap.

### Mouse, pen and trackpad

- **Dragging pans**, around the page or on its empty cells. A press that doesn't move is still a click,
  so marking a cell and letting go of a selection still work; letting go happens on the click rather
  than the press, so the page can be dragged without losing the selection. The cursor is a hand. The
  middle button pans from anywhere, widgets included.
- **Scrolling pans** (Shift scrolls sideways), and **Ctrl or ⌘ + scroll zooms** at the pointer. A
  trackpad pinch reaches the browser as Ctrl + scroll, so it zooms the same way; browsers can't tell a
  mouse wheel from a trackpad, so one rule serves both (`WHEEL_ZOOM_RATE`). Safari's own trackpad pinch
  is handled too.
- **`+`, `−` and `0`** zoom in, zoom out and fit, unless a field has focus. The same three are in the
  header's menu (☰), with their keys shown, so they can be found.

### Limits

- **Fit** is everything that matters in view: the page in the profile's shape and its label above it,
  with a margin (`FIT_MARGIN`) around them, centred. The editor opens fitted, and stays fitted as the
  screen changes size until the view is moved.
- Zooming out stops at **half of fit** (`MIN_SCALE`), so there's room around the page; zooming in at
  **6× fit** (`MAX_SCALE`). Going past a limit during a gesture stretches with resistance and springs
  back on release.
- Panning stops when the page covers less than a quarter of the canvas along either axis (`MIN_COVER`),
  or all of it if the page is smaller, so some of the page is always in view. Past that, it stretches
  and springs back.
- **The page is resized, not scaled**, so the MFD stays sharp, and resize handles, outlines and the [+]
  stay their size on screen. A CSS scale blurs the widgets and grows the handles with the zoom. The
  page's position is rounded to whole pixels, so it stays crisp.

### Clicking white space lets go

A click or tap that doesn't move, anywhere off the grid (around the page, or in its padding), lets go of
whatever is active: the selected widget, the profile's settings or a marked cell, closing its sheet on a
phone. It's what clicking white space does everywhere else. A drag there still pans. Empty cells keep
their own rule: the first tap lets go, the next marks a spot.

### Momentum

Letting go while moving glides on and slows down, like a scroll view (iOS's deceleration,
`MOMENTUM_DECAY_MS`), with fingers, a mouse drag and a trackpad (which brings its own). With reduced
motion there's no glide, and moves made for the player are instant.

### Keeping the selection in view above a sheet

When a sheet covers part of the canvas ([Panels and sheets](panels-and-sheets.md), `useSheetCover`),
selecting a widget or marking a cell to add one brings it into view above the half-open sheet, **only if
it isn't already fully visible there**. It's then centred in the space above the sheet, and zoomed out
only if it doesn't fit, even past fit; never zoomed in. A gesture then can't zoom out further than that.
With sidebars, nothing moves by itself, so the canvas stays where the player left it.

### Zoomed widgets

Zooming magnifies a widget like any other change of size: its insides follow the page's cell
([Sizing and fitting](../widgets/sizing.md)).

## Open

- Whether a mouse user without a trackpad finds Ctrl + scroll; if not, the zoom controls could leave ☰.
