# ADR-0023: Give a profile the shape of its screen

Date: 2026-12-11
Knowledge: [Shapes and grids](../knowledge/builder/shapes-and-grids.md), [Showing a profile](../knowledge/app/showing-a-profile.md)

## Status

Accepted

## Context

A profile is laid out on a grid of cells, stored in relative units so it renders on any screen. Screens
differ in shape as well as size: a 16:10 tablet, a 4:3 iPad, a 16:9 monitor, a phone at 9:19.5 held
upright. The usual web answer is a responsive layout that stretches, or one layout per breakpoint or
orientation.

With a layout that stretched to the space the builder had, the same profile looked like different pages
on a phone and on a laptop, since its cells took the shape of whatever space was left. What a player
built wasn't what their MFD showed. Meanwhile an MFD is mounted: nobody turns it mid-flight.

### Approach 1: Stretch to the space available

The grid stretches to whatever screen or editor area it's in, and widgets cope through container
queries. No setting to choose, and every screen is filled. But the builder can't show what the MFD will
look like, and cells change proportions from one device to the next.

### Approach 2: Orientation variants

Each page has a landscape and a portrait layout, for a landscape layout squeezed onto an upright phone.
Covers both orientations, but doubles the work on every page for a case that hardly happens once a
screen is mounted.

### Approach 3: A stored shape

A profile records the ratio of the screen it's made for, and the builder always shows its pages in that
shape. A display keeps the shape, centring the page; a profile can choose instead to stretch for use
anywhere. Each page has one layout.

## Decision

Approach 3. A profile is made for the screen it will be shown on, so the builder shows exactly what the
MFD will, on any device, only zoomed differently; stretching stays available for "use it anywhere". A
new page's grid is seeded with near-square cells for the shape, without forcing them.

**Exceptions:**

- A way to preview a stretching profile on other shapes is left to issue #77.
- The document format still holds a list of layouts with orientations; making it one layout is issue
  #81.

## Consequences

**Benefits**

- A profile looks the same in the builder on any device and on its display.
- One layout per page: nothing to keep in step between variants.
- A tablet can give its own shape with Use this screen.

**Disadvantages**

- On a screen of another shape, a profile that keeps its shape leaves bars at its sides. _Mitigation:_
  the bars take the theme's background, and Stretch fills the screen instead.
- Changing a profile's shape stretches every page's cells. _Mitigation:_ grids are kept, widgets don't
  move, and new pages are seeded for the new shape.
- Players must know their screen's ratio. _Mitigation:_ common screens can be picked, and Use this
  screen measures the device the builder is open on.
