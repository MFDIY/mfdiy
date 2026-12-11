---
code:
  - packages/builder/src/properties/
decisions:
  - ADR-0028
---

# The properties panel

Where a player sets up whatever is selected: a widget, or with nothing selected the page, or the
profile from the canvas's label. It lives in `packages/builder/src/properties` (`Builder/PropertiesPanel`
in Storybook), as a sidebar or a sheet ([Panels and sheets](panels-and-sheets.md)). A slot's tab, where a
widget's data and alerts are set, has a page of its own: [Connecting data and alerts](connecting-data.md).

## How it works

### Generated from the manifest

A widget's panel is generated from its manifest, never written per widget
([ADR-0028](../../adrs/ADR-0028-generate-the-properties-panel-from-the-widget-s-manifest.md)), so it
works for widgets nobody has designed yet: the manifest's options, inputs (slots) and whether it takes an
action decide every field and tab. Each option gets a control that suits its type (`OptionSpec`): a
number field, a switch, and a choice of a few as a `SegmentedControl`, not a text field. An option can
carry a description, shown in a toggletip by its label. A choice equal to its default isn't stored.

### A widget: header and tabs

- **Header:** the widget's name, with **Duplicate** and **Remove** beside it, next to what they act on.
- **Tabs** under the header, sticking while the tab's fields scroll under them, so the panel is never
  one long column: **Widget**, then **one tab per slot**, then **Action** (`tabs.ts`). A widget has only
  the tabs it needs: a Label has no slots; a widget that can't take an action has no Action tab. Tabs
  that don't fit go into the tabs' menu, marks and all.
- **Widget** is the widget as a thing on the page. The **Label** first: empty means the signal's or
  action's name, shown as its placeholder. Then **Type** `›`, which swaps the widget for another type
  (below), then the other options the manifest declares (a Readout's decimals, a Bar's ends). Last,
  **Place**: column, row, width and height as number fields, the way to edit without dragging
  ([Adding and arranging widgets](arranging-widgets.md)).
- **A slot's tab** holds everything about one input: its signal, alerts, history and steady numbers
  ([Connecting data and alerts](connecting-data.md)).
- **Action** `›` is a single field, as a widget takes at most one action
  ([Pressing a widget](../widgets/pressing.md)). It's always optional: without one, a widget only shows
  its data, or a Label its text.

Rows marked `›` open a **side task** that replaces the panel's contents and offers Back
([Panels and sheets](panels-and-sheets.md)): a searchable list (`PickList`) of the types, signals or
actions that suit.

**Which tab is open.** The open tab stays open from one widget to the next, also on another page, so the
same setting can be gone through on several widgets in a row; a widget without that tab opens on Widget.
A widget just added from the library opens on Widget.

**Groups and single fields.** A titled set of several fields about one subject is a `Group` (Place; on
the page, Grid). A single field labelled by its own name stands alone (Action, the page's Name). The
groups' frames separate them, so there are no divider lines between them.

### Swapping the type

**Type** `›` swaps a widget for another type, keeping as much as it can (`swapType`): the label always;
each binding if the new type has an input of the same name that accepts the signal; the action if the
new type takes one. When a swap would drop anything, a dialog first says what would be lost and asks to
confirm. One undo brings it all back.

### Nothing selected: the page

With nothing selected, the panel shows the page's properties (`PageProperties`): its **Name** and its
**Grid** (columns × rows; [Shapes and grids](shapes-and-grids.md)). The panel never sits empty, and the
canvas doesn't change size with the selection.

- **Rename** by typing in the Name field; there's no separate action. An emptied name comes back on
  leaving the field.
- **Duplicate** and **Delete** sit in the header, as a widget's do. Duplicate adds a copy right after
  the page, named "_Name_ (clone)", shows it, and focuses its Name field with the name selected, ready to
  rename.
- **Delete** happens at once and shows a toast with **Undo**; no dialog asks first, as undo reaches past
  a save ([The profile editor](profile-editor.md)). A profile always has a page, so Delete is greyed out
  on the last one.
- The page's theme is chosen here too ([Choosing a theme](../themes/choosing-a-theme.md)).
- A page no page button leads to shows a warning ([Shared subgrids](shared-subgrids.md)).

### The profile, from the canvas's label

Pressing the label above the page shows the **profile's settings** instead (`ProfileProperties`): its
name, its shape (typed, picked or taken from this screen, `ShapeField`), **Other screens** (Keep shape
or Stretch) and its theme. Selecting a widget or tapping an empty cell lets go of it, as of a selection.
See [Shapes and grids](shapes-and-grids.md).

### Editing and undo

Changes show on the canvas as they're made. A pick or a toggle is one undo step; typing in a field
becomes one step when the field is left, not one per keystroke.

### On a phone

The sheet's content scrolls, so everything is reachable while it's half open; half open only keeps the
canvas in view. There's no separate set of essentials. The sheet's header names the widget, peeking or
open, so in a sheet the panel doesn't repeat it: its first row holds only **Duplicate** and **Remove**,
as buttons with an icon and text sharing the row evenly, and it scrolls away with the rest of the panel.
In a sidebar they're icon buttons beside the widget's name, and the panel shows the widget's name (or
"Page") itself. Choosing a type, data or action stacks a modal sheet on it, which starts with Back.

### Nothing jumps

The panel avoids layout shifts: a message never appears or disappears below a field.

- A temporary state shows inside the control ("Not connected" in an empty signal row).
- A value that can't be right can't be entered, rather than being flagged afterwards (an alert level
  can't pass the other level of its side, [Connecting data and alerts](connecting-data.md)).
- Help text sits in toggletips ([Controls](../design/controls.md)).
- A field that's off is greyed out, never hidden.

## On trial

- **The panel's looks** are first-pass, to be worked out with a code owner, side by side
  (`compare-looks`).
