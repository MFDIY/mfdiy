# ADR-0006: Give the brand a flat look with no hue of its own

Date: 2026-12-11
Knowledge: [The brand](../knowledge/design/brand.md), [Controls](../knowledge/design/controls.md)

## Status

Accepted

## Context

The builder's chrome and the landing page needed a look of their own
([ADR-0005](ADR-0005-share-one-token-vocabulary-with-the-brand-but-keep-players.md)). Two things
constrain it. Most MFD tools, many of them made quickly with AI, share one look: phosphor green, the
same few fonts, generic sci-fi. MFDIY should look like an MFD without looking like all of them. And the
chrome frames a player's MFD in whatever theme they chose, so any colour of its own risks clashing with
it or competing for attention. Bonsai's chrome also looked three-dimensional, with elevation and
shadows, next to MFDs that are flat.

### Approach 1: Phosphor green

Green on black, as the landing page first was: the colour every MFD tool defaults to. Instantly reads
as an MFD, but it's exactly the look MFDIY wants to avoid, and green chrome clashes with a player's
amber or red theme.

### Approach 2: Phosphor console, in Panel white

Keep what makes an MFD feel like one, its structure (mono type, hairlines, inversion, flatness), and
drop the hue: warm white on near-black. Explored in a design canvas, among other colourings of the
same direction, before choosing.

## Decision

Approach 2, Panel white. The MFD feel comes from structure, not from green, and a chrome without hue
never competes or clashes with the theme a player picks, which becomes the most colourful thing on
screen. It's flat: structure from hairlines and tone, never shadows. Selection and the primary action
invert to solid white. Colour is kept for meaning (warning, critical) and for the player's MFD. Type is
mono and condensed (Martian Mono at 87.5% width), uppercase only for short labels and buttons, and icons
are square-ended to match the square controls.

**Exceptions:**

- The logomark takes the accent of the page or theme being edited, the one touch of the player's
  colour in the chrome.
- The canvas's editing controls are blue, a hue MFD themes rarely use, so they show over any theme.

## Consequences

**Benefits**

- MFDIY doesn't look like every other MFD tool.
- The chrome suits every theme, light or dark, without being themed.
- Fewer tokens: no colour schemes, no elevation.

**Disadvantages**

- Without colour, states must show through tone, lines and inversion alone. _Mitigation:_ each control's
  states were agreed one by one ([Controls](../knowledge/design/controls.md)).
- Inversion is strong, so only one thing per screen can use it without competing. _Mitigation:_
  selected tabs and segments use an underline or a faint tint instead.
