---
code:
  - packages/instruments/src/primitives/Light.tsx
  - packages/instruments/src/primitives/Light.css.ts
decisions:
  - ADR-0016
---

# The Light

An annunciator: a legend that lights on an on/off signal, or at a number's alert levels. With an
action, it's a lit push-button showing its signal's state (gear, decoupled), or a page button lit
while its page is shown ([Pressing a widget](pressing.md)). See `Primitives/Light` (States, Tints,
States Filled, Long Legends) in the instruments' Storybook.

## How it works

### When it lights

- **On an on/off signal**, it's lit while the signal is on (`light.on`).
- **On a number**, it's off while the value is normal, and at warning or critical by the binding's
  alerts ([Connecting data and alerts](../builder/connecting-data.md); `lightState`).

### A lit legend, not a lit lens

Real annunciators come in two families: a lens that lights whole with a dark legend, or a dark lens
whose legend glows. Glass cockpits mostly show cautions as coloured text and keep a filled box for the
most urgent, as the Readout and the Bar do. So by default:

- **Off**, a Light is a Readout's box (`light.off.surface`, falling back to `surface`, and its own
  outline, [Sizing and fitting](sizing.md)) with a faint legend (below).
- **Lit**, its legend and its rim glow in its colour (`light.on`, or `light.warning` at warning), with
  nothing filled. A theme can give the legend a colour of its own (`light.on.text`,
  `light.warning.text`, falling back to the light's colour), such as pale legends in coloured rims.
- **Critical** fills it (`light.critical`, its legend `light.critical.text`), as on every widget
  ([How widgets show alerts](alerts.md)). Where a theme fills what warns (`warning.fill`), a Light at
  warning fills too, so a monochrome theme tells it from a lit Light, which stays unfilled.
- A page button showing its page looks lit, like any other Light.

A lit Light's rim can be thicker than its outline (`light.rim.width`), drawn inwards so the legend
doesn't move. Without glow, as on a light theme, a lit Light otherwise differs from an unlit one only
by a hairline and its legend. Don't fill lit Lights to make them stand out: a fill means critical.

### A theme may fill its lit Lights

For the other family, a lens that lights whole, a theme sets `light.fill` (off by default): lit and
warning Lights fill with their colour, as critical does, their legend in `light.fill.text` (falling
back to `status.critical.text`, the text on critical's fill). The keyword sets a 0-or-1 variable
(`applyTokens`) that the lens and legend are mixed by, so an unfilled Light is exactly as without it.
Such a theme tells lit from critical by colour alone.

### Off, the legend shows what it's for

An unlit legend shows faintly in the colour the Light lights in first, as an unlit caution's lens is
still tinted, so a player can tell what a Light is for before it comes on. The widget works it out from
the binding (`lightTint`, passed as `tint`): an on/off signal's lit colour, a number's warning colour,
or its critical colour when the binding has only critical alerts.

The tint is that colour mixed into `light.off.text` (falling back to the lens), in OKLCH, by
`light.off.tint`, a percentage: unlit at a glance, still readable. Set to a grey with the tint at 0%,
an unlit legend is plain grey. Not `text.dim`, which is for labels meant to be read, and not one
colour token, which couldn't carry three tints.

### The legend

The legend grows with its cell, at 26% of its shorter side, up to two lines' height, like a Readout's
value. A long legend goes on two lines, then shrinks; never the marquee, as a Light's legend is its
whole face ([Labels and legends](labels-and-legends.md)).

The standard themes hold lit legends to 3:1 on the lens in their contrast check
([Standard themes](../themes/standard-themes.md)).

## Open

- Lights on on/off signals that mean warning or critical (a missile lock, a fire): today only a
  number's alerts turn a Light to warning or critical (`docs/roadmap.md`, Wants).
