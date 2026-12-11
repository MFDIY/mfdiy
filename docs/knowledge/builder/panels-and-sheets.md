---
code:
  - packages/ui/src/components/PanelLayout/
  - packages/ui/src/components/Sheet/
  - packages/builder/src/palette/
decisions:
  - ADR-0021
---

# Panels and sheets

How the profile editor fits the widget library and the properties panel around the canvas: sidebars
where there's room and a mouse or pen, sheets otherwise. Both forms come from one place, `PanelLayout`
in `packages/ui` (`Components/PanelLayout` and `Components/Sheet` in the ui's Storybook), so the library
and the properties are each written once. What's inside the panels is in
[The properties panel](properties-panel.md) and [Adding and arranging widgets](arranging-widgets.md).

## How it works

### Wide screens: sidebars

- The **widget library** is on the left, **always visible**: widget types to add, searchable.
- The **properties panel** is on the right: the selected widget's properties, or the page's when
  nothing is selected. It stays in place when nothing is selected, so the canvas doesn't change size
  with the selection.
- The **canvas** fills the rest, edge to edge, with the page fitted inside it
  ([Panning and zooming](pan-and-zoom.md)).
- Sidebars have a fixed width and pad themselves; the canvas doesn't pad around them.

### Narrow screens: sheets

On a phone, everything but the canvas and the header lives in sheets, **one at a time**, and the canvas
takes almost the whole screen.

- **The properties sheet never fully closes.** Closed, it **peeks** at the bottom: a control's height
  (44 px on touch, above what the phone keeps clear at the bottom) showing its handle and its title
  (the selected widget's name, or "Page", "Shared subgrid" or "Profile"). A 44 px peek keeps the grab area out of the system's swipe-up zone.
  The canvas stops above it. Pressing anywhere on it opens it, or it's dragged up, like a map's sheet.
- **Selecting a widget opens it half-way**; swiping it down, or Escape, lets it peek again without
  deselecting, so the page's properties are always within reach.
- **Tapping an empty cell opens the library in a bottom sheet**, half open so the marked cell stays
  visible above it, and draggable to full height. Unlike the properties sheet, it closes fully, as it's
  only needed after tapping a cell. Selecting a widget swaps it for the properties sheet.
- Opening the library never focuses its search field, so no on-screen keyboard covers the list until
  it's tapped. A side task's list (`PickList`) focuses its search in a sidebar, never in a sheet.
- A half-open sheet never grows from its content: pushing up on the content only scrolls it, unlike
  Maps or iOS, so the canvas stays in view while a widget is edited and changes show on it straight
  away. Opening fully is a deliberate drag on the sheet's header.

A library beside the canvas, or a half-open sheet under it, never covers the cell a widget is being added
to, as a centred palette does.

### Which form: pointer and room

**Pointer type, not only width, decides** (`panelFormFor`): sidebars with a mouse or pen
(`any-pointer: fine`) and a layout at least `SIDEBARS_MIN_WIDTH` wide, sheets otherwise, even on a large
tablet. With touch only, a finger moving over a list scrolls it, so dragging a widget out of a sidebar
would fight the scrolling. Both panels switch together, in that one place. `usePanelForm` tells a part
which form it's in, and `useSheetCover` how much of the screen a half-open sheet covers, so the canvas
can keep the selection in view above it.

### Side tasks

A side task inside a panel, like choosing a widget's data, **replaces a sidebar's contents**. On a sheet
it opens as a **modal sheet stacked on top**, at the height the sheet under it rests at. `PanelTask`
chooses between the two, so a panel's code doesn't depend on its form. Either way it offers Back, and
closes by choosing something in it, Back, or, as a sheet, swiping it down.

- Stacked on a fully open sheet, it opens fully too: the depth only means something while sheets are
  half open.
- The sheets under it **follow it**: they rise just above it, wherever it is and while it's dragged, so
  coming down from full shows the stack, and they can't be used until it closes.
- **Dragged or flicked closed**, it leaves the sheet under it half open, rather than taking it down too.
- **One backdrop** darkens the page under the whole stack, never one per sheet.
- Within a panel, Back sits in the search field it belongs to, as one control (`‹ | Search… | ×`), named
  after where it goes ("Back to Fuel").

### Padding and scrolling

What's in a panel touches its edges; the sidebar or sheet pads it and scrolls it, with the padding
inside the scroll area, so the scrollbar sits at the edge of the screen or sidebar (the `layout` rule).
Nothing inside scrolls on its own: a panel's heading scrolls away with its content, and a search field
stays in view by sticking. On a phone, a finger on the content scrolls it, and pulls the sheet down once
the content is at its top, like a map's sheet. Sheets may scroll their own content because it's the
builder's interface, not an MFD ([ADR-0022](../../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)).

### Sheets have no buttons of their own

A sheet is only a header and its content: no expand or close buttons. The header is its handle with its
title under it in label text, a control's height, the same whether the sheet peeks or is open, so
nothing shifts when it's let go; the content doesn't repeat the title. Flicking and dragging move it
between its stops, Escape closes it, and its content closes it where that makes sense (choosing
something, Back). Its title still names it for assistive technology. Every row the header doesn't take
is given to the content, which matters most on a phone.

On Android, the system Back gesture closes the top sheet or dialog instead of leaving the page (Base UI
answers the browser's close requests, as it does Escape). Browsers without close requests (Safari, as
far as known) may go back a page instead; check before relying on it there.

Sheets are built on Base UI's Drawer: non-modal, so the canvas stays usable above them, except a stacked
side task, which is modal with a backdrop.

## Open

- With touch only, a widget can't be dragged from the library: issue
  [#78](https://github.com/MFDIY/mfdiy/issues/78).
- The library's search can't be reached from the keyboard: issue
  [#79](https://github.com/MFDIY/mfdiy/issues/79).
- Sidebars can't be made narrower or wider: issue [#80](https://github.com/MFDIY/mfdiy/issues/80).
