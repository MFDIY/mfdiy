---
paths:
  - 'apps/app/**/*.{ts,tsx}'
  - 'packages/{builder,ui}/**/*.{ts,tsx}'
  - 'site/**/*.{ts,tsx}'
---

# Layout

- **Layout components size things; UI components fill what they're given.** A field, button, list or
  panel never sets its own width or flex share, pads itself or scrolls itself; it touches the edges of
  its container and adapts through container queries. Whatever places it decides its size, padding and
  scrolling: a `Box` inside `Columns`, `Stack`, `ScrollContainer`, `PanelLayout`'s sidebars, `Sheet`,
  the page. Bonsai's `Columns` assumes its children are such layout `Box`es.
- A part that must stay in view while its container scrolls (a search field) is `position: sticky`, on
  `backgroundColor='inherit'`.
- A scroll area shows hairlines only where something stays put next to it, such as a sheet's header
  (`docs/knowledge/design/controls.md`). Where nothing does (a sidebar, a menu, a page under a header that draws its own line),
  `ScrollContainer` takes `hideEdges`; otherwise its edge doubles the border beside it.
- `body` is the root container, so container queries also work in popups (rendered at the end of the
  page) and in parts that span the page. Something that spans the page and has a popup (the builder's
  header) isn't a container itself, so it and its popup answer to the same width.
