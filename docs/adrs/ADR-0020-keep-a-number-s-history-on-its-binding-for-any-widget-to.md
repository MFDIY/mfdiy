# ADR-0020: Keep a number's history on its binding for any widget to draw

Date: 2026-12-11
Knowledge: [History](../knowledge/widgets/history.md), [The Bar](../knowledge/widgets/bar.md)

## Status

Accepted

## Context

A number on its own says where a value is, not where it's heading: whether shields are recharging, a
cooler is heating up, G-force is building in a turn. Players need the trend, at a glance, beside the
number it belongs to. The game sends only the current value of each signal, so any history has to be
recorded by MFDIY.

A Sparkline widget was planned for this: a strip chart of a signal, placed beside the number. Then the
Readout and the Bar both wanted to show a value's recent past in their own way, and other widgets may
too.

### Approach 1: A Sparkline widget

A widget type of its own, bound to a signal and drawing its recent values as a line. Simple to build,
but it takes cells of its own beside the number it explains, sets its own window and range apart from
that number's binding, and every widget that wants a history needs a sparkline beside it.

### Approach 2: History on the binding

History is an option of each input, like alerts and steady numbers: a window (Off, 10 s, 30 s, 1 min,
5 min) and a range. Any widget can draw it as part of its own face: a Readout as a trace behind its
value, a Bar as a recent range beside its track. The app records every number signal, whether shown or
not.

## Decision

Approach 2. The trend sits where the number is, without cells of its own, and each widget draws it in
the way that suits it. The app records every number signal's last 5 min on the device from its first
value, so a history is full as soon as its page is shown; times are the device's own.

**Exceptions:**

- The bridge keeps no history, so a device that reconnects starts empty. Left for later.
- Windows stop at 5 min, as longer ones need older data kept at a lower resolution.

## Consequences

**Benefits**

- No extra widget or cells for a trend.
- A history is full the moment its page is shown.
- New widgets can draw history in their own way.

**Disadvantages**

- Every number signal is recorded, shown or not. _Mitigation:_ only the moments a value changes, in a
  ring that keeps 5 min.
- Many histories redrawing could cost frames. _Mitigation:_ every history redraws on one shared clock,
  at most 15 times a second, apart from its widget.
- A reconnecting device loses its history. _Mitigation:_ none yet; it refills within its window.
