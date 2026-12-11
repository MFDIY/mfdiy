# ADR-0021: Make the builder work on phones and tablets as well as desktops

Date: 2026-12-11
Knowledge: [Adding and arranging widgets](../knowledge/builder/arranging-widgets.md), [Panels and sheets](../knowledge/builder/panels-and-sheets.md), [Shapes and grids](../knowledge/builder/shapes-and-grids.md), [Showing a profile](../knowledge/app/showing-a-profile.md)

## Status

Accepted

## Context

An MFD built with MFDIY is shown on whatever screen a player has beside their gaming PC: a phone, a
tablet, a monitor, a small square panel in a sim pit, a Raspberry Pi touchscreen. Builders for
dashboards and layouts are usually desktop tools: a mouse, a large window, hover, drag and drop.

Players will build on whatever device is nearest, and often that's the tablet or phone that will become
the MFD. Tweaking a layout is a loop of changing something and looking at it where it's mounted. A
builder that only works on a desktop turns every tweak into a round trip between two devices.

Touch changes what the builder can rely on. The browser's drag-and-drop API doesn't work on touch,
nothing can be found by hovering, fingers need larger targets than a pointer, and a small screen leaves
little room beside the layout for controls.

### Approach 1: Build on a desktop, show anywhere

The builder targets a desktop with a mouse; the MFD it makes runs on any screen. The usual tools and
patterns apply, and there's one interaction model to design. But every tweak stays a round trip between the
desktop and the screen the MFD is shown on.

### Approach 2: The builder works on any screen too

Creating and editing an MFD, dragging and resizing included, works on touch screens and small screens
as well as with a mouse on a desktop. The interaction model is designed for small screens first, then
scaled up.

## Decision

Approach 2. A player can build on the device that shows the MFD, so the loop of changing and looking is
one step, and the builder reaches every player who can show an MFD at all.

**Exceptions:**

- Some conveniences need a mouse or pen, such as dragging a widget from the library or the hover that
  shows where a widget would go; each has a touch equivalent rather than the same gesture.

## Consequences

**Benefits**

- One device is enough to build, try and mount an MFD.
- Layouts are stored in relative units (cells, shares of the page, a shape), so they render on any
  screen.
- Every action has a way without dragging (number fields for place and size), which also serves
  assistive technology and precise placement.

**Disadvantages**

- Every interaction is designed and checked twice, for touch and for a pointer. _Mitigation:_ dragging
  and resizing share one code path on Pointer Events ([ADR-0025](ADR-0025-build-dragging-and-resizing-on-pointer-events-in-our-own.md)),
  and panels are written once and shown as sidebars or sheets.
- A phone leaves little room beside the canvas. _Mitigation:_ the library and properties live in sheets
  there, one at a time, and the canvas pans and zooms.
- Drag and drop libraries and hover patterns can't be relied on. _Mitigation:_ targets are touch-sized,
  and selecting then adjusting replaces freeform dragging where it's fiddly.
