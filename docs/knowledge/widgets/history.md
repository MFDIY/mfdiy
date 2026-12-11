---
code:
  - packages/instruments/src/widgets/history.ts
  - packages/instruments/src/widgets/useTrace.ts
  - packages/instruments/src/widgets/HistoryTrace.tsx
  - packages/instruments/src/primitives/Trace.tsx
  - packages/instruments/src/primitives/Trace.css.ts
  - packages/builder/src/properties/HistoryFields.tsx
  - apps/app/src/telemetry/TelemetryStore.ts
decisions:
  - ADR-0020
---

# History

A number's recent history, drawn as a widget's surface under its value, so a player sees where a value
is heading, not only where it is. It's kept on the binding, for any widget to draw
([ADR-0020](../../adrs/ADR-0020-keep-a-number-s-history-on-its-binding-for-any-widget-to.md)): a
Readout draws a trace behind its value; a Bar, a recent range beside it ([The Bar](bar.md)). See
`Primitives/Trace` (States, Live, Many) in the instruments' Storybook.

## How it works

### The window

**History**, an option per input (`history` on the binding), in the History section of the input's tab in the
properties panel (`HistoryFields`): **Off**,
**10 s**, **30 s**, **1 min** or **5 min**. Fixed windows, each answering its own question: what's
happening now (10 s: G-force and speed while manoeuvring), a short trend (30 s: shields recharging),
one engagement or approach (1 min), slow drift (5 min: quantum fuel, coolers). Nothing past 5 min:
that needs older data kept at a lower resolution.

A new Readout shows no history; picking a window turns it on, and Reset turns it off. A Bar starts at
10 s (`historyDefault` on its input).

### A fixed range

A history is drawn against a fixed range, never fitted to what's in view, which makes a steady
value's jitter look like wild swings. **Top** and **Bottom** start at the signal's range and can be
set per input (`max`, `min`), saved only once they differ; for a signal without a fixed range (speed,
a balance) the panel says to set it. Values beyond it stay at its edge.

### The look, on a Readout

- **A line**, in `readout.history` (a Bar's is `bar.history`), both following the semantic `history`,
  which follows `text.dim`.
- **Fill**, a switch per input, off by default, adds a faint area between the line and zero, so a range
  that runs below zero (G-force) fills up and down from it; from the bottom or top when the range
  doesn't include zero (`fill` on the binding's `history`). Off by default, as some histories read
  better as a line: an area filling up through a low level, like fuel's, would always show its bands.
- **A safe zone for the label and unit:** the history fills the Readout inside its margins, under the
  top line and a gap, so the label and unit are never drawn over and it never touches the edges. In a
  wide cell, where the label sits to the value's left, it starts after the label and runs from top to
  bottom. The same margins on a bare Readout, where running to the edges would end at an edge that
  isn't there.
- **Alerts colour it:** the parts of the line and area in an alert level's band take its colour
  (`status.warning`, `status.critical`), so a filled area rising through a low level shows its bands.
  Not dashed lines at each level, and not bands tinted across the whole trace.
- **On a critical Readout**, filled with the critical colour, the history is inked in the Readout's
  text colour, as a line only, without bands or area, whatever Fill says: the filled Readout is what
  matters then, an area would dim it, and the line still shows whether it's getting worse or
  recovering.

### Drawn from averages in columns fixed in time

- The line is drawn from the averages of 120 columns of equal time, each weighted by how long each
  value held. The columns are **fixed in time** (they start at whole multiples of their width), so a
  value stays in its column and the line already drawn only slides. Columns counted back from now make
  the line morph on every redraw, as values cross into the next column.
- A column more is averaged past each edge and clipped off, so the line always runs off both sides and
  its ends never step as columns come and go. A live history therefore ends one column behind now,
  while the number itself stays live.
- At 10 s a column is under two of the game's frames, so it shows every value. At 5 min the average
  flattens a spike shorter than a column, which a long window can afford; the number itself is never
  averaged ([Steady numbers](steady-numbers.md)).

### Recorded for every number signal

The app records every number signal from its first value, whether or not anything shows it, so a
history is full as soon as its page is shown: the last 5 min, as the moments a value changed, in a ring
that grows as needed (`SignalHistory`, kept by `TelemetryStore`). Times are the device's own, so the
gaming PC's clock never matters; no value, or a lost connection, is a gap. The bridge keeps none, so a
device that reconnects starts empty.

### Cost

Every history redraws on one shared clock, at most 15 times a second, apart from its widget, which
redraws only when its value changes (`useTrace`, `HistoryTrace`). Two dozen Readouts with a history
each must hold the frame rate they have without (`Primitives/Trace` → Many).

## Open

- Keeping history on the bridge, so a device that reconnects starts full.
- Windows past 5 min, with older data at a lower resolution.
