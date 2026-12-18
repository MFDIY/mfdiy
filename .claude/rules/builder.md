---
paths:
  - 'packages/builder/**'
  - 'apps/app/src/editor/**'
  - 'site/src/editor/**'
  - 'packages/schema/src/{shape,layout,layoutEditing,pageEditing,subgrids,thresholds}.ts'
---

# The builder

The profile editor, where a player builds a profile without writing code, on whatever they have to hand: a
phone, a tablet or a PC. What follows holds across the builder; what's particular to one component is in its
doc comment, so read that before changing it. The theme editor's pages are in `docs/knowledge/themes/`.

- Develop the builder in Storybook first (`npm run dev -w @mfdiy/builder`), independent of the page hosting
  it.
- Add profile editor features to `ProfileEditor` (`packages/builder/src/profileEditor`), never to a host (the
  app's `Editor`, the trial's `TryEditor`), so the trial at mfdiy.app/try can't drift from the app (ADR-0027).
  A host brings only what's its own: the profile and where it's saved, what widgets show, and where the exit
  leads. The landing page's played demo shows one page without the header, so it stays on `PageEditor`.

## Fingers first

- Make every interaction work by touch, mouse and pen alike, on a phone as on a desktop (ADR-0021). Build
  dragging and resizing on Pointer Events in our own code, never the HTML5 drag-and-drop API, which doesn't
  work on touch (ADR-0025).
- Depend on no hover: what a mouse or pen sees while hovering, such as the [+] over an empty cell, a finger
  sees after its tap. Make a press a drag only once it moves, so a tap stays a tap, and size handles for
  fingers on touch screens.
- Give everything a way without dragging (a widget's Place fields; marking a cell, then picking a widget) and
  without a keyboard. An MFD is an input device beside a keyboard, so keys only stand in for buttons: every
  shortcut is also a button, or an item in the header's menu (☰) with its keys shown, as Copy, Paste and the
  zoom are.
- Give one finger to widgets and cells, and two to the page, so the two never compete; around the page, one
  finger pans. No double tap to zoom: every tap on a cell would wait for a possible second one.
- Selecting several widgets at once isn't built. A drag across empty cells pans, so a way to select several
  needs another gesture than dragging a box.

## Pages and the grid

- Show a page in the profile's shape on every device, only zoomed differently (ADR-0023). A canvas that takes
  the shape of whatever room the builder has makes one profile look like different pages on different
  devices.
- Keep sizes and places in cells and shares of the page, never in pixels, so a layout renders on any screen
  (ADR-0021).
- Give a page one layout for every orientation. A profile is made for one screen's shape, stretching covers
  the rest, and nobody turns a mounted MFD mid-flight. Never build orientation variants on the list of
  layouts the profile format still holds.
- Let widgets overlap, always and with no setting, and highlight the cells they share in the overlap colour,
  while dragging and after, so a widget hidden behind another can be found (ADR-0024). Later widgets are on
  top, moving one brings it to the front, and the MFD stacks them the same way, the top one taking the
  touches.

## Adding a widget

- Add a widget where the player chose, never where the builder guesses: where a cell was marked, or where it
  was dropped. There's no automatic placement. The library sits beside the canvas, or in a half-open sheet
  under it, never as a palette centred over the canvas, which covers the cell.
- Add a widget as a type, without data, and let its slots ask for signals afterwards: a widget may take
  several, and the library stays one short list of types.
- With a widget selected, the first tap on an empty cell only lets go of it; the next marks a spot. Both
  happen on release, so a drag across empty cells pans instead. A click or tap off the grid that doesn't move
  lets go of whatever is active, as clicking white space does everywhere.

## Undo instead of questions

- Let undo reach everything, past a save too, showing the page it changed. So nothing destructive asks first:
  deleting a page or a widget happens at once, and a page's delete shows a toast with Undo. The one question
  is leaving with unsaved changes, as changes aren't kept outside the profile editor.
- Make a pick or a toggle one undo step, and typing in a field one step when the field is left, never one per
  keystroke (`merge` in `profileEditor/history.ts`).

## The properties panel

- Generate a widget's properties from its manifest, never write them per widget, so the panel works for
  widgets nobody has designed yet (ADR-0028). Give each option a control that suits its type: a choice of a
  few is a segmented control, never a text field; its description goes in a toggletip by its label.
- Never let the panel shift. A message never appears or disappears below a field: a temporary state shows
  inside its control ("Not connected" in an empty Signal row); a value that can't be right can't be entered,
  rather than being flagged afterwards (an alert level can't pass the other level of its side); help sits in
  toggletips; a field that's off is greyed out, never hidden; Reset is always there, greyed out while nothing
  differs.
- Keep the panel full: with nothing selected it shows the page, so it's never empty and the canvas doesn't
  change size with the selection.
- Keep the open tab, and a slot's open section, from one widget to the next, also on another page, so one
  setting can be gone through on several widgets in a row.
- Put several fields about one subject in a titled group (Place; a page's Grid), and a single field named by
  its own label alone (Action; a page's Name). The groups' frames separate them, with no divider lines.
- A row marked `›` opens a side task, a searchable list that replaces the panel's contents (`PanelTask`). Its
  Back sits in the search field it belongs to, as one control, named after where it goes ("Back to Fuel").

## Panels and sheets

- Dock the library and the properties as sidebars where there's room and a mouse or pen, and show them as
  sheets otherwise, both switching together (`panelFormFor`, which says why the pointer decides).
- On sheets, show one at a time. The properties sheet never closes fully: it peeks with its title, and
  selecting a widget opens it half-way. Tapping an empty cell opens the library half-way, so the marked cell
  stays in view. Opening a sheet never focuses its search, so the on-screen keyboard doesn't cover the list
  until the player asks for it; in a sidebar, a side task's search takes the focus.
- Bring the selected widget, or the marked cell, into view above a half-open sheet, and only if it's hidden.
  With sidebars, the view never moves by itself.
- Sheets aren't modal, so the canvas stays usable above them; only a stacked side task is. Android's Back
  gesture closes the top sheet or dialog; Safari may go back a page instead.

## Shared subgrids

- Keep each widget in one grid, a page or a shared subgrid (ADR-0030): where it sits never changes which, and
  it moves between grids only by Copy and Paste, never by dragging. Outside a shared subgrid a press can only
  mean the subgrid, and inside it only its widgets, so a shared widget and a page's widget on the same cells
  are never confused, which dragging between grids would allow.
- Shared subgrids don't nest: one is pasted into the profile, on every page, never inside another.
- A copy lands exactly where the original was: the same cells on a grid of the same size, otherwise the same
  share of the grid. Whatever is already there shows as overlap.
- Enter a shared subgrid with Edit subgrid or a double tap; leave it with Exit subgrid, Escape or a double tap
  on the cover. A single press on the cover only lets go of the selection, as on empty cells. Switching pages
  stays inside, so the subgrid can be checked against each page's widgets.
- Pages are switched by widgets the author places, usually in a shared subgrid (ADR-0017); the MFD adds no
  tabs of its own. Warn about a page no page button leads to (`unreachablePages`): it's still reachable
  through the profile editor. Starter profiles with more than one page have page buttons in a shared subgrid.

## Panning and zooming

- Never let the canvas scroll, as an MFD page never does (ADR-0022): panning and zooming are an editing aid
  that never changes the layout, and the MFD itself never pans or zooms.
- The canvas's pan and zoom numbers (margin, the 6× limit, the quarter-viewport limit, the wheel rate, the
  fling's decay) were tuned by feel on a desktop and a phone: change them only when a code owner asks
  (`useCanvasView`).

## Alerts

- Keep alerts on each binding, a signal in a slot, never on the signal, so two widgets showing the same
  signal can warn at different levels (ADR-0029). The interface says alerts; the code says thresholds.
- Offer a slot only the signals that suit it: a Bar only signals whose range means something, as a gauge of a
  guessed range misleads (`bounded` on an input, `unbounded` on a signal).
