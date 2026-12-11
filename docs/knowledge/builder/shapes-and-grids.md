---
code:
  - packages/schema/src/shape.ts
  - packages/schema/src/layout.ts
  - packages/schema/src/layoutEditing.ts
  - packages/builder/src/properties/ShapeField.tsx
  - packages/builder/src/properties/measureScreen.ts
  - packages/builder/src/properties/ProfileProperties.tsx
  - packages/builder/src/canvas/CanvasLabel.tsx
  - apps/app/src/documents/NewProfileDialog.tsx
decisions:
  - ADR-0023
  - ADR-0024
---

# Shapes and grids

Every profile is made for a screen of one shape, and every page lays its widgets out on a grid of whole
cells. This page covers the shape, the grid, and how widgets share it: overlap and stacking. Moving,
resizing and adding widgets is in [Adding and arranging widgets](arranging-widgets.md). See
`Builder/Canvas` and `Builder/ShapeField` in the builder's Storybook.

## How it works

### A profile has a shape

A profile has a **shape**: the ratio of the screen it's made for
([ADR-0023](../../adrs/ADR-0023-give-a-profile-the-shape-of-its-screen.md)). Only the ratio counts, so
it's typed as `16:10`, `1920:1080` or `1920 × 1080` (`parseShape`, `formatShape`), picked from common
screens (16:10, 4:3, 16:9, a phone at 9:19.5), or taken with **Use this screen** from the device the
builder is open on, such as the tablet that will show it.

- **Use this screen** measures the window while fullscreen, as an MFD shown fullscreen gets it, without
  the bars the browser or the system keep: it goes fullscreen for a moment unless it already is
  (`measureScreen.ts`). Where a page can't go fullscreen, such as Safari on an iPhone, it falls back to
  the screen's own size, turned the way the device is held (iOS gives it in portrait either way).
- **New profiles are 16:10**: Android tablets' ratio, and closer to an iPad's than 16:9 is.
- **Creating a profile asks for its shape**, in a dialog (`NewProfileDialog`), then for its theme, a
  step that can be skipped ([Choosing a theme](../themes/choosing-a-theme.md)), and opens its canvas;
  its name ("New profile") and everything else are set there. Save as new and duplicating keep
  the shape.

The builder **always shows pages in the profile's shape**, on any device, so a profile looks the same on
a phone and a laptop, only zoomed differently ([Panning and zooming](pan-and-zoom.md)). A canvas that
takes the shape of whatever space the builder has makes the same profile look like different pages on
different devices.

A **display** keeps the shape by default: the page as large as fits, centred, with bars in the theme's
background. A profile can instead **stretch** to fill any screen; cells then become rectangles, and
widgets cope through container queries. How the display does it is in
[Showing a profile](../app/showing-a-profile.md).

### The canvas's label and the profile's settings

A **label above the page's top-left corner**, like an artboard's name (`CanvasLabel`), shows the profile
and page, then the shape and grid: "Fighter · Flight", then "16:10 · 24 × 15". Pressing it shows the
**profile's settings** in the properties panel (`ProfileProperties`): its name, its shape, and **Other
screens**: Keep shape or Stretch. Selecting a widget or tapping an empty cell lets go of it, as of a
selection.

### A grid per page

- Each page has a grid of **columns × rows**, which the player chooses in the page's properties. A new
  page's grid is **seeded with square-ish cells** for the profile's shape as it is at that moment
  (`seedGrid`): 24 cells along the longer side, and as many along the shorter as keeps them closest to
  square (16:10 gives 24 × 15, 4:3 gives 24 × 18, a phone 11 × 24). One cell is then about a fingertip on
  a tablet. The grid can be changed at any time, so cells may be as stretched as the player likes.
- **Changing the shape leaves every page's grid as it is**: the cells take the new shape. Pages added
  afterwards are seeded for the new shape.
- **Widgets snap to the grid**: position and size are always whole cells. The canvas shows the cell
  corners as faint crosses.
- **Changing a grid after widgets are placed scales them** (`scaleLayout`): positions and sizes are
  scaled in proportion, then collisions caused by rounding are resolved where there's room, never below
  a widget's minimum size. Nothing is clipped at the new edge; widgets that don't fit overlap.
- Sizes and places are stored in cells and shares of the page, never in pixels, so a layout renders on
  any screen ([ADR-0021](../../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)).

### One layout per page

A page's widgets (type, options, bindings, action, theme overrides) are kept apart from their placement.
Placement is the page's **layout**: a grid and an area per widget. A page has **one layout for every
orientation**: a profile is made for one screen's shape, and stretching covers other screens. Nobody
turns a mounted MFD mid-flight.

What shows on every page, such as page buttons or a status line, goes in a
[shared subgrid](shared-subgrids.md), placed once for the whole profile.

### Overlap is allowed, and highlighted

Widgets must lie within the grid, but **may always overlap**
([ADR-0024](../../adrs/ADR-0024-let-widgets-overlap-and-highlight-where-they-do.md)); there's no setting.
The schema checks the same for documents loaded from elsewhere (`validateLayout`).

- The canvas **highlights shared cells** in the overlap colour (`canvas.overlap`), while dragging and
  afterwards (`findOverlaps`), so a widget hidden behind another can be found.
- **Pressing the selected widget again selects the one underneath** it. The selected widget is drawn on
  top while it's being edited.
- **Stacking follows the order of the page's widgets**: later ones are on top. Moving a widget brings it
  to the front (`bringToFront`), so it doesn't vanish behind another once deselected.
- The display stacks widgets the same way, and the top one takes the touches.

## Open

- The document format still holds a list of layouts per page, each with an orientation, and its
  schema says variants come later: issue [#81](https://github.com/MFDIY/mfdiy/issues/81).
- A stretching profile can't be previewed in another shape while it's built: issue
  [#77](https://github.com/MFDIY/mfdiy/issues/77).
