# ADR-0022: Fit every MFD page to its screen, and page what doesn't fit

Date: 2026-12-11
Knowledge: [Showing a profile](../knowledge/app/showing-a-profile.md), [Panning and zooming](../knowledge/builder/pan-and-zoom.md)

## Status

Accepted

## Context

An MFD runs in a browser, and content in a browser scrolls when there's more of it than fits. A
newcomer would expect a crowded MFD page to scroll, and a long list in a widget to scroll inside it.

An MFD isn't read like a web page. It's often mounted beside a cockpit, in a sim pit or on a stand, and
glanced at mid-flight; nobody wants to scroll it to find a reading. Real MFDs show one fixed screen per
page, and split long content into numbered pages.

Scrolling also competes for touches. On a touch screen, a finger that moves might be a scroll, a
pull-to-refresh, the browser's back swipe or a press on the MFD, and in the builder a drag of a widget.
Each of those the browser takes is one the MFD or the builder loses.

### Approach 1: Let crowded content scroll

A page grows as widgets are added and scrolls when it's taller than the screen; widgets with lists
scroll inside themselves. The web's default, and nothing to build. But a reading can be out of view,
presses compete with scrolling, and a layout looks different on every screen.

### Approach 2: Pages fit the screen; paging replaces scrolling

A page always fills its screen exactly. When a layout gets crowded, its author adds a page or uses a
finer grid. A widget with more content than fits pages through it with previous and next controls, as
real MFDs do.

## Decision

Approach 2, for the display and the builder's canvas alike. A mounted MFD shows everything on a page at
once, and owning every touch gesture makes presses, drags and resizing reliable on phones and tablets.
The display and the canvas claim all touch gestures (`touch-action: none`) and turn off overscroll.

**Exceptions:**

- Zoom while editing: the builder's canvas pans and zooms as an editing aid, which never changes the
  layout.
- The builder's own panels and sheets scroll their contents: they're the builder's interface, not an
  MFD.

## Consequences

**Benefits**

- What a page shows is always all in view, on any screen.
- No gesture on the MFD or the canvas is taken by the browser, so widgets can be dragged directly by
  touch.
- MFDIY's pages work as pilots expect from real MFDs.

**Disadvantages**

- Layout density is limited by the grid and the page count. _Mitigation:_ pages and finer grids are
  cheap, and shared subgrids put page buttons on every page.
- Widgets that hold lists need paging built in from the start. _Mitigation:_ none yet; such widgets
  aren't built, and their problem is open (issue #75).
- The builder needs zoom for precise editing on small screens. _Mitigation:_ the canvas pans and zooms
  with fingers, a mouse and keys.
