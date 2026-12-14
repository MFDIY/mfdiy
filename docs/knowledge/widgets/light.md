---
code:
  - packages/instruments/src/primitives/Light.tsx
  - packages/instruments/src/primitives/Light.css.ts
decisions:
  - ADR-0016
---

# The Light

An annunciator: a legend that lights on an on/off signal, or at a number's alert levels. With an action,
it's a lit push-button showing its signal's state (gear, decoupled), or a page button lit while its page
is shown ([Pressing a widget](pressing.md)). See `Primitives/Light` (States, Tints, States Filled, Long
Legends) in the instruments' Storybook.

## How it works

### When it lights

- **On an on/off signal**, it's lit while the signal is on.
- **On a number**, it's off while the value is normal, and at warning or critical by the binding's
  alerts ([Connecting data and alerts](../builder/connecting-data.md)).

### A lit legend, not a lit lens

Real annunciators come in two families: a lens that lights whole with a dark legend, or a dark lens
whose legend glows. Glass cockpits mostly show cautions as coloured text and keep a filled box for the
most urgent, as the Readout and the Bar do. So by default:

- **Off**, a Light is a Readout's box with a faint legend (below).
- **Lit**, its legend and its rim glow in its colour (what's on, or warning), with nothing filled. A
  theme can give the legend a colour of its own, such as pale legends in coloured rims.
- **Critical** fills it, as on every widget ([How widgets show alerts](alerts.md)). Where a theme fills
  what warns, a Light at warning fills too, so a monochrome theme tells it from a lit Light, which stays
  unfilled.
- A page button showing its page looks lit, like any other Light.

A lit Light's rim can be thicker than its outline, drawn inwards so the legend doesn't move. Without
glow, as on a light theme, a lit Light otherwise differs from an unlit one only by a hairline and its
legend. Don't fill lit Lights to make them stand out: a fill means critical.

### A theme may fill its lit Lights

For the other family, a lens that lights whole, a theme sets `light.fill`: lit and warning Lights fill
with their colour, as critical does. An unfilled Light is exactly as without it. Such a theme tells lit
from critical by colour alone.

### Off, the legend shows what it's for

An unlit legend shows faintly in the colour the Light lights in first, as an unlit caution's lens is
still tinted, so a player can tell what a Light is for before it comes on: an on/off signal's lit
colour, a number's warning colour, or its critical colour when the binding has only critical alerts.

The tint is mixed into the unlit legend's colour by a share the theme sets: unlit at a glance, still
readable. With the share at none, an unlit legend is plain. Not `text.dim`, which is for labels meant to
be read, and not one colour token, which couldn't carry three tints.

### The legend

The legend grows with its cell, up to two lines' height, like a Readout's value. A long legend goes on
two lines, then shrinks; never the marquee, as a Light's legend is its whole face
([Labels and legends](labels-and-legends.md)). Lit legends must read on the lens: the standard themes'
contrast check holds them to it ([Standard themes](../themes/standard-themes.md)).

## Open

- Lights on on/off signals that mean warning or critical (a missile lock, a fire): today only a number's
  alerts turn a Light to warning or critical (issue [#120](https://github.com/MFDIY/mfdiy/issues/120)).
