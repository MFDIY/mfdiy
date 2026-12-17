---
code:
  - packages/builder/src/properties/
decisions:
  - ADR-0028
---

# The properties panel

Where a player sets up whatever is selected: a widget, or with nothing selected the page, or the profile
from the canvas's label. It starts at `packages/builder/src/properties` (`Builder/PropertiesPanel` in
Storybook), as a sidebar or a sheet ([Panels and sheets](panels-and-sheets.md)). A slot's tab, where a
widget's data and alerts are set, has a page of its own: [Connecting data and alerts](connecting-data.md).

## How it works

### Generated from the manifest

A widget's panel is generated from its manifest, never written per widget
([ADR-0028](../../adrs/ADR-0028-generate-the-properties-panel-from-the-widget-s-manifest.md)), so it
works for widgets nobody has designed yet: the manifest's options, inputs (slots) and whether it takes an
action decide every field and tab. Each option gets a control that suits its type: a number field, a
switch, and a choice of a few as a segmented control, not a text field. An option's description shows in
a toggletip by its label.

### A widget: header and tabs

- **Header:** the widget's name, with **Duplicate** and **Remove** beside it, next to what they act on.
- **Tabs** under the header, sticking while the fields scroll, so the panel is never one long column:
  **Widget**, then **one tab per slot**, then **Action**, each only where the widget needs it. Tabs that
  don't fit go into the tabs' menu, marks and all.
- **Widget** is the widget as a thing on the page: its **Label** first (empty means the signal's or
  action's name, shown as its placeholder), **Type** `›`, the manifest's other options, and last
  **Place**: column, row, width and height as number fields, the way to edit without dragging
  ([Adding and arranging widgets](arranging-widgets.md)).
- **A slot's tab** holds everything about one input ([Connecting data and alerts](connecting-data.md)).
- **Action** `›` is a single field, as a widget takes at most one action
  ([ADR-0040](../../adrs/ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md)), and always optional.

Rows marked `›` open a **side task**, a searchable list of the types, signals or actions that suit,
which replaces the panel's contents and offers Back ([Panels and sheets](panels-and-sheets.md)).

**The open tab stays open** from one widget to the next, also on another page, so the same setting can be
gone through on several widgets in a row; a widget without that tab, or just added, opens on Widget.

**Groups and single fields.** Several fields about one subject sit in a titled group (Place; the page's
Grid); a single field labelled by its own name stands alone (Action, the page's Name). The groups' frames
separate them, with no divider lines.

### Swapping the type

**Type** `›` swaps a widget for another type, keeping as much as it can: the label always, each binding
the new type can take, and the action if it takes one. When a swap would drop anything, a dialog first
says what and asks to confirm. One undo brings it all back.

### Nothing selected: the page

With nothing selected, the panel shows the page's properties: its **Name** and its **Grid** (columns ×
rows; [Shapes and grids](shapes-and-grids.md)), so it never sits empty and the canvas doesn't change size
with the selection.

- **Rename** by typing in the Name field; an emptied name comes back on leaving it.
- **Duplicate** and **Delete** sit in the header, as a widget's do. Duplicate adds a copy right after the
  page, shows it, and selects its name, ready to rename.
- **Delete** happens at once and shows a toast with **Undo**, as undo reaches past a save
  ([The profile editor](profile-editor.md)). A profile always has a page, so Delete is greyed out on the
  last one.
- The page's theme is chosen here too ([ADR-0012](../../adrs/ADR-0012-keep-players-theme-choices-in-their-library-on-the-bridge.md)), and a page no
  page button leads to shows a warning ([Shared subgrids](shared-subgrids.md)).

The **profile's settings** show when the canvas's label is pressed
([Shapes and grids](shapes-and-grids.md#the-canvass-label-and-the-profiles-settings)). Changes show on
the canvas as they're made, and undo as the profile editor's does.

### On a phone

Everything is reachable while the sheet is half open, as its content scrolls. The sheet's header names
the widget, so the panel's first row holds only **Duplicate** and **Remove**, as buttons with an icon and
text; in a sidebar they're icon buttons beside the name. A side task stacks a modal sheet on it.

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
