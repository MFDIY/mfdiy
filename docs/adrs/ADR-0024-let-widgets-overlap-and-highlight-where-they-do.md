# ADR-0024: Let widgets overlap, and highlight where they do

Date: 2026-12-11
Knowledge: [Shapes and grids](../knowledge/builder/shapes-and-grids.md), [Shared subgrids](../knowledge/builder/shared-subgrids.md)

## Status

Accepted

## Context

Widgets sit on a page's grid in whole cells. Grid layout builders usually refuse overlap: a widget
can't be dropped on another. A newcomer would expect the same and might add it.

On a full page, refusing overlap makes it impossible to rearrange anything: there's never room to move a
widget out of the way for a moment, so swapping two widgets means shrinking others first. And some
layouts want layering, such as a label over a gauge.

Overlap also has a cost: a widget hidden behind another can be lost, and a press on the MFD can reach
the wrong one. And the choice reaches past the canvas: the schema validates documents loaded from
elsewhere, so it has to say whether overlap is valid, and the display has to know which of two
overlapping widgets is drawn on top and takes the press.

### Approach 1: Refuse overlap

A move or resize that would overlap is stopped or snapped back. Layouts are always clean, but a full
page can't be rearranged, and layering is impossible.

### Approach 2: Allow overlap, and highlight it

Widgets must stay within the grid but may overlap, always. The builder shows shared cells in the
overlap colour while dragging and afterwards, and a defined stacking order decides which widget is on
top on the canvas and on the display.

## Decision

Approach 2. A full page stays rearrangeable, and layering is possible; highlighting catches accidents
without blocking anything. There's no setting to turn overlap off, and the schema allows overlap in
documents loaded from elsewhere too.

Stacking follows the order of the page's widgets, later ones on top; moving a widget brings it to the
front, so it doesn't vanish behind another once deselected. On the display, the top widget takes the
touches.

## Consequences

**Benefits**

- Any layout can be rearranged one widget at a time.
- Widgets can be layered on purpose.
- Grid changes and pasting never need to refuse or push widgets around: what doesn't fit overlaps.

**Disadvantages**

- A widget can be hidden behind another. _Mitigation:_ shared cells are highlighted, and pressing the
  selected widget again selects the one underneath.
- Overlap made by accident reaches the display. _Mitigation:_ it stays highlighted in the builder until
  resolved, and page tabs mark pages that overlap a shared subgrid.
- Adding widgets could pile them up. _Mitigation:_ a new widget slides and shrinks to free cells first,
  and overlaps only when not even its minimum size fits.
