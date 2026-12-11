# ADR-0018: Size a widget's insides in shares of the page's cell

Date: 2026-12-11
Knowledge: [Sizing and fitting](../knowledge/widgets/sizing.md)

## Status

Accepted

## Context

A page is a grid of cells, and a widget covers a few of them: a large Bar beside a small Readout, a
row of Lights under both. The same profile shows on a phone, a tablet or a desktop screen, and on the
builder's canvas, which zooms. A profile stores only its shape, not its size, so the canvas at fit is
rarely the size of the screen that will show the MFD.

Players build their MFD on the canvas, so the canvas has to show what the MFD will look like. And
widgets side by side should line up inside (labels, padding, tracks), as their boxes do, or a page
looks restless.

### Approach 1: Each widget by its own size

Size padding, labels and lanes as shares of the widget itself, as container units do. Simple, but a
large bar's label and track sit further in than a smaller one's beneath it, so neighbours never line
up inside.

### Approach 2: Limits in pixels

Keep labels legible with a least and greatest size in pixels, and multiply the limits by the canvas's
zoom. As the canvas at fit is a different size from the screen, a label at its limit takes a different
share of its widget on each: a Bar's value came out tiny on the canvas and large on the MFD.

### Approach 3: Shares of the page's cell

Measure one cell of the page's grid and size every widget's insides as shares of it, with no sizes in
pixels at all.

## Decision

Approach 3. Widgets of any size line up inside, and a widget looks the same at any size, so the canvas
is an accurate picture of the MFD at any zoom, and the MFD looks the same on any screen of its shape.
Labels are one size on a page; what fills a widget (a value, a track, a legend) still grows with it.

**Exceptions:**

- The theme's own lengths (outlines, gaps, corners, glow, radius) are in its units, which scale with
  the screen ([ADR-0009](ADR-0009-give-a-theme-s-lengths-in-thousandths-of-the-screen.md)); its
  padding is a share of the cell.
- A cut through a Bar is never thinner than a device pixel, so it always draws.

## Consequences

**Benefits**

- Neighbouring widgets line up inside.
- What the canvas shows is what the MFD shows, at any zoom.
- A widget that adapts to a small cell takes the same step on every screen.

**Disadvantages**

- Nothing guarantees legibility on a small screen. _Mitigation:_ the player sees it on the canvas,
  zoomed out to about the screen's size, before using it.
- Every widget needs the page's cell. _Mitigation:_ the page's grid measures it once, and widgets read
  it as `cells(n)`; outside a page, a widget sizes as if it were 4 cells square.
