# ADR-0032: Style with vanilla-extract, and build every screen from Box and its style props

Date: 2026-12-11
Knowledge: [The packages](../knowledge/development/packages.md), [The brand](../knowledge/design/brand.md)

## Status

Accepted

## Context

MFDIY has two kinds of styling: the builder's chrome, an ordinary app design system that players never
theme, and the MFDs, whose every look comes from a theme a player can make and share
([ADR-0004](ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)). Both need a way
to style components that's typed, scales to many components, works with themes that change at run
time, and that Claude can follow without inventing CSS for every element. Hand-written CSS for each
component drifts: values off the scale, the same property set twice, styles that only work in one
place.

### Approach 1: A design system invented for MFDIY

Choose a styling library and design the token contract, utility classes and layout components from
scratch. Nothing inherited that doesn't fit, but every mechanism has to be designed, built and proven
before the first screen.

### Approach 2: Fork the mechanics of an earlier design system

The maintainer built a design system before, Bonsai (not public), on vanilla-extract: a typed theme
contract (`createGlobalThemeContract`) whose finite semantic keys resolve to CSS variables, Sprinkles
utility classes with container, media and pseudo conditions, and a polymorphic `Box` whose style props
take only the contract's values. Fork those mechanics as a one-way copy, and rebuild its looks for
MFDIY. A theme then only redefines variables and never needs new CSS, which is what player theming
needs too.

## Decision

Approach 2. The mechanics are proven, and a contract of semantic keys resolving to variables is already
right for themes. Bonsai's looks, tokens and variants are not kept: the chrome wears MFDIY's own brand
([ADR-0005](ADR-0005-give-the-brand-the-mfds-token-names-under-variables-of-its.md)). The fork never
syncs back, and drift from Bonsai is accepted.

- **vanilla-extract for all styling**, with CSS custom properties as the theming mechanism.
- **`Box` covers everything** in the app, the builder and instruments: `Box` (with `tagName` for the
  right HTML element) or a component built on it, never native elements, and style props, never CSS.
  A `.css.ts` holds only what style props can't express, and a missing style prop is added to ui
  rather than worked around.

**Exceptions:**

- MFD looks: instruments use `Box` for structure only, and `--mfd-*` tokens for every look
  ([ADR-0004](ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)).

## Consequences

**Benefits**

- Every value comes from the contract, so styles stay on the scale and type-checked.
- Themes change variables at run time without new CSS.
- One way to style anything, which a session can follow without guessing.

**Disadvantages**

- Sprinkles generates a class for every combination of property, value and condition, which makes the
  CSS large. _Mitigation:_ only what's used is multiplied by conditions, and the size is tracked in the
  roadmap.
- Polymorphic `Box` types make type checks slow in every package that uses ui. _Mitigation:_
  incremental checks; building ui to declaration files if it keeps hurting.
- Bonsai means nothing to a newcomer. _Mitigation:_ the mechanics are described in ui and on
  [The brand](../knowledge/design/brand.md), never by its name alone.
