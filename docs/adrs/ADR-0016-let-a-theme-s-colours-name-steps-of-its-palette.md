# ADR-0016: Let a theme's colours name steps of its palette

Date: 2026-12-11
Knowledge: [Theme values](../knowledge/themes/values.md), [The theme editor](../knowledge/themes/theme-editor.md), [Standard themes](../knowledge/themes/standard-themes.md)

## Status

Accepted

## Context

A theme's palette is its four scales of nine steps
([ADR-0008](ADR-0008-name-colour-scales-by-role-and-warning-and-critical-by.md)). Every other colour,
semantic or component, falls back to a step, but a theme can also set one directly. When colours were
hex only, setting one meant copying a step's value: change the palette later, and that colour stayed
behind, now matching nothing. The theme editor makes this worse, as players change the palette often
and reseed it, and a copy of a standard theme would drift from its own palette the first time.

The theme editor also needs a way to offer colours. A free colour picker on every field lets a theme
fill with near-duplicates that don't belong to its palette.

### Approach 1: Hex everywhere

Every colour a hex value. Simple and universal, but colours outside the palette don't follow it, and a
theme collects stray near-duplicates.

### Approach 2: References to any token

Let any colour name another token. Fully flexible, but references can loop, and following a chain of
them makes a theme hard to read.

### Approach 3: References to palette steps only

A colour that isn't a step may name one (`line: 'neutral.5'`), and then follows it. The steps stay hex,
so references can't loop.

## Decision

Approach 3. That's what a palette is for: the theme editor picks every colour but the palette's from
the palette, as a grid of its steps, and keeps the step's name, so the colour follows the step when the
palette changes. Only the palette's own steps are picked with the browser's colour picker. Standard
themes do the same, so each is a theme the theme editor could make, and a copy keeps working when its
palette is reseeded.

**Exceptions:**

- A theme still accepts hex for any colour, so a player can later change one widget's colour in the
  profile editor without adding it to the palette.

## Consequences

**Benefits**

- Changing or reseeding a palette recolours the whole theme consistently.
- A theme's colours stay within its palette.
- No loops, and one level of reference to follow.

**Disadvantages**

- A colour that needs a shade between steps can't have one from the theme editor. _Mitigation:_ nine
  steps a scale, and hex is still accepted.
- The schema, `applyTokens` and `resolveToken` must handle a reference. _Mitigation:_ only a step's
  name is accepted, checked by the schema; `themes.test.ts` holds standard themes to it.
