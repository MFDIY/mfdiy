# ADR-0028: Generate the properties panel from the widget's manifest

Date: 2026-12-11
Knowledge: [The properties panel](../knowledge/builder/properties-panel.md), [Connecting data and alerts](../knowledge/builder/connecting-data.md)

## Status

Accepted

## Context

Every widget is set up in the properties panel: its label and options, what it shows, and what it does
when pressed. Widget types differ: a Label has no data, a Bar has ends and an orientation, a future
segmented circle may take many signals. The usual way is a settings form written for each type.

Nobody can predict which widgets will exist. New types come with each redesign, more will come from
other games, and the widgets in use today are being redesigned one at a time. A form per widget would
have to be written, kept in step and tested for every type, and a widget without one couldn't be set up
at all.

Each widget already has a manifest, its description in data: its options with their kinds and defaults,
its inputs (slots) and the signal kinds each accepts, its sizes, and whether it can take an action.

### Approach 1: A form per widget

Each widget type ships its own properties component. Free to lay out each widget's settings as it
likes, but every new widget needs one, they drift apart in how they work, and the panel's behaviour
(undo, nothing jumping, sheets on phones) is repeated in each.

### Approach 2: Generated from the manifest

The panel reads the manifest: a Widget tab with the label, type, options and place; a tab per slot; an
Action tab if the widget can take one. Each option's kind picks its control.

## Decision

Approach 2. It keeps the panel working for widgets nobody has designed yet, and every widget is set up
the same way. A new kind of setting is added once, as an option kind in the manifest's `OptionSpec`,
and every widget can use it.

**Exceptions:**

- Slots whose number the player sets (a segmented circle's segments) aren't declared by manifests yet;
  how they are is decided with the first such widget.

## Consequences

**Benefits**

- A new widget type can be set up as soon as its manifest exists.
- The panel's behaviour (tabs, undo steps, nothing jumping, sheets) is built once.
- Players find the same settings in the same place on every widget.

**Disadvantages**

- A widget can't have a settings layout of its own. _Mitigation:_ options can carry a description,
  shown in a toggletip, and a new option kind can be added to `OptionSpec` when a widget needs one.
- The manifest must describe everything the panel needs. _Mitigation:_ manifests are typed, and the
  panel's stories cover each widget type.
