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

**History**, an option per input, in the History section of the input's tab in the properties panel:
Off, or one of a few fixed windows, each answering its own question: what's happening now (G-force and
speed while manoeuvring), a short trend (shields recharging), one engagement or approach, slow drift
(quantum fuel, coolers). Nothing past five minutes: that needs older data kept at a lower resolution.

A new Readout shows no history; picking a window turns it on, and Reset turns it off. A new Bar shows
its recent range from the start, and Reset brings it back.

### A fixed range

A history is drawn against a fixed range, never fitted to what's in view, which makes a steady value's
jitter look like wild swings. **Top** and **Bottom** start at the signal's range and can be set per
input; for a signal without a fixed range (speed, a balance) the panel says to set it. Values beyond it
stay at its edge.

### The look, on a Readout

- **A line**, in a dim text colour unless the theme sets one.
- **Fill**, a switch per input, off by default, adds a faint area between the line and zero, so a range
  that runs below zero (G-force) fills up and down from it; from the bottom or top when the range
  doesn't include zero. Off by default, as some histories read better as a line: an area filling up
  through a low level, like fuel's, would always show its bands.
- **A safe zone for the label and unit:** the history fills the Readout inside its margins, under the
  top line, so the label and unit are never drawn over and it never touches the edges. In a wide cell,
  where the label sits to the value's left, it starts after the label and runs from top to bottom. The
  same margins on a bare Readout, where running to the edges would end at an edge that isn't there.
- **Alerts colour it:** the parts of the line and area in an alert level's band take its colour, so a
  filled area rising through a low level shows its bands. Not dashed lines at each level, and not bands
  tinted across the whole trace.
- **On a critical Readout**, filled with the critical colour, the history is inked in the Readout's text
  colour, as a line only, without bands or area, whatever Fill says: the filled Readout is what matters
  then, an area would dim it, and the line still shows whether it's getting worse or recovering.
- **The line already drawn only slides**, never morphs as time passes, and runs off both sides of the
  widget, its ends never stepping. So a live history ends a moment behind now, while the number itself
  stays live.
- **The shortest window shows every value**; a long one may flatten a spike shorter than what it can
  draw, which it can afford. The number itself is never averaged ([Steady numbers](steady-numbers.md)).

### Recorded for every number signal

The app records every number signal from its first value, whether or not anything shows it, so a history
is full as soon as its page is shown. Times are the device's own, so the gaming PC's clock never
matters; no value, or a lost connection, is a gap. The bridge keeps none, so a device that reconnects
starts empty.

### Cost

Every history redraws on one shared clock, apart from its widget, which redraws only when its value
changes. Two dozen Readouts with a history each must hold the frame rate they have without
(`Primitives/Trace` → Many).

## Open

- Keeping history on the bridge, so a device that reconnects starts full.
- Windows past five minutes, with older data at a lower resolution.
