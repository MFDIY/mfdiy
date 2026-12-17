---
code:
  - packages/builder/src/profileEditor/
  - packages/builder/src/header/EditorHeader.tsx
  - packages/builder/src/keys.ts
  - apps/app/src/editor/
  - site/src/editor/
decisions:
  - ADR-0026
  - ADR-0027
---

# The profile editor

Where a player builds a profile: a header over a canvas, with the widget library and the properties panel beside it or in sheets ([Panels and sheets](panels-and-sheets.md)). It's one component, `ProfileEditor` (`Builder/ProfileEditor` in Storybook), hosted by the app and by the landing page's trial at mfdiy.app/try.

## How it works

### One editor, wherever it's hosted

`ProfileEditor` holds everything between the header and the canvas
([ADR-0027](../../adrs/ADR-0027-write-the-profile-editor-once-for-every-page-that-hosts-it.md)): the
header, pages, [shared subgrids](shared-subgrids.md), copy and paste, the player's theme choices
([ADR-0012](../../adrs/ADR-0012-keep-players-theme-choices-in-their-library-on-the-bridge.md)) and undo.

A host brings only what's its own:

- **The profile, where it goes, and where the exit leads.** The app saves on the bridge, with its conflicts, Save as new and
  the question before leaving unsaved. The trial saves nothing, so it has no Save.
- **What the widgets show:** live telemetry, or the landing page's scripted flight.

- **The undo history and the page shown**, which a host keeps, so the app can tell what's unsaved.

Add editor features to `ProfileEditor`, never to a host, so the trial can't drift from the app. The
landing page's played demo shows one page without the header, so it uses the page editor alone.

### The header

One row exactly a control high, edge to edge, over a hairline across the whole screen. From the left:

- the **MFDIY logomark** in the accent of the page shown, the one coloured part of the chrome
  ([The brand](../design/brand.md)), then a full-height divider;
- the **page tabs**, ending in **"+"**;
- **undo** and **redo**, **Save**, the **menu (☰)** and the **exit (×)**, side by side with no gaps.

The header doesn't show the profile's name; the canvas's label does. The header always spans the page, so it and its
menu answer to the page's width together (the `layout` rule).

**☰** holds every other profile action, the host's own included, each with its keys shown.

**On a phone** the logomark gives way first, and undo and redo move to the top of ☰, so the tabs have
the row. Save stays beside ☰, so pending changes always show. Tabs that don't fit go behind one icon
button whose tooltip says how many, rather than a "+N" label, so the row fits the narrowest phone.

### Pages

- **Page tabs are navigation**, tabs that grow with the pages, not a segmented control. They have no
  menu of their own: renaming, duplicating and deleting a page are in the page's properties
  ([The properties panel](properties-panel.md)).
- **"+"** adds an empty page at the end, with a new page's grid ([Shapes and grids](shapes-and-grids.md)),
  and shows it.
- Tabs mark pages that have overlap with a shared subgrid, and pages no page button shows, their tooltip
  saying so ([Shared subgrids](shared-subgrids.md)).

### Save

Save is a plain button that **shows the save status itself**, on every screen: the accent while there
are changes to save, quiet and greyed out when there are none. No status text sits beside it, as text of
changing length shifts the buttons around it. A failed save says why in a toast that stays until
dismissed; a profile changed on another device is explained when Save is pressed. Why profiles are saved
only when the player says is [ADR-0041](../../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md).

### Undo and redo

- Undo and redo in the header, or the usual keys, as in the theme editor. In a text field they undo the
  typing instead.
- Undo **reaches past a save**, and shows the page it changed.
- A pick or a toggle is one step; typing in a field becomes one step when the field is left, not one
  per keystroke.
- Because undo reaches everything, destructive actions don't ask first: deleting a page happens at once
  and shows a toast with **Undo**.

### Leaving the editor

The editor opens from a profile's **Edit** button on the page being shown, at the profile's own address
([ADR-0026](../../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)). The
**exit (×)** at the far right, named after where it goes ("Back to Fighter"), shows the profile again on
the page being edited. There's no preview mode: the profile itself shows the MFD with live data, exactly
as it renders.

**Leaving with unsaved changes asks first**: **Save** and leave, **Discard** and leave, or **Keep
editing**. Changes aren't kept outside the editor. The browser still warns before a refresh or closing
the tab with unsaved changes.

## On trial

- **The one-row header on phones**, the exit's place at the far right and ☰ as the menu's icon:
  confirmed by using the editor on a phone and a desktop.

## Open

- **A split Save button** (`[Save|▾]`), postponed: when it comes, quiet buttons in one frame whose border and dividers react together, not a component of its own.
