---
code:
  - packages/builder/src/properties/InputFields.tsx
  - packages/builder/src/properties/ThresholdFields.tsx
  - packages/builder/src/properties/HistoryFields.tsx
  - packages/builder/src/properties/SteadyFields.tsx
  - packages/builder/src/properties/inputs.ts
  - packages/schema/src/thresholds.ts
decisions:
  - ADR-0028
  - ADR-0029
  - ADR-0040
---

# Connecting data and alerts

How a player connects a widget to the game's data and says when it should warn, in the
[properties panel](properties-panel.md). What widgets do with an alert is in
[How widgets show alerts](../widgets/alerts.md). See `Builder/PropertiesPanel` in Storybook; the code
starts at `InputFields`.

## How it works

### A tab per slot

A widget has a slot for each input its manifest declares
([ADR-0028](../../adrs/ADR-0028-generate-the-properties-panel-from-the-widget-s-manifest.md)), each with
a tab **named after the slot, never after the signal in it** ("Value", "Lit by", "Segment 3"): the slot
says where in the widget a signal goes, exists before anything is connected, and doesn't change with the
signal.

The tab holds its **Signal** `›` first. Once a number signal is connected, an accordion of three sections
follows, then **Reset**; an empty slot, or an on/off, choice or text signal, has the Signal row only:

- **Alerts**: "When high" and "When low", in that order, each a group of a **Warning** and a **Critical**
  level, then **Hold alert for** (below).
- **History**, on widgets that show one ([History](../widgets/history.md)).
- **Steady numbers**, with a note that alerts never wait for them
  ([Steady numbers](../widgets/steady-numbers.md)).

Each section's row summarises it ("Low 25 / 10%", "10 s", "Off"), so a closed section can still be
read. One is open at a time, none at first, and it stays open from one widget to the next, as the tab
does. Fields that are off are greyed out, never hidden.

### Type first, data later

A widget is added as a type, without data ([Adding and arranging widgets](arranging-widgets.md)), so its
slots start empty, shown as an error: a mark on each empty slot's tab, seen from any tab, and "Not
connected" inside its Signal row. The canvas shows the widget with its type's name and no value. An
action is always optional, so "No action" is no error.

### Which signals suit which widgets

Picking a signal lists only those that suit the slot: a **Bar** only offers signals whose range means
something (hull and fuel, not a balance or a ship's speed), since a gauge of a guessed range misleads; a
Light takes any on/off or number signal, and a Readout any signal. The profile's pages are signals too
([Pressing a widget → Page buttons](../widgets/pressing.md#page-buttons)).

### Alerts belong to a binding

The interface says **alerts**; the code says thresholds. Each **binding**, a signal in a slot, has its
own ([ADR-0029](../../adrs/ADR-0029-keep-alerts-on-each-binding-and-give-widgets-the-state.md)), so two
widgets showing the same signal can warn at different levels.

- A binding has a **Low** and a **High** side, each with a **Warning** and a **Critical** level, and
  **each level is switched on and off by itself**, so a value can go critical without passing warning.

- A level is a number field with a **switch in its label row**. Off, it's greyed out but keeps its
  value, so switching it back on brings back what was set.
- Warning sits above Critical, never beside it, as two fields with units don't fit side by side.
- Both levels of a side limit each other, so a value always warns before it goes critical.
- Levels are in the **signal's own unit** ("above 7 g"), and stored that way, so correcting a signal's
  declared range never changes what an alert means.
- The adapter's **default alerts** are **copied into the binding** when its signal is picked, so what the
  panel shows is what's stored, and later defaults never change existing profiles.
- Alerts are **number fields**, as dragging stops on a strip is fiddly on a phone. There's no "good"
  state.

### Widgets get the state

Widgets don't work out alerts: they're given the value's **state** (normal, warning or critical) and
only the levels that are on.

### Hold alert for

**Hold alert for**, per binding: a state rises at once, so an alert is never late, but falls back only
once the value has stayed back that long, so a value hovering at a level doesn't flicker. It steadies the
colour only; the value always shows live. A critical alert ends on the blink's beat
([How widgets show alerts](../widgets/alerts.md)).

### Reset

**Reset** puts all of a slot's settings back to their defaults, forgetting values kept for levels that
are off. It's always there for a number signal, greyed out while nothing differs, so nothing shifts.

## On trial

- The open section's row doesn't stick, as the tabs above it do.

## Open

- **Hold for _n_ ms**, an action's option
  ([ADR-0040](../../adrs/ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md)),
  isn't in the panel. Once the bridge talks to the game, add it if an allowed action needs a hold, or
  deprecate it with a new record.
- **Slots whose number the player sets**, such as a segmented circle's segments, which a manifest's fixed
  inputs can't declare: decided with that widget.
