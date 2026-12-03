# 0023: The properties panel

- **Status:** Accepted
- **Date:** 2026-11-26 (updated 2026-12-02: tabs, one per slot; a slot's sections; alert levels switched one by one)

## Context

0008 gives the properties panel its place: a sidebar opposite the widget library where there is room, a sheet otherwise, written once through `PanelLayout`. This record decides what's in it and how it behaves. The beta (0020) needs label, data, action and thresholds, and a theme for the profile and each page (0027, which decides those fields); overriding single tokens comes later. The widgets themselves are developer art and due for a redesign; this record is about the panel.

## Decision

### Generated from the manifest

The panel is generated from the widget's manifest, never from code per widget, because nobody can predict which widgets will exist. Under its header, **tabs** split it, so it's never one long column of settings:

- **Header:** the widget's type, with **Duplicate** and **Remove**, next to what they act on. This works the same in the phone sheet.
- **Tabs**, under the header, sticking while the tab's fields scroll under them: **Widget**, then **one tab per slot**, then **Action**. A widget has only the tabs it needs: a Label has no slots, a widget that can't trigger an action has no Action tab.
- **Widget:** the widget as a thing on the page. The **Label** first (empty means the signal's or action's name, shown as the placeholder), then **Type** `›`, which swaps the widget for another type (see below), then the other options the manifest declares (e.g. a Readout's decimals, a Bar's ends), each with a control that suits its type: a choice of a few becomes a `SegmentedControl`, not a text field. Last, **Place**, a group: column, row, width and height as number fields, the way to edit without dragging (0006).
- **A slot's tab**, one for each input the manifest declares, **named after the slot**, never after the signal in it: "Value", "Lit by", and for a widget with several, names like "Segment 3". Widgets aren't made for one use (a segmented circle can show shields, or a hull in ten steps), so the slot says where in the widget a signal goes, the signal says what it is; a slot's name also exists before anything is connected and doesn't change with the signal. The tab holds everything about that input: its signal `›` first, and for a number an accordion of three **sections**, then **Reset**:
  - **Alerts:** "When high" and "When low", in that order, each a group of a **Warning** and a **Critical** level (see below), then Hold alert for.
  - **History** (0018), on widgets that show one: Off, or a window, with Fill and the Top and Bottom of its range, greyed out while it's off.
  - **Steady numbers** (0018): **Reduce jitter by** and **Max updates per second**, each a number with a switch in its label row, as an alert level is, off until switched on and greyed out while off, with a note that alerts never wait for them.

  Each section's row summarises it while it's closed or open ("Low 25 / 10%", "10 s", "2 m/s · 4/s", or "Off"), so a closed section can still be read. Only one is open at a time; all are closed at first, and the open section stays open from one widget to the next, as the tab does. Its row doesn't stick, as the tabs above it do (on trial). A section shows all its fields, greyed out while they're off, so nothing appears or disappears below a switch. Each signal has enough settings to fill a tab of its own. Tabs that don't fit go into the tabs' menu, marks and all (0008).

- **Action** `›`, a single field, as a widget triggers at most one action (0010), for widgets that can trigger one, which is nearly all of them (0018). Always optional: without one, a widget only shows its data, or a Label its text.

**Which tab is open.** The open tab stays open from one widget to the next, also on another page, so the same setting can be gone through on several widgets in a row; a widget without that tab opens on Widget. A widget just added from the library opens on Widget.

**Groups and single fields.** A titled set of several fields about one subject is a `Group` (Place; on the page, Grid). A single field labelled by its own name stands alone (Action, the page's Name). The frames separate the groups, so there are no divider lines between them.

Rows marked `›` open a side task that replaces the panel's contents and offers Back (0008): a searchable list of types, signals or actions, only those that suit.

### Nothing selected: the page

With nothing selected, the panel shows the page's properties: its name and grid size, later its layouts. The panel never sits empty, and the canvas doesn't change size with the selection.

- **Rename** by typing in the Name field; there's no separate action.
- **Duplicate** and **Delete** sit in the header, as a widget's do. Duplicate adds a copy right after the page, named "_Name_ (clone)", shows it, and focuses its Name field with the name selected, ready to rename.
- **Delete** happens at once and shows a toast with **Undo**, as undo reaches past a save (0006); no dialog asks first. A profile always has a page, so Delete is greyed out on the last one.

### The profile, from the canvas's label

Pressing the label above the canvas (0006) shows the **profile's settings** instead of the page's: its name, its shape (typed, picked or taken from this screen), and **Other screens**: Keep shape or Stretch. Selecting a widget or tapping an empty cell lets go of it, as of a selection. Changing the shape leaves the pages' grids as they are.

### Type first, data later

A widget is added as a type, without data (0006). Its slots start empty, and the panel shows that it isn't connected yet as an error, since the widget doesn't work like that: each empty slot's tab carries a warning mark in the critical colour, seen from any tab (its tooltip says "Not connected"), and its Signal row reads "Not connected" in the critical colour, inside the control so nothing shifts. An action is always optional (0018), so "No action" is no error; the canvas shows such a widget with its type's name and no value.

Swapping the type keeps as much as possible: the label always; each binding if the new type has an input of the same name that accepts the signal; the action if the new type takes one. When a swap would drop anything, a dialog first says what would be lost and asks to confirm. One undo brings it all back.

### Alerts belong to a binding

- Each **binding** has its own thresholds, so two widgets showing the same signal can warn at different levels, giving users the most freedom.
- The interface calls them **alerts** (0025); the code says thresholds.
- A binding has a **Low** and a **High** side, each with a **Warning** and a **Critical** level, and **each level is switched on and off by itself**, so a value can turn red without turning amber first. Fuel uses Low, heat uses High, G-force uses both.
- A level is a number field with a **switch in its label row**, which the label names too. Off, the field is greyed out but still shows its value, which the binding keeps (`{ on, value }`), so switching it back on brings back what was set. A level that was never set shows where it would start: the signal's default, or a quarter (Warning) or a tenth (Critical) of the range in from its end. Warning sits above Critical, never beside it, as there's no room for two fields with units side by side.
- Values are in the **signal's own unit** ("above 7 g"), and stored that way, so correcting a signal's declared range never changes what a threshold means. For `%` signals that's the percentage.
- The **adapter gives signals default thresholds**. They're **copied into the binding** when its signal is picked, so what the panel shows is exactly what's stored, and a later change to the defaults never changes existing profiles.
- Widgets don't work out thresholds. The code that resolves a binding passes the widget the value, its **state** (normal, warning or critical) and the thresholds themselves, so a gauge can mark them. Bar, Readout and Light colour themselves by the state.
- Thresholds are **number fields** only; dragging stops on a strip was considered and would be fiddly.
- **Hold alert for** (seconds, 0 = off, per binding): a state rises at once, so a warning is never late, but only falls back after the value has stayed back for that long, which stops a value hovering around a threshold from flickering. It steadies the colour only: the value always shows live. A critical alert ends on the blink's beat (0018), up to a second later. Its toggletip explains it and says it's useful to reduce flickering.
- **Reset** puts all of an input's settings back to their defaults: its signal's alerts (forgetting values kept for levels that are off), Hold alert for, history and steady numbers. It's always there, greyed out while the input matches them, so nothing shifts and it also shows whether anything was changed.
- No green or "good" state: a Light is either off/on (an on/off signal) or off/warning/critical (a number), and gauges warn and turn critical.

### Which signals suit which widgets

Inputs accept signal kinds (number, on/off, …), and a signal also says whether its range means something: hull and fuel run 0–100 %, but an aUEC balance or a ship's speed has no fixed maximum. A **Bar** only offers signals with a meaningful range, since a gauge of a guessed range misleads; a Readout or a Light takes any. More classification can come with the widget redesign.

### Editing and undo

Changes show on the canvas as they're made. A pick or a toggle is one undo step; typing in a field becomes one step when the field is left, not one per keystroke.

### On a phone

The sheet's content scrolls, so everything is reachable while it's half-open; half-open only keeps the canvas in view to stay oriented, like a map app's sheet. There is no separate set of essentials. The sheet never fully closes: it peeks with its handle and the widget's name (or "Page"), so the page's properties are always within reach and closing it never deselects (0008). The sheet's header names the widget, peeking or open, so in a sheet the panel doesn't repeat it: its first row holds only Duplicate and Remove, as buttons with an icon and text sharing the row evenly, and it scrolls away with the rest of the panel. In a sidebar they're icon buttons beside the widget's name. In a sidebar, the panel shows the widget's name (or "Page") itself. Choosing a type, data or action stacks a modal sheet on it, which starts with Back.

### Nothing jumps

The panel avoids layout shifts: a message never appears or disappears below a field. A temporary state shows inside the control instead ("Not connected" in an empty data row), a value that can't be right can't be entered (while both levels of a side are on, they limit each other, so it always warns before it turns critical; switching one on moves its value to the right side of the other), and an emptied page name comes back on leaving the field. Help text sits in toggletips (0022), so it never shifts anything either. An alert level's field is always there, greyed out while it's off.

## Open questions

- **Hold for _n_ ms** (0010) is **left out of the beta**. On the display it would still be a single tap (the bridge holds the game's key), so it doesn't make a button do double duty, and real MFDs never ask the pilot to hold. Revisit once the bridge is connected to the game: if an allowlisted action needs a hold, add the field; if none does, drop it from 0010.
- **Slots whose number the player sets.** A manifest declares a fixed set of inputs today. A widget such as a segmented circle, whose segments the player chooses, needs slots that come and go with an option; how a manifest declares them, and what happens to a slot's binding when the count goes down, is to be decided with that widget.

## Why

- Generating the panel from manifests keeps it working for widgets nobody has designed yet.
- Tabs keep each part short: the widget, each signal and the action no longer stack into one column, and a slot's settings get the whole panel. A tab per slot was chosen over one Data tab with a row per slot, which kept every slot in view but nested a slot's fields a level deeper.
- Choosing the type first allows widgets that take several signals, and keeps the library to one simple list of widget types.
- Thresholds on the binding give the most freedom; working out the state outside the widget keeps that freedom from costing every new widget its own threshold logic.

## Consequences

- `BindingSchema` gains optional thresholds (`low` and `high`, each with `warning` and `critical`, each `{ on, value }`); signal definitions gain default thresholds, as plain numbers, all on; `ResolvedInput` gains `state` and the thresholds that are on (`activeThresholds`), so widgets never see a level that's off.
- Bar's `warningBelow` and `criticalBelow` options, stored as fractions of the range, are replaced by its binding's thresholds.
- `OptionSpec` gains a choice type (`choice`, a `SegmentedControl`), first for the Bar's Orientation (0018, 2026-11-30); a choice equal to its default isn't stored. Options can carry a description, shown in a toggletip by their label.
- Light accepts number signals: off when normal, amber (`warning`) at its warning threshold, red (`critical`) at critical. On an on/off signal it lights in `primary`; its "colour when lit" option goes.
