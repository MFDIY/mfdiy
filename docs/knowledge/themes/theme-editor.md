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

Where a player makes and changes their own theme, without writing a theme file: a column of sections,
each the tokens of one thing, headed by the widget they change. It lives in
`packages/builder/src/themeEditor` (`Builder/ThemeEditor` in Storybook) and opens at `/theme/<id>`;
where it opens from, and how themes are made, kept and saved, is in
[Theme library](theme-library.md). "Editor" never stands alone in the interface ([The glossary](../design/glossary.md)).

## How it works

### One column on every device

The theme editor is one column as wide as the narrowest phone supported (`size.column`, padding
included), so it's laid out the same everywhere. From 700 px of width (`ThemePanel.css.ts`), each section's head (its title, widget and drawing) sits in a column of its own beside its fields, a panel wide and a third of the rest, and stays in view while the section's fields scroll.

### Sections build up the theme

Sections follow the token graph ([Theme contract](contract.md)): each holds the tokens of one thing,
and every token is in exactly one (`sections.ts`, held to it by `sections.test.ts`). They run from what
gives a theme its identity to what refines it:

1. **Palette**: a table across the whole width on every device, a row per scale named at its start,
   under a header numbering the steps, so a step a field follows is found without counting. Each step
   says what it's generally for, briefly and by scale, in a tooltip (`palette.ts`); the tooltips are
   grouped, so moving along the steps shows each at once, and can't be hovered, so one never covers
   the next step.
2. **Colours**: what several widgets share (the background, the box and its line, text, leading zeros,
   history, the corners that show a widget can be pressed, the empty part of what fills, the accent,
   what's on and how far lit things glow), headed by a Readout, a Bar and a lit Light.
3. **Warning and critical**, headed by a Shield Readout at both, one above the other, so the difference
   shows, with the blink's timing.
4. **Typography**: fonts, case and tracking; no colours.
5. **Shape**: roundness, corners, outlines and padding. The box's sizes are a section of their own,
   apart from its colours, so the drawing stays in view while they change.
6. **Spacing** (`gap`), headed by four widgets two by two, seen through a patch one widget in size
   centred where they meet. Only those four follow the theme's gap; every other widget and drawing
   keeps Cherenkov's, so changing the gap moves nothing else.
7. **Interaction**: how a pressable widget answers a press, headed by every state of a press at once,
   held still (`frozen`, and a `ripple` held partway, on `Pressable`), each a key named by its state:
   idle, pressed, waiting, accepted, refused and unavailable, two to a row.
8. **Widgets**: a section per widget (Readout, Bar, Light, Label), each with every token only that
   widget reads, under a heading saying they follow the choices above and can change any of them for
   one kind of widget.

### Each section is headed by its widget, on the reference screen

A section's widget is drawn as it looks on the reference screen ([Theme values](values.md)), the same
on every device, so a theme looks the same while it's made on a phone or a PC. It's never magnified,
which would show its labels larger than they can be; it's given as many cells as fit the narrowest
column instead (`SPECIMEN_SIZE`), the same for every widget so they compare (Interaction's keys are smaller, two to a row). A widget's section shows it in each state that changes its colours (at rest, warning and critical; a Light off and on too), so a critical glow set there shows.

### Drawings

A technical drawing points at each length a section sets (`Drawing`, `drawings.tsx`): the widget's top
left corner magnified, cut off where a row per length starts under it, each dimension's ends running up
in solid lines into the edges it measures, and a dashed leader to the token's name. A length that spans
the others (the box's radius) goes above, its lines running down into the box's top edge. It's drawn
from the theme's values, so it changes in proportion as they're edited; the theme's colours are only in
the widget, the measuring in the interface's. The box model (corners, air, line, roundness, padding)
has one so far.

### Fields

- **Every colour but the palette's is picked from the palette** ([ADR-0013](../../adrs/ADR-0013-let-a-theme-s-colours-name-steps-of-its-palette.md)): a field opens the palette
  as a grid like the Palette table (`PaletteField` in ui) and keeps the step's name, such as
  `neutral.5`, so the colour follows the step. Only the palette's own steps use the browser's colour
  picker, beside the hex value (`ColorField`).
- **A field without a value of its own shows the token it follows** as its placeholder (`neutral.4`,
  `background`), and a colour's swatch shows what that resolves to. A number field is empty too, with
  no unit, and steps from what it follows when − or + is pressed; typing or stepping gives it a value
  and its unit, and × empties it again, to follow its fallback (`NumberField`'s `placeholder` and
  `clearable`).
- Lengths are typed in units, `padding` in % (its toggletip says of what), the blink in steps kept
  within the beat (`beat.ts`).
- Fields are labelled with token names for now.

### The preview

A sheet titled Preview on every device, peeking under the theme editor until it's opened, which
scrolls (`ThemeOverview`, `preview.tsx`): a group per widget, in the order the theme editor edits them,
showing it at the sizes and in the states that change how it's laid out, on the reference screen,
wrapping to the sheet's width (the Bar's steps as it gets shorter, vertical, centre-zero and
segmented; the Readout small and wide). Pressing a widget closes the sheet and goes to its section.

## On trial

- **The layout**: one column with sticky heads, the order of sections and their specimens, confirmed by
  making themes with it on a phone and a PC.
- **The preview** is a scaffold: each widget's variations are to be worked out with the maintainer.

## Open

- **Agreed, not built:** seeding again from inside the theme editor, which regenerates what the seed
  sets, as one step that can be undone ([Theme library](theme-library.md)); live contrast checks as
  values change, the ones the standard themes are held to ([Standard themes](standard-themes.md)), and
  steps distinct from their neighbours; clicking a part of the preview (a Bar's track, a Light's rim)
  to open its token.
- **A palette generator**: a player gives four or five swatches and MFDIY generates each scale, to
  hand-edit step by step, flagging a swatch so close to an edge that its steps would clip (`#f1f1f1`).
  `scales.ts` holds a first sketch.
- Which sections get a drawing after the box model (the Bar's and the Light's are next).
- The words fields are labelled with, in place of token names ([The glossary](../design/glossary.md)).
