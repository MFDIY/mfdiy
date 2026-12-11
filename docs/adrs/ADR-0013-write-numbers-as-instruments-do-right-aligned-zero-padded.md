# ADR-0013: Write numbers as instruments do: right-aligned, zero-padded, never grouped

Date: 2026-12-11
Knowledge: [Numbers](../knowledge/design/numbers.md)

## Status

Accepted

## Context

Numbers are most of what an MFD shows, and they change constantly: a speed, a fuel level, a distance.
Written as text usually is, left-aligned with group separators, a changing number jumps about: its unit
moves as it gains or loses a digit, its last digit shifts, and a column of values doesn't line up by
place. Instruments solve this the way odometers do. The builder's chrome has the same problem on a
smaller scale, in number fields and in summaries of values.

Holding a number still also means knowing how wide it can get. A signal's range is often only a
guess: the game doesn't say how large a balance or a distance can grow, so MFDIY can't work out a
fixed width on its own. And drums, which roll each digit in its own column, can't show a separator at
all without a column of its own that never rolls.

### Approach 1: Numbers as text

Left-aligned, with the device's locale's separators (`1,400`). Familiar from documents, but a live value
jitters, and separators would sit among padding zeros (`0,212`).

### Approach 2: Numbers as instruments write them

Right-aligned with the unit in a fixed place after them, optionally padded with leading zeros to a fixed
number of digits, and never grouped.

## Decision

Approach 2, on the MFD and in the chrome. Numbers that change or get compared are right-aligned with
their unit in a fixed place, so a changing number grows or shrinks only on the left and stacked numbers
line up. A number on the MFD can be padded with zeros, drawn dimmer than the digits that count, so even
its left edge stays still; how many is the profile's author's choice (**Pad to digits**, none by
default), as a signal's range is often only a guess. The sign comes before the zeros. No group
separators, as avionics don't group digits, and no decimal separator on drums, whose decimals are set
apart by their look.

**Exceptions:**

- Text keeps the device's locale's decimal separator, such as a Bar's end labels.
- Text stays left-aligned.

## Consequences

**Benefits**

- A live value's unit and last digit never move.
- Columns of values line up by place value.
- The MFD reads like an instrument, not a spreadsheet.

**Disadvantages**

- Long numbers, such as an aUEC balance (`1000000000`), are harder to read without separators.
  _Mitigation:_ none; accepted for the stillness and alignment the rule gives.
- Every font must have tabular digits. _Mitigation:_ only such fonts are bundled
  ([ADR-0012](ADR-0012-let-themes-name-only-bundled-fonts-with-tabular-digits.md)).
