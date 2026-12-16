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
and a widget being edited on a phone stays in view above its sheet. It starts at `useCanvasView`
(`Builder/Canvas` → Zoomed In in Storybook). Its numbers were tuned by feel on a desktop and a phone:
change them only when a code owner asks (the `builder` rule).

## How it works

### The canvas never scrolls

The canvas has the shape of a page and is fitted into whatever space the editor leaves it; it never
scrolls, as an MFD page never does
([ADR-0022](../../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)).
Panning and zooming are an editing aid that never changes the layout. The canvas claims every touch
gesture and stops overscroll, so a drag never competes with the page scrolling, pull-to-refresh or the
browser's back swipe, and widgets can be dragged directly by touch.

The display never pans or zooms: it always shows the whole page.

### Fingers: the page stays attached to them

- **Two fingers pan and zoom.** The point of the page under the fingers' midpoint stays under it, and
  the zoom follows the fingers' spread since they touched down. Everything is measured from the start of
  the gesture, never added up frame by frame, so the page can't drift away from the fingers or feel too
  fast or too slow. There's no rotation: twisting the fingers does nothing.
- Lifting one finger carries the gesture on with the other, as a pan; putting a second one down pinches
  again.
- A second finger landing before the first has started moving a widget turns the press into a pinch.
  Once a widget is being dragged, a second finger does nothing.
- **One finger** is for widgets and cells ([Adding and arranging widgets](arranging-widgets.md)), so the two never compete. Dragging one across the page's empty cells shows a toast saying two fingers move the page. Around the page, one finger pans.
- No double tap to zoom: it would make every tap on a cell wait for a possible second tap.

### Mouse, pen and trackpad

- **Dragging pans**, around the page or on its empty cells, without losing the selection; a press that doesn't move is still a click. The middle button pans from anywhere.
- **Scrolling pans** (Shift scrolls sideways), and **Ctrl or ⌘ + scroll zooms** at the pointer. A
  trackpad pinch zooms the same way; browsers can't tell a mouse wheel from a trackpad, so one rule
  serves both. Safari's own trackpad pinch works too.
- **`+`, `−` and `0`** zoom in, zoom out and fit, unless a field has focus. The same three are in the
  header's menu (☰), with their keys shown, so they can be found.

### Limits

- **Fit** is everything that matters in view: the page in the profile's shape and its label above it,
  with a margin, centred. The editor opens fitted, and stays fitted as the screen changes size until the
  view is moved.
- Zooming out stops with room around the page, and zooming in at a limit; panning stops while some of
  the page is still in view. Going past a limit during a gesture stretches with resistance and springs
  back on release.
- **The page is resized, not scaled**, so the MFD stays sharp, and resize handles, outlines and the [+]
  stay their size on screen. A CSS scale blurs the widgets and grows the handles with the zoom. The
  page sits on whole pixels, so it stays crisp.

### Clicking white space lets go

A click or tap that doesn't move, anywhere off the grid, lets go of whatever is active (the selected widget, the profile's settings or a marked cell), closing its sheet on a phone, as clicking white space does everywhere. A drag there still pans.

### Momentum

Letting go while moving glides on and slows down, like a scroll view on iOS, with fingers, a mouse drag
and a trackpad (which brings its own). With reduced motion there's no glide, and moves made for the
player are instant.

### Keeping the selection in view above a sheet

Selecting a widget or marking a cell brings it into view above a half-open sheet ([Panels and sheets](panels-and-sheets.md)), **only if it isn't already fully visible**: centred above the sheet, zoomed out only if it doesn't fit, never in. With sidebars, nothing moves by itself.

### Zoomed widgets

Zooming magnifies a widget like any other change of size: its insides follow the page's cell
([ADR-0018](../../adrs/ADR-0018-size-a-widget-s-insides-in-shares-of-the-page-s-cell.md)).

## Open

- Whether a mouse user without a trackpad finds Ctrl + scroll; if not, the zoom controls could leave ☰.
