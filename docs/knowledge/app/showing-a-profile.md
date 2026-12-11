---
code:
  - apps/app/src/routes/profile.tsx
  - apps/app/src/mfd/
  - packages/builder/src/header/AppHeader.tsx
decisions:
  - ADR-0022
  - ADR-0023
  - ADR-0026
  - ADR-0021
---

# Showing a profile

What a player sees when they open a profile: the MFD, working, with live data, under a thin header, or
fullscreen with nothing else on the screen. Editing happens at the same address
([The profile editor](../builder/profile-editor.md)). The route is `apps/app/src/routes/profile.tsx`; the
MFD is drawn by `MfdRenderer` in `apps/app/src/mfd`.

## How it works

### One address per profile

A profile lives at `/profile/<id>`, with the page shown in `?page=` (a theme has one too, `/theme/<id>`)
([ADR-0026](../../adrs/ADR-0026-show-and-edit-a-profile-at-one-address-with-one-editor.md)). Opening it
shows the profile, working. **Editing is a mode of the same address**, not an address of its own, so a
refresh or a bookmark shows the profile.

### The header strip

The app has one header strip throughout, the same one-row strip over a hairline as the editor's header.
On a profile (`AppHeader`) it holds only:

- the **logomark** on the left, which leads to the home page;
- **Edit** (a pencil) and **Fullscreen** icon buttons on the right;
- once the screen is engaged, whether it stays on ("Screen stays on" or "Screen may turn off"), in a
  toggletip.

Until a tap engages it, the MFD waits behind a screen asking for one (`EngageScreen`), which keeps the
screen on ([Keeping the screen on](keeping-the-screen-on.md)).

On the home page the strip holds the logomark, then the **Profiles** and **Themes** tabs behind a
divider, as the editor's page tabs are, and **Connect a device**. Outside fullscreen, the header takes a row from the screen, and the MFD is fitted
under it.

### Fullscreen

**Fullscreen is the browser's own** (the Fullscreen API, `fullscreen.ts`): it hides the header, so only
the MFD is on the screen. It's left the way the device leaves fullscreen (Esc on a desktop, the back
gesture on Android, the system's own control on an iPad), and the header comes back. Where a browser
can't go fullscreen (Safari on an iPhone), the button isn't shown.

### Edit

**Edit opens the full editor** on the page being shown; leaving the editor shows the profile again, on
the page that was being edited. There's one editor: no lighter edit mode on the MFD itself, as the
builder works on the phone or tablet showing it
([ADR-0021](../../adrs/ADR-0021-make-the-builder-work-on-phones-and-tablets-as-well-as.md)). Entering the
editor is always a deliberate control, never a gesture on the MFD. The MFD always shows the saved
version of a profile.

### Nothing else is chrome

There's no lock, no corner handle, and no Edit or Fullscreen widget: each is a way to get stuck, or one
more thing to learn, and every device already knows how to leave fullscreen. Switching pages is part of
the MFD, placed by its author, usually in a [shared subgrid](../builder/shared-subgrids.md); the MFD adds
no tabs of its own.

### Fitting the screen

An MFD page always fills its space exactly and never scrolls
([ADR-0022](../../adrs/ADR-0022-fit-every-mfd-page-to-its-screen-and-page-what-doesn-t-fit.md)). It owns
every touch gesture (`touch-action: none`, `overscroll-behavior: none`), so presses never compete with
scrolling, pull-to-refresh or the browser's back swipe.

- **Keep shape** (the default): the page as large as fits, centred, with bars in the theme's background
  (`ScreenShape`) ([ADR-0023](../../adrs/ADR-0023-give-a-profile-the-shape-of-its-screen.md)).
- **Stretch**: the page fills the whole space; cells become rectangles on a screen of another shape, and
  widgets cope through container queries.

A widget with more content than fits, such as a list, pages through it with previous and next
controls inside the widget, never by scrolling (issue [#75](https://github.com/MFDIY/mfdiy/issues/75)).
When a page gets crowded, the author adds a page or uses a finer grid.

The display never pans or zooms. Widgets stack as in the editor: later ones on top, shared subgrids above
the page's widgets, and the top one takes the touches ([Shapes and grids](../builder/shapes-and-grids.md)).
