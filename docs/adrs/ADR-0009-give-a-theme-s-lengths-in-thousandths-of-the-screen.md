# ADR-0009: Give a theme's lengths in thousandths of the screen

Date: 2026-12-11
Knowledge: [Theme values](../knowledge/themes/values.md), [Sizing and fitting](../knowledge/widgets/sizing.md)

## Status

Accepted

## Context

An MFD fills whatever screen shows it, a phone, a tablet or a large monitor, and the builder's canvas
shows it at any zoom. Widgets size themselves to their cell, but a theme's lengths (the gap between
widgets, outlines, corners, radius, glow) were in pixels. They didn't scale: on a large screen or a
zoomed-out canvas, a 10 px corner box swamped a gap that had scaled, outlines looked thicker or thinner
than the rest, and the canvas changed the spacing as it zoomed. A theme looked different on every
device it was worn on.

The theme editor also needs to show lengths as numbers a player understands, and shared themes must
not bring back whatever unit a file happens to use.

### Approach 1: Pixels

What CSS and most design tools use. Familiar, but lengths don't scale with the screen, which is the
problem.

### Approach 2: Units of the screen

A unit is a thousandth of the screen's shorter side, so every length scales with the MFD. A unit is
about a pixel on most screens (0.8 px on a 16:10 tablet, 1 px on a 1080p laptop), so the numbers still
feel familiar.

## Decision

Approach 2: every length a theme sets is in units, so a theme looks the same on any screen and the
canvas shows it as the MFD will at any zoom. In a theme file a unit is `0.1cqmin`, and the schema
accepts nothing else for a length (`0` or a non-negative `cqmin`), so a shared theme can't bring pixels
back. The interface shows plain numbers, never a CSS unit. A `cqmin` is otherwise measured against the
nearest container, and every widget is one, so the page works the lengths out once against the screen
and hands them down as pixels.

**Exceptions:**

- Letter spacing is in `em`, and the padding inside a widget's box in shares of the page's cell, so
  each keeps its proportion to the labels it surrounds.
- The builder's own interface keeps its sizes in pixels, as it isn't an MFD.

## Consequences

**Benefits**

- A theme looks the same on a phone, a tablet, a monitor and the canvas.
- Shared themes can't carry lengths that break on another screen.
- Players see plain numbers that feel like pixels.

**Disadvantages**

- Units are a new idea to explain. _Mitigation:_ they're close to a pixel on common screens, and the
  theme editor's drawings show what each length sets.
- Measuring once against the screen needs registered properties and code in the page's grid.
  _Mitigation:_ it lives in one place (`measuresLengths`), which Storybook's frames share.
- A far-zoomed-out canvas can still show a hairline heavier than on the screen, as browsers never round
  a border away. _Mitigation:_ none; every screen shares that limit.
