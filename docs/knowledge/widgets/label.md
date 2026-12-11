---
code:
  - packages/instruments/src/primitives/Label.tsx
  - packages/instruments/src/primitives/Label.css.ts
decisions:
  - ADR-0016
---

# The Label

Static text. Without an action, a caption; with one, a key. See `Primitives/Label` in the instruments'
Storybook.

## How it works

### What it's for

As on real MFDs: the legend of a button with no state to show, like the words beside an MFD's bezel
buttons (the starter profile's Lights and Doors, toggles the game doesn't report), and a caption. A
stateless action can't be a Light: unbound, it would always look unlit, and a dim legend says
"inactive".

### With an action, a key

- A key in a Light's box: `label.key.surface` (falling back to `surface`, as `light.off.surface`
  does) and `label.key.line` (falling back to `line`), its legend in `label.key.text`, falling back to
  `text`.
- Its legend is in the text colour and never lights, so it sits among Lights as one more key and still
  can't be taken for one, whose legend is dim when off and glows when lit.
- Always centred. Pressing it works as on any widget ([Pressing a widget](pressing.md)); with a page
  action it's a page button that doesn't mark the page shown.
- Not a faint fill, which looks heavier than a lit Light, and not bare text with only the press
  corners, which reads as less pressable.

### Without an action, a bare legend

- The legend in `label.text` (falling back to `text`), with no box. A bare Label keeps the room a
  key's outline would take, so its legend sits where a key's would.
- An **Alignment** option (Left, Centre, Right; Centre by default), offered only while it has no action
  (`withoutAction`).

### Its text

A `Legend`, shared with the Light: as large as the cell allows, on two lines, then smaller until its
widest word fits ([Labels and legends](labels-and-legends.md)).
