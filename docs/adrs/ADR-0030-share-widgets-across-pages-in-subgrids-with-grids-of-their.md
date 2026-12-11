# ADR-0030: Share widgets across pages in subgrids with grids of their own

Date: 2026-12-11
Knowledge: [Shared subgrids](../knowledge/builder/shared-subgrids.md)

## Status

Accepted

## Context

The MFD has no chrome beyond its header
([ADR-0026](ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)), so whatever a player
needs on every page (page buttons, a status line, the connection, the time) has to be part of the
profile. Placing the same widgets on every page by hand is tedious, and the copies drift apart. Apps
with pages usually add a tab strip of their own, and layout tools a master page or a header area.

Every page has its own grid, and pages' grids may all differ: a dense page for combat, a coarse one for
landing. Whatever is shared has to sit on all of them.

### Approach 1: A built-in tab strip, or a page-switching widget

The MFD adds tabs for its pages, or offers one widget that switches them. Nothing for the author to
build, but it covers page switching only, and a built-in strip takes room from every layout.

### Approach 2: A grid for the whole profile

One grid shared by every page, with shared widgets placed on it. Simple to place, but every page's grid
would have to divide into it, which takes away a page's free choice of grid.

### Approach 3: Shared subgrids that follow the page they're placed on

A profile has any number of shared subgrids, each with its own columns and rows and any widgets. It's
placed on a page's cells and kept as a share of the profile's shape, which every page has, so it sits
in the same place on every page. On a page with another grid it covers every cell it touches.

## Decision

Approach 3. A grid that holds any widget does more than a page-switching widget: players make their own
status lines from what matters to them. Its own grid keeps it independent of the pages' grids, and
following the page it's placed on keeps every page's grid free. Subgrids don't nest, and the MFD draws
them above a page's widgets.

**Exceptions:**

- A widget belongs to one grid and is never moved between grids; copy and paste puts a copy in another.
  Dragging between grids would let a shared widget and a page's widget on the same cells be confused.
- A subgrid is edited by entering it; outside it, it's one widget on the canvas.
- No built-in tab strip: the editor warns about pages no page button reaches instead.

## Consequences

**Benefits**

- What's on every page is placed and changed once.
- Page buttons, status lines and anything else are built from the same widgets as pages.
- Pages keep any grid they like.

**Disadvantages**

- On a page with another grid, a subgrid leaves thin gaps beside it. _Mitigation:_ none; it's the cost
  of keeping pages' grids free.
- A page's widgets under a subgrid are hidden. _Mitigation:_ they're shown as overlap, and page tabs
  mark the pages that have it.
- Starter profiles with more than one page need page buttons. _Mitigation:_ they ship a shared subgrid
  of them.
