---
code:
  - packages/instruments/src/primitives/Readout.tsx
  - packages/instruments/src/primitives/Readout.css.ts
  - packages/instruments/src/widgets/format.ts
---

# The Readout

A value as text, with its label and unit: the exact number, where the [Bar](bar.md) shows how much of
a range is used. It can show the value's recent history under it ([History](history.md)). See
`Primitives/Readout` in the instruments' Storybook.

## How it works

### The value fills the width

- The value is sized to fill the width for the most characters its signal can show (`longestValue`):
  a number's range as formatted, with its padding; the longest of a signal's options; free text sizes
  for itself. It's as large as that allows, up to the height left under the label.
- Sized for the longest value rather than the value shown, so it never changes size as the value
  changes, and its last digit stays put. A longer value than the range promised still fits, smaller.
- Numbers are right-aligned, can be padded with zeros (**Pad to digits**) and have no group separators
  ([Numbers](../design/numbers.md)); they roll on drums, with smaller decimals (**Decimals**;
  [Digits](digits.md)). A padded value that can be negative puts its sign before the zeros (`-01.5`),
  which real displays never need, as they pad only values that are never negative.
- **No value yet** shows a dash in each place (`----`), right-aligned, so nothing jumps when a value
  arrives.

### Label, unit and value

- **The label and unit share the top line**, the label on the left and the unit on the right, as typed
  (`m/s`, never uppercased), so the value gets the whole width. A label too long for its room scrolls
  once with the marquee ([Labels and legends](labels-and-legends.md)).
- **The value sits at the bottom**, so a row of Readouts lines up on both label and value, whatever
  size each value is.
- In a cell at least three times as wide as it's high, the label (with the unit under it) moves to the
  value's left.

### Boxed

**Boxed**, an option on each Readout, on by default: a box in its outline (`readout.line`;
[Sizing and fitting](sizing.md)), or only the value and its label. Per widget rather than per theme,
as a bare headline value among boxed ones is a layout choice; the theme decides the box's colour.

### Warning and critical

- **Warning** turns the whole number to the warning colour (`readout.warning`), its leading zeros a
  dimmer shade of it, and its label, unit and box too, so warning has a look of its own.
- **Critical** fills the whole Readout (`readout.critical`), with dark digits, like an annunciator:
  digits in the critical colour on a dark screen are the hardest to read at a glance. It blinks
  ([How widgets show alerts](alerts.md)).
- Where a theme fills what warns (`warning.fill`), warning fills the Readout as critical does, its text
  in `status.warning.text`, and its history shows only its line.
