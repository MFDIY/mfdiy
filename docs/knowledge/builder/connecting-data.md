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

How a player connects a widget to the game's data and says when it should warn: a tab per slot in the
[properties panel](properties-panel.md), holding the slot's signal and its settings. What widgets do with
an alert is in [How widgets show alerts](../widgets/alerts.md). See `Builder/PropertiesPanel` in
Storybook.

## How it works

### A tab per slot

A widget has a slot for each input its manifest declares
([ADR-0028](../../adrs/ADR-0028-generate-the-properties-panel-from-the-widget-s-manifest.md)), and each
slot has a tab of its own, **named after the slot, never after the signal in it**: "Value", "Lit by",
and for a widget with several, names like "Segment 3". Widgets aren't made for one use (a segmented
circle can show shields, or a hull in ten steps), so the slot says where in the widget a signal goes and
the signal says what it is; a slot's name also exists before anything is connected and doesn't change
with the signal.

The tab holds its **Signal** `›` first. Once a number signal is connected, an accordion of three
sections follows, then **Reset**; an empty slot, or an on/off, choice or text signal, has the Signal row
only:

- **Alerts**: "When high" and "When low", in that order, each a group of a **Warning** and a **Critical**
  level, then **Hold alert for** (below).
- **History**, on widgets that show one: Off, or a window, with Fill and the Top and Bottom of its range,
  greyed out while it's off ([History](../widgets/history.md)).
- **Steady numbers**: **Reduce jitter by** and **Max updates per second**, each a number with a switch in
  its label row, off until switched on and greyed out while off, with a note that alerts never wait for
  them ([Steady numbers](../widgets/steady-numbers.md)).

Each section's row summarises it whether it's open or closed ("Low 25 / 10%", "10 s", "2 m/s · 4/s", or
"Off"; `alertsSummary`, `historySummary`, `steadySummary`), so a closed section can still be read. Only
one is open at a time; all are closed at first, and the open section stays open from one widget to the
next, as the tab does. A section shows all its fields, greyed out while they're off, so nothing appears or
disappears below a switch.

### Type first, data later

A widget is added as a type, without data ([Adding and arranging widgets](arranging-widgets.md)). Its
slots start empty, which the panel shows as an error: each
empty slot's tab carries a warning mark in the critical colour, seen from any tab (its tooltip says "Not
connected"), and its Signal row reads "Not connected" in the critical colour, inside the control so
nothing shifts. The canvas shows such a widget with its type's name and no value. An action is always
optional, so "No action" is no error.

### Which signals suit which widgets

Picking a signal lists only those that suit the slot. Inputs accept signal kinds (number, on/off, …), and
a signal also says whether its range means something: hull and fuel run 0–100 %, but a balance of aUEC
or a ship's speed has no fixed maximum. A **Bar** only offers signals with a meaningful range, since a
gauge of a guessed range misleads; a Light takes any on/off or number signal, and a Readout any signal. The pages of the profile are signals
too ([Pressing a widget → Page buttons](../widgets/pressing.md#page-buttons)).

### Alerts belong to a binding

The interface says **alerts**; the code says thresholds. Each **binding**, a signal in a slot, has its
own ([ADR-0029](../../adrs/ADR-0029-keep-alerts-on-each-binding-and-give-widgets-the-state.md)), so two
widgets showing the same signal can warn at different levels.

- A binding has a **Low** and a **High** side, each with a **Warning** and a **Critical** level, and
  **each level is switched on and off by itself**, so a value can go critical without passing warning.
  Fuel uses Low, heat uses High, G-force both.
- A level is a number field with a **switch in its label row**, which the label names too
  (`NumberField`'s `onDisabledChange`). Off, the field is greyed out but still shows its value, which the
  binding keeps (`{ on, value }`), so switching it back on brings back what was set. A level never set
  shows where it would start: the signal's default, or a quarter (Warning) or a tenth (Critical) of the
  range in from its end.
- Warning sits above Critical, never beside it, as there's no room for two fields with units side by
  side.
- While both levels of a side are on, they limit each other, so a value always warns before it goes
  critical; switching one on moves its value to the right side of the other.
- Levels are in the **signal's own unit** ("above 7 g"), and stored that way, so correcting a signal's
  declared range never changes what an alert means. For `%` signals that's the percentage.
- The adapter gives signals **default alerts**. They're **copied into the binding** when its signal is
  picked (`bindingFor`), so what the panel shows is exactly what's stored, and a later change to the
  defaults never changes existing profiles.
- Alerts are **number fields** only: dragging stops on a strip is fiddly on a phone.
- There's no "good" state: widgets only warn and go critical.

### Widgets get the state

Widgets don't work out alerts. The code that resolves a binding gives the widget its value, its **state**
(normal, warning or critical; `thresholdState`) and the levels that are on (`activeThresholds`), so a
widget never sees a level that's off. The Bar, the Readout and the Light colour
themselves by the state ([How widgets show alerts](../widgets/alerts.md)).

### Hold alert for

**Hold alert for** (seconds, 0 = off, per binding): a state rises at once, so an alert is never late, but
only falls back after the value has stayed back for that long, which stops a value hovering around a
level from flickering. It steadies the colour only: the value always shows live. A critical alert ends on
the blink's beat, up to a second later ([How widgets show alerts](../widgets/alerts.md)).

### Reset

**Reset** puts all of a slot's settings back to their defaults (`atDefaults`): its signal's alerts
(forgetting values kept for levels that are off), Hold alert for, history and steady numbers. With a
number signal it's always there, greyed out while the slot matches them, so nothing shifts and it shows whether anything
changed.

## On trial

- The open section's row doesn't stick, as the tabs above it do.

## Open

- **Hold for _n_ ms**, an option of an action
  ([ADR-0040](../../adrs/ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md)),
  isn't in the panel. On the display it would still be a single tap (the bridge holds the game's key),
  and real MFDs never ask the pilot to hold. Once the bridge is connected to the game: if an allowed
  action needs a hold, add the field; if none does, deprecate the option with a new record.
- **Slots whose number the player sets.** A manifest declares a fixed set of inputs. A widget such as a
  segmented circle, whose segments the player chooses, needs slots that come and go with an option; how
  a manifest declares them, and what happens to a slot's binding when the count goes down, is decided
  with that widget.
