# ADR-0006: Layer tokens in three tiers, with a token of its own for every part

Date: 2026-12-11
Knowledge: [The theme contract](../knowledge/themes/contract.md)

## Status

Accepted

## Context

A theme should feel consistent: one roundness, one set of colours, one way of drawing lines. But
players building for a sim pit want to change one specific part, such as only a Bar's fill radius or
only a Light's rim, without everything else following. The tokens
([ADR-0004](ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)) have to serve
both: a theme set in a few broad strokes, and any part changed on its own.

Two more things matter. Overrides apply at several levels (a document, a page, a widget), so a value
changed on one widget must reach every token that depends on it there. And as widgets multiply, their
tokens can tangle: a widget borrowing another's token changes when that widget is restyled.

### Approach 1: Shared tokens only

A few dozen semantic tokens (`surface`, `line`, `radius`) that every widget reads. Small and
consistent, but a player can't change one widget's part without changing it everywhere.

### Approach 2: Three tiers with fallbacks

Primitive tokens hold the values (the palette, fonts, lengths). Semantic tokens say what something
means and fall back to a primitive. Component tokens name one part of one widget and fall back to their
own part's tokens or to a semantic one. A theme sets the broad tokens; a part's token only needs a value
to diverge.

## Decision

Approach 2: nearly everything is themable, one part at a time, while a theme set in broad strokes stays
consistent. Fallbacks resolve where a token is used (`token()`), not on the MFD's root, so an override
on one widget reaches every token that follows it there. The graph stays layered, and a test holds it
to these rules: a token falls back to its own part's tokens or the tier above, never sideways into
another widget's; each widget reads only its own tokens; two semantic tokens don't start at the same
value side by side unless they mean different things; and every token is read by something.

**Exceptions:**

- Themes may still set a value at any tier, and players can't add tokens: the set is the contract's.

## Consequences

**Benefits**

- A theme can be made from a handful of values, and any single part changed without side effects.
- Overrides at any level reach everything that depends on them.
- Restyling one widget never changes another.

**Disadvantages**

- Many tokens, and long fallback chains to follow. _Mitigation:_ the theme editor groups them by what
  they style, and shows the token each field follows.
- The rules are easy to break when adding a widget. _Mitigation:_ `tokenGraph.test.ts` runs before
  every commit that touches code reading tokens.
