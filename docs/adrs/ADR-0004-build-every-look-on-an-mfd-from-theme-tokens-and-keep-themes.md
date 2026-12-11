# ADR-0004: Build every look on an MFD from theme tokens, and keep themes as data

Date: 2026-12-11
Knowledge: [The theme contract](../knowledge/themes/contract.md), [Theme values](../knowledge/themes/values.md), [Standard themes](../knowledge/themes/standard-themes.md), [Who can reach the bridge](../knowledge/bridge/security.md), [The packages](../knowledge/development/packages.md)

## Status

Accepted

## Context

MFDIY is one of many MFD tools that appeared once the game's telemetry became public. Most offer a
handful of widgets on a fixed look. MFDIY's edge is that the result can match the player's own cockpit,
down to a sim pit where a screen sits behind a physical bezel and must look like it belongs there. That
needs a player to change any part of the look: colours, fonts, lines, corners, glow and spacing.

Theming is also expensive to add late. Every widget built before it would have to be reworked to read
its looks from somewhere else, and widgets are most of what MFDIY builds. And themes have to travel:
saved on the bridge, worn by every device, exported, shared and imported by other players, so whatever
a theme is must be safe to load from a stranger.

### Approach 1: Theming later

Build widgets with fixed looks now, and add theming once the widget set is settled. Fastest to the
first widgets, but every widget would be reworked, and the look would be decided before the feature
meant to change it.

### Approach 2: Themes as stylesheets

Let a theme be CSS that styles the widgets. As powerful as it gets, but a shared theme could break
widgets, hide what a player must see, or load things from outside, and there's nothing to build an
editor on.

### Approach 3: Tokens from the first widget, themes as data

Every visual value a widget uses is a named token, a CSS custom property set from the theme. A theme
is data: a name and token values in a fixed schema, checked when it's read.

## Decision

Approach 3. Building every widget against tokens from the start costs little and avoids the rework,
and themes as data can be checked, edited in an interface, saved and shared without risk. Widgets never
hard-code a colour, font, size, border, radius, glow or space; the set of tokens is the contract's,
and themes can't add their own.

**Exceptions:**

- Raw CSS in themes: not now; issue #69.
- A screen's safe area isn't part of a theme, as a theme is shared between screens (issue #66).

## Consequences

**Benefits**

- A theme restyles every widget, those not built yet included, without touching widget code.
- Themes can be validated, edited in the theme editor, stored on the bridge and shared as files.
- Standard themes show the range from the first launch.

**Disadvantages**

- Every widget must name tokens for its parts, which takes longer than styling it. _Mitigation:_ a
  test keeps the token graph consistent, and the contract only holds tokens something reads.
- What a theme can do is limited to the tokens the contract has. _Mitigation:_ a token can be added at
  any time without breaking existing themes.
