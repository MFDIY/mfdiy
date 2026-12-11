# ADR-0018: Start every new theme from a seed, never from a blank theme

Date: 2026-12-11
Knowledge: [The theme library](../knowledge/themes/theme-library.md), [The theme editor](../knowledge/themes/theme-editor.md)

## Status

Accepted

## Context

Players make their own themes in the theme editor, without writing a theme file. A theme has dozens of
primitives: four scales of nine colours each, fonts, lengths and the blink
([ADR-0017](ADR-0017-make-every-theme-whole-never-built-on-another.md) has them all set). Asking a player
to fill in thirty-six colours, each distinct from its neighbours and readable on the others, is a chore
most won't finish, and a theme half filled in looks broken. Yet what makes a theme theirs is only a few
choices: its colours, whether it's dark or light, how round and how heavy it is.

Those few choices also decide the rest. Whether a theme is dark or light decides which way every scale
runs, as steps count contrast away from the background. A grey that suits a theme is tinted towards
its accent's hue. And warning and critical need colours that stand apart from the accent and from each
other, in a dark theme and a light one alike, which a player picking from scratch rarely gets right
first time.

### Approach 1: Start blank

Open the theme editor on an empty theme for the player to fill in. Nothing assumed, but nothing works
until much is set, and the result rarely holds together.

### Approach 2: Start from a seed

A new theme asks for a few choices, its palette's core colours and dark or light, and generates
everything else from them.

## Decision

Approach 2, with Duplicate beside it for a theme to start from. New asks for a display mode (dark or light) and the accent, with
the neutral, warning and critical optional, showing the colour each will take if left empty. Each
scale's nine steps are generated from its colour, and the rest of the theme copied from Cherenkov, so
the new theme is whole and works from the first moment. The theme editor never opens on a blank theme.

**Exceptions:**

- A roundness and a thickness in the seed, and seeding again from inside the theme editor (undoable),
  are agreed but not built yet.
- Standard themes can't be changed, but can be duplicated as a starting point.

## Consequences

**Benefits**

- A player has a working, consistent theme after a few choices.
- The palette's steps stay distinct, as the generator makes them so.
- Every new theme is whole.

**Disadvantages**

- Generated scales may not be what a player wants step by step. _Mitigation:_ every step can be edited
  afterwards in the Palette.
- Until seeds take a roundness and a thickness, every new theme starts with Cherenkov's shapes.
  _Mitigation:_ they're one section away in the theme editor.
