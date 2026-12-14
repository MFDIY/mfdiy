---
code:
  - packages/builder/src/themeEditor/
  - packages/ui/src/components/PaletteField/
  - packages/ui/src/components/ColorField/
  - packages/ui/src/components/NumberField/
  - packages/instruments/src/layout/referenceScreen.ts
decisions:
  - ADR-0013
---

# The theme editor

Where a player makes and changes their own theme, without writing a theme file. It starts at
`packages/builder/src/themeEditor` (`Builder / ThemeEditor` in Storybook); how themes are made, kept and
saved is in [Theme library](theme-library.md).

## How it works

### One column on every device

One column as wide as the narrowest phone, so it's laid out the same everywhere. Where there's room,
each section's head (title, widget and drawing) sits beside its fields and stays in view as they
scroll.

### Sections build up the theme

Sections follow the token graph ([Theme contract](contract.md)): each holds the tokens of one thing, and
every token is in exactly one (`sections.test.ts`). They run from what gives a theme its identity to
what refines it:

1. **Palette**: a table across the whole width on every device, a row per scale named at its start,
   under a header numbering the steps, so a step a field follows is found without counting. A tooltip
   on each step says what it's generally for; it can't be hovered, so it never covers the next step.
2. **Colours**: what several widgets share, headed by a Readout, a Bar and a lit Light.
3. **Warning and critical**, headed by a Readout at both, one above the other, so the difference shows,
   with the blink's timing.
4. **Typography**: fonts, case and tracking; no colours.
5. **Shape**: roundness, corners, outlines and padding. The box's sizes are a section of their own,
   apart from its colours, so the drawing stays in view while they change.
6. **Spacing**, headed by four widgets seen through a patch where they meet; only they follow the gap,
   so nothing else moves.
7. **Interaction**: how a pressable widget answers a press, headed by every state of a press at once,
   held still, each named by its state.
8. **Widgets**: a section per widget, with the tokens only it reads, which follow the choices above.

### Each section is headed by its widget, on the reference screen

A section's widget is drawn as on the reference screen ([Theme values](values.md)), so a theme looks
the same while it's made on a phone or a PC. It's never magnified, which would show its labels larger
than they can be; every widget gets the same cells, so they compare. A widget's section shows it in each
state that changes its colours, so a critical glow set there shows.

### Drawings

A technical drawing of the widget's magnified corner points at each length a section sets, with a
dashed leader to the token's name. It's drawn from the theme's values, so it changes as they're edited;
the theme's colours are only in the widget. Only the box model has one so far.

### Fields

- **Every colour but the palette's is picked from the palette**
  ([ADR-0013](../../adrs/ADR-0013-let-a-theme-s-colours-name-steps-of-its-palette.md)): a field opens
  the palette as a grid like the Palette table and keeps the step's name, so the colour follows the
  step. Only the palette's own steps take any colour, beside the hex value.
- **A field without a value of its own shows the token it follows** as its placeholder, and a colour's
  swatch what that resolves to. − and + step from what it follows; × empties it again.
- Lengths are typed in units, `padding` in % (its toggletip says of what), the blink in steps kept
  within the beat.

### The preview

A sheet titled Preview on every device, peeking under the theme editor until it's opened: a group per
widget, in the order the theme editor edits them, showing it at the sizes and in the states that change
how it's laid out, on the reference screen. Pressing a widget closes the sheet and goes to its section.

## On trial

- **The layout**: one column with sticky heads, the order of sections and their specimens, confirmed by
  making themes with it on a phone and a PC.
- **The preview** is a scaffold: each widget's variations are to be worked out with the maintainer.

## Open

- **Agreed, not built:** seeding again from inside the theme editor, which regenerates what the seed
  sets, as one step that can be undone ([Theme library](theme-library.md), issue [#111](https://github.com/MFDIY/mfdiy/issues/111)); live contrast checks as
  values change, the ones the standard themes are held to ([Standard themes](standard-themes.md)), and
  steps distinct from their neighbours (issue [#112](https://github.com/MFDIY/mfdiy/issues/112)); clicking a part of the preview (a Bar's track, a Light's rim) to
  open its token (issue [#113](https://github.com/MFDIY/mfdiy/issues/113)).
- **A palette generator**: a few swatches become each scale, to hand-edit step by step, flagging a
  swatch so close to an edge that its steps would clip. `scales.ts` holds a first sketch.
- Which sections get a drawing after the box model (the Bar's and the Light's are next; issue [#115](https://github.com/MFDIY/mfdiy/issues/115)).
- The words fields are labelled with, in place of token names ([The glossary](../design/glossary.md), issue [#114](https://github.com/MFDIY/mfdiy/issues/114)).
