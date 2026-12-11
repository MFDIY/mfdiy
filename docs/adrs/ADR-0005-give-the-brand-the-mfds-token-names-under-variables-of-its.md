# ADR-0005: Give the brand the MFDs' token names, under variables of its own

Date: 2026-12-11
Knowledge: [The brand](../knowledge/design/brand.md), [The theme contract](../knowledge/themes/contract.md), [The packages](../knowledge/development/packages.md)

## Status

Accepted

## Context

MFDIY has two things that need a look: the MFDs players build, which wear players' themes
([ADR-0004](ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)), and its own
interface: the builder's chrome and the landing page. The chrome started on Bonsai's design system,
with about 200 tokens each named after a component and a variant, multiplied through every Sprinkles
condition, which made the builder's CSS and its type checks heavy. Its look had nothing in common with
the MFDs it framed.

The chrome must keep working whatever theme a player picks: a theme with black text on black can't be
allowed to hide the Save button, nor the editing controls drawn over an MFD. Yet the chrome and the
MFDs speak about the same things: a surface, dim text, a line, warning and critical.

### Approach 1: Two separate design systems

Keep the chrome's tokens and the MFD's apart, each named its own way. Safe, but two vocabularies to
learn, document and build an editor for, and the product speaks two design languages.

### Approach 2: One themable interface

Let a player's theme restyle the chrome too, so the builder matches their MFD. Consistent, but a theme
could break the very interface needed to fix it, and MFDIY's brand would change with every theme.

### Approach 3: One vocabulary, two scopes

The chrome and the MFDs share the semantic names, scales and tiers, but the chrome wears only MFDIY's
own theme, under variables of its own that a player's theme can't reach.

## Decision

Approach 3: one set of names, so the product speaks one design language and the brand theme can be
built like any other, while players' themes reach only the MFD. The chrome reads `--ui-*`, never
`--mfd-*`; as its theme never changes, each token is resolved once at build time into plain values.
Colour, type, borders, radius and glow are shared; spacing and sizing aren't, as an MFD scales with its
screen while the chrome needs touch-sized targets in pixels. Interaction states and the editing
overlay are private to the chrome.

**Exceptions:**

- The logomark in the editors' headers takes the accent of what's being edited: the one place a
  player's colour shows in the chrome, as a value the chrome reads, never as a variable a theme sets.

## Consequences

**Benefits**

- No theme can break the builder or the landing page.
- One vocabulary to learn and document; the brand theme is checked like the others.
- The chrome gets plain values, so its CSS and types stay small.

**Disadvantages**

- The chrome can't preview a player's theme in its own controls. _Mitigation:_ the canvas and theme
  previews show the MFD as it will look.
- Private chrome tokens grow beside the shared ones. _Mitigation:_ they live in one file in
  `packages/ui` and are exposed by role, never as steps.
