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

Where a player builds a profile: a header over a canvas, with the widget library and the properties
panel beside it or in sheets. It's one component, `ProfileEditor` in
`packages/builder/src/profileEditor` (`Builder/ProfileEditor` in Storybook), hosted by the app and by
the landing page's trial at mfdiy.app/try. How the panels sit around the canvas is in
[Panels and sheets](panels-and-sheets.md); the canvas itself in [Shapes and grids](shapes-and-grids.md),
[Adding and arranging widgets](arranging-widgets.md) and [Panning and zooming](pan-and-zoom.md).

## How it works

### One editor, wherever it's hosted

`ProfileEditor` holds everything between the header and the canvas
([ADR-0027](../../adrs/ADR-0027-write-the-profile-editor-once-for-every-page-that-hosts-it.md)): the
header, adding, duplicating and deleting pages, entering [shared subgrids](shared-subgrids.md), copy and
paste, the player's theme choices ([Choosing a theme](../themes/choosing-a-theme.md)) and undo.

A host brings only what's its own:

- **The document and where it goes.** The app's `Editor` (`apps/app/src/editor`) saves on the bridge,
  with its conflicts, Save as new in ☰ (`menu`) and the question before leaving unsaved. The trial's
  `TryEditor` (`site/src/editor`) saves nothing, so it has no Save (`onSave` is optional).
- **What the widgets show:** live telemetry, or the landing page's scripted flight.
- **Where the exit leads.**
- **The undo history and the page shown.** `ProfileEditor` changes them through `onHistoryChange`
  (taking an update as `setState` does) and `onPageChange`, so the app can keep the saved version on
  the history beside the steps (`documents/edit.ts`). The history is also `@mfdiy/builder/profileHistory`,
  without styles, so a host's unit tests can use it.

Add editor features to `ProfileEditor`, never to a host, so the trial can't drift from the app. The
landing page's played demo stays on `PageEditor`: it shows one page and no header.

### The header

One row exactly a control high, edge to edge, over a hairline across the whole screen
(`EditorHeader`). From the left:

- the **MFDIY logomark** in the accent of the page shown, the one coloured part of the chrome
  ([The brand](../design/brand.md)), padded as part of the mark, then a full-height divider;
- the **page tabs**, a `Tabs` component ending in **"+"**;
- **undo** and **redo**, **Save**, the **menu (☰)** and the **exit (×)**, side by side with no gaps,
  and padding only after the exit on a desktop.

The profile's name isn't shown; the library shows it. The header always spans the page, so it and its
menu answer to the page's width together (the `layout` rule).

**☰** holds every other profile action: Copy and Paste ([Adding and arranging widgets](arranging-widgets.md)),
Zoom in, Zoom out and Zoom to fit ([Panning and zooming](pan-and-zoom.md)), each with its keys shown,
and the host's own items, such as Save as new. Removing a widget is in its properties
([The properties panel](properties-panel.md)).

**On a phone** the logomark gives way first, and undo and redo move to the top of ☰, above a
separator, so the tabs have the row. Save stays beside ☰, so pending changes always show. Tabs that don't fit go
behind one icon button (`list_arrow`) whose tooltip says how many, rather than a "+N" label, so the row
fits a 320 px screen.

### Pages

- **Page tabs are navigation**, a `Tabs` component that grows with the pages, not a segmented control.
  They have no menu of their own: renaming, duplicating and deleting a page are in the page's
  properties ([The properties panel](properties-panel.md)).
- **"+"** adds an empty page at the end, named "Page _n_", with a new page's grid
  ([Shapes and grids](shapes-and-grids.md)), and shows it.
- Tabs mark pages that have overlap with a shared subgrid, and pages no page button shows (their
  tooltip says so) ([Shared subgrids](shared-subgrids.md)).

### Save

Save is a plain button that **shows the save status itself**, on every screen: the accent while there
are changes to save, a quiet greyed-out button when there are none. No status text sits beside it, as
text of changing length shifts the buttons around it. A failed save says why in a toast that stays
until dismissed; a profile changed on another device is explained when Save is pressed. How profiles
are saved is [Saving profiles](../app/saving-profiles.md).

### Undo and redo

- Undo and redo in the header, or **Ctrl/⌘+Z** and **Shift+Ctrl/⌘+Z** (Ctrl+Y too where the modifier
  is Ctrl), as in the theme editor (`undoShortcut` in `keys.ts`). In a text field they undo the typing
  instead.
- Undo **reaches past a save**, and shows the page it changed (`changedPageId`).
- What one step is: a pick or a toggle is one step; typing in a field becomes one step when the field
  is left, not one per keystroke.
- Because undo reaches everything, destructive actions don't ask first: deleting a page happens at once
  and shows a toast with **Undo**.

### Leaving the editor

The editor opens from a profile's **Edit** button on the page being shown
([Showing a profile](../app/showing-a-profile.md)), at the profile's own address
([ADR-0026](../../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)). The
**exit (×)** at the far right, named after where it goes ("Back to Fighter"), shows the profile again
on the page being edited. There's no preview mode: the profile itself shows the MFD with live data,
exactly as it renders.

**Leaving with unsaved changes asks first**, in a dialog: **Save** and leave, **Discard** (destructive:
throws away everything since the last save) and leave, or **Keep editing**. Changes aren't kept outside
the editor. The browser still warns before a refresh or closing the tab with unsaved changes.

## On trial

- **The one-row header on phones**, the exit's place at the far right and ☰ as the menu's icon:
  confirmed by using the editor on a phone and a desktop.

## Open

- **A split Save button** (`[Save|▾]`) is postponed. When it comes, it's a group of quiet Buttons and
  IconButtons in one frame whose border and dividers react to hover, focus and press together, rather
  than a component of its own.
