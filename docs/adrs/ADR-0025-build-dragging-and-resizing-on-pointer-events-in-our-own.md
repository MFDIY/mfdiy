# ADR-0025: Build dragging and resizing on Pointer Events in our own code

Date: 2026-12-11
Knowledge: [Adding and arranging widgets](../knowledge/builder/arranging-widgets.md)

## Status

Accepted

## Context

The builder moves, drops and resizes widgets on a grid, and pans and zooms the canvas, and it must do so
with a finger as well as a mouse or pen
([ADR-0021](ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)). A web app usually
reaches for the browser's drag-and-drop API or a drag-and-drop library for this.

What the builder needs is narrow: snapping to whole cells, a ghost that previews where a widget lands,
handles that never shrink a widget below its minimum size, a threshold that keeps a tap a tap, a second
finger that turns a press into a pinch, and dropping a widget type from the library onto a cell. Each of
those has to behave the same with touch, pen and mouse.

### Approach 1: The HTML5 drag-and-drop API

Built into the browser, nothing to add. But it doesn't work on touch, it can't resize, and its drag
images and events are hard to control.

### Approach 2: A drag-and-drop library

A library brings sensors for touch and mouse, accessibility helpers and sorting. But a library's model
of dragging (lists, sortable containers) has to be bent to a grid of cells, its touch handling decides
how presses and scrolling interact, and pinching and panning the canvas still have to be written beside
it.

### Approach 3: Our own code on Pointer Events

Pointer Events give one code path for mouse, touch and pen, and `setPointerCapture` keeps a drag even
when the pointer leaves the widget. Snapping, resizing and dropping are a small amount of code on top.

## Decision

Approach 3. Grid snapping and resizing are little code, and owning it keeps how touch, pen and mouse
behave fully under our control, including how dragging a widget, pinching the canvas and tapping a cell
share one surface.

## Consequences

**Benefits**

- One code path for every kind of pointer.
- Gestures can be tuned by feel without working around a library.
- No dependency to update or replace.

**Disadvantages**

- Accessibility helpers a library would bring must be provided another way. _Mitigation:_ every drag has
  a way without dragging: number fields for place and size in the properties panel.
- Edge cases (lost pointers, a second finger, cancelled touches) are ours to handle. _Mitigation:_
  they're handled in one place, the canvas's pointer handlers, and tried on touch devices; no story
  test covers them yet.
