# ADR-0014: Make every theme set every primitive itself

Date: 2026-12-11
Knowledge: [Standard themes](../knowledge/themes/standard-themes.md), [The theme library](../knowledge/themes/theme-library.md), [The theme contract](../knowledge/themes/contract.md)

## Status

Accepted

## Context

Some standard themes were built on another's values: Amber CRT and Paper took what they didn't set
from Phosphor (since renamed Phosphor CRT), its shapes, fonts, spacing, corners or blink. That kept
them short, but it tied them together: restyling Phosphor would silently change Amber CRT and Paper.
The theme editor adds more of the same risk. Players copy standard themes as a starting point, export
them and share them with players who may not have the theme they were built on. And every MFD sits on a
default set of values for whatever a theme leaves out, so a theme that doesn't set something changes
whenever that default does.

### Approach 1: Themes build on others

A theme names a parent, or takes what it leaves out from a default theme. Short files, and a family of
themes stays alike, but changing one theme changes others, and a copy or an export depends on themes
that may not exist where it goes.

### Approach 2: Every theme is whole

A theme sets every primitive itself, so nothing outside it can change it.

## Decision

Approach 2: every theme sets every primitive itself, so it never changes when another does, and a copy
or an export of it is whole too. Amber CRT and Paper write out what they took from Phosphor CRT, with
the same values, so neither looks different. A new theme's seed gives every primitive too, taking what
the player doesn't choose from Cherenkov, the flagship theme. `themes.test.ts` and `seed.test.ts` hold
standard and seeded themes to it.

**Exceptions:**

- Cherenkov's values stay under every MFD, only as a net for a theme file that leaves something out,
  such as one from outside or an older version.

## Consequences

**Benefits**

- Changing a theme never changes another.
- A copied, exported or imported theme looks the same everywhere.
- A theme file says everything about its look in one place.

**Disadvantages**

- Themes repeat values, and a family of themes must be kept alike by hand. _Mitigation:_ each standard
  theme is written out once; seeds copy their values from Cherenkov.
- A primitive added to the contract must be set in every theme. _Mitigation:_ the tests fail until it
  is.
