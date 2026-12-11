# ADR-0029: Keep alerts on each binding, and give widgets the state

Date: 2026-12-11
Knowledge: [Connecting data and alerts](../knowledge/builder/connecting-data.md), [How widgets show alerts](../knowledge/widgets/alerts.md)

## Status

Accepted

## Context

A widget warns when its value needs attention: fuel low, a cooler hot, G-force high. Players call these
alerts; the code calls them thresholds. Each has a warning and a critical level, on the low side, the
high side or both. Where they're stored, in what unit, and who works out whether a value has crossed
one shapes the document format and every widget.

The first Bar kept its own options, `warningBelow` and `criticalBelow`, as fractions of its range. Every
widget type that warns would need the same options and the same logic. Fractions also tie a level to the
signal's declared range: correcting a range, which happens while the game's telemetry is still being
mapped, would quietly change what every saved level means. And the same signal may need different
levels in different places: a fuel Bar that warns early on a long-haul page and late on a combat page.

### Approach 1: Alerts as a widget's options

Each widget type declares its own threshold options and works out its own state. Simple for one widget,
but repeated in every one, and tied to how each stores them.

### Approach 2: Alerts on the binding

Each binding (a signal in a widget's slot) has its own alerts, stored in the signal's own unit. The code
that resolves a binding works out the value's state (normal, warning or critical) and passes it to the
widget, with the levels that are on.

## Decision

Approach 2. Players get the most freedom, as two widgets showing the same signal can warn at different
levels, and working out the state outside the widget keeps that freedom from costing every new widget
its own threshold logic.

- Each level is switched on and off by itself and keeps its value while off (`{ on, value }`).
- Levels are in the signal's own unit, so correcting a signal's range never changes what they mean.
- The adapter gives signals default alerts, copied into the binding when the signal is picked, so a
  later change to the defaults never changes a saved profile.
- Widgets receive the value, its state and the active levels; they never see a level that's off.

## Consequences

**Benefits**

- A new widget gets alerts without any logic of its own: it colours itself by the state.
- Saved profiles keep their meaning when signal ranges or defaults change.
- What the panel shows is exactly what's stored.

**Disadvantages**

- The same levels must be set again on each widget showing a signal. _Mitigation:_ every binding starts
  from the signal's defaults, which suit most uses.
- Improved defaults don't reach existing profiles. _Mitigation:_ Reset puts a slot back to its signal's
  current defaults.
- On/off signals have no alerts, so they can't read as warning or critical. _Mitigation:_ none yet; it's
  an open want (`docs/roadmap.md`).
