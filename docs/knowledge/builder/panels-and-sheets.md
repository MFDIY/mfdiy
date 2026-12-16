---
code:
  - packages/ui/src/components/PanelLayout/
  - packages/ui/src/components/Sheet/
  - packages/builder/src/palette/
decisions:
  - ADR-0021
---

# Panels and sheets

How the profile editor fits the widget library and the properties panel around the canvas: sidebars where there's room and a mouse or pen, sheets otherwise. Both forms come from `PanelLayout` in `packages/ui` (`Components/PanelLayout` and `Components/Sheet` in Storybook), so each panel is written once.

## How it works

### Wide screens: sidebars

- The **widget library** is on the left, **always visible**: widget types to add, searchable.
  **Ctrl/⌘+F** focuses its search, instead of the browser's find; in a text field, a dialog, a menu or a
  list it stays the browser's, as it does with sheets.
- The **properties panel** is on the right, always there, so the canvas doesn't change size with the selection.
- The **canvas** fills the rest, edge to edge, with the page fitted inside it
  ([Panning and zooming](pan-and-zoom.md)).

### Narrow screens: sheets

On a phone, everything but the canvas and the header lives in sheets, **one at a time**, and the canvas
takes almost the whole screen.

- **The properties sheet never fully closes.** Closed, it **peeks** at the bottom with its handle and a title naming what's selected, clear of the phone's swipe-up zone, and the canvas stops above it. Pressing or dragging it up opens it, like a map's sheet.
- **Selecting a widget opens it half-way**; swiping it down, or Escape, lets it peek again without
  deselecting, so the page's properties are always within reach.
- **Tapping an empty cell opens the library in a bottom sheet**, half open so the marked cell stays visible above it. Unlike the properties sheet, it closes fully, as it's only needed after tapping a cell.
- **No on-screen keyboard until asked for:** opening the library or a side task's list in a sheet never
  focuses its search, so the keyboard doesn't cover the list. In a sidebar, a side task's search takes
  the focus.
- A half-open sheet never grows from its content: pushing up only scrolls it, unlike Maps or iOS, so the canvas and its changes stay in view. Opening fully is a deliberate drag on the sheet's header.

A library beside the canvas, or a half-open sheet under it, never covers the cell a widget is being added
to, as a centred palette does.

### Which form: pointer and room

**Pointer type, not only width, decides**: sidebars with a mouse or pen and room for them, sheets otherwise, even on a large tablet. With touch only, a finger moving over a list scrolls it, so dragging a widget out of a sidebar would fight the scrolling. Both panels switch together.

### Side tasks

A side task inside a panel, like choosing a widget's data, **replaces a sidebar's contents**. On a sheet
it opens as a **modal sheet stacked on top**, at the height the sheet under it rests at; a panel's code
doesn't depend on which (`PanelTask`). Either way it offers Back, and closes by choosing something in it,
Back, or, as a sheet, swiping it down.

- Stacked on a fully open sheet, it opens fully too.
- The sheets under it **follow it**, rising just above it as it's dragged, and can't be used until it closes.
- **Closed by a drag**, it leaves the sheet under it half open.
- **One backdrop** darkens the page under the whole stack, never one per sheet.
- Within a panel, Back sits in the search field it belongs to, as one control (`‹ | Search… | ×`), named
  after where it goes ("Back to Fuel").

### Padding and scrolling

What's in a panel touches its edges; the sidebar or sheet pads and scrolls it, so the scrollbar sits at its edge (the `layout` rule). Nothing inside scrolls on its own: a heading scrolls away with the content, and a search field sticks. On a phone, a finger on the content pulls the sheet down once the content is at its top. Sheets may scroll their own content because it's the builder's
interface, not an MFD
([ADR-0022](../../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)).

### Sheets have no buttons of their own

A sheet is only a header and its content: no expand or close buttons, so every row goes to the content. The header is its handle and title, the same whether it peeks or is open, so nothing shifts when it's let go. Flicking and dragging move it between its stops, Escape closes it, and its content closes it where that makes sense (choosing something, Back).

Android's Back gesture closes the top sheet or dialog; Safari may go back a page instead.

Sheets are non-modal, so the canvas stays usable above them, except a stacked side task, which is modal
with a backdrop.

## Open

- With touch only, a widget can't be dragged from the library: issue
  [#78](https://github.com/MFDIY/mfdiy/issues/78).
- Sidebars can't be made narrower or wider: issue [#80](https://github.com/MFDIY/mfdiy/issues/80).
