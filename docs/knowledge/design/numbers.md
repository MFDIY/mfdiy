---
code:
  - packages/ui/src/components/NumberField/
  - packages/builder/src/properties/inputs.ts
  - packages/instruments/src/primitives/
decisions:
  - ADR-0013
---

# Numbers

How MFDIY writes numbers, on the MFD and in the chrome alike: as instruments do, so a changing value
stays still where it can and a column of values lines up. The widgets' own drawing of numbers (drums,
decimals, the Readout and the Bar) is legacy 0018's until it moves.

## How it works

### Right-aligned, unit in a fixed place

Numbers that change, like a live speed, or that get compared, like a column of values, are
right-aligned with their unit after them in a fixed place ([ADR-0013](../../adrs/ADR-0013-write-numbers-as-instruments-do-right-aligned-zero-padded.md)). A changing number then grows or
shrinks only on the left, like an odometer, so its unit and last digit never move, and stacked numbers
line up by place value. Text stays left-aligned. In the chrome this covers `NumberField`, whose number
sits beside its unit; on the MFD, the Readout. Every font a theme can use has tabular digits for this
([Fonts](../themes/fonts.md)).

### Leading zeros

A number on the MFD can be padded with zeros to a fixed number of digits (`0999`), so even its left
edge stays still. Each widget that shows a number has a **Pad to digits** option, 0 (none) by default,
so the profile's author decides how many, rather than MFDIY guessing from a signal's range, which is
often only a guess. The sign comes before the zeros.

The zeros are drawn dimmer than the digits that count, in each widget's own token (`readout.zeros`,
`bar.zeros`) following the semantic `zeros`, which follows `text.faint`. When a value turns warning or
critical, its zeros take that colour too, dimmer.

### No separators on the MFD

- **No group separators**: `1400`, never `1,400`, as avionics don't group digits and a separator would
  sit among padding zeros (`0,212`). A long number, such as an aUEC balance, reads harder for it.
- **No decimal separator on drums**: decimals are set apart by their look instead (legacy 0018).
- Text, such as a Bar's end labels, keeps the device's locale's decimal separator.

### Units in running text

Everything a player reads as text, such as an accordion row's summary in the properties panel, follows
the usual English rule: symbols are written against the number (`25%`, `90°`), units in letters after a
space (`4 s`, `2 m/s`, `7 g`, `10 min`, `2 px`), and a rate is a number over a unit (`4/s`). In the
builder, `withUnit` (`packages/builder/src/properties/inputs.ts`) writes them. A field or widget that
draws its unit as a part of its own (NumberField, the Readout, the Bar) places it itself. The
`words-players-read` rule holds this for every text.

## Open

- The Bar's numbers: leading zeros and right alignment follow with its redesign.
