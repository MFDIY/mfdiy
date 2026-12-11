---
code:
  - site/src/editor/
  - site/try/index.html
decisions:
  - ADR-0027
  - ADR-0037
---

# The played editor

The landing page's Build it without code shows the real profile editor, not a mock-up or a video,
building a page by itself; then a visitor can try it at `/try/`. It's the same editor the app hosts
([The profile editor](../builder/profile-editor.md),
[ADR-0027](../../adrs/ADR-0027-write-the-profile-editor-once-for-every-page-that-hosts-it.md)). It starts
at `site/src/editor/PlayedEditor.tsx`.

## How it works

### Playing once

The editor loads only as its section nears the view, so it never slows the hero. Where the editor
would dock its panels as sidebars, it plays its script once, from when it's mostly in view, in
Cherenkov. It never takes the visitor's input, so the page scrolls past it as if it were a picture.

A pretend pointer sends the editor the events a mouse would, so the editor does the work itself: its
library's drag and drop, its corners, its fields, its theme picker. It rests on each control before
pressing it, so the eye can follow, and leaves each change in the properties to be seen.

The script rebuilds the hero's Flight page from three widgets like the hero's, a little at a time: each dragged from the library, resized by its corner, set up on the Widget tab and connected by
searching for its signal. On the way, G-force is moved onto Speed, so the editor marks the overlap, and
Speed moves clear. Last, the profile's theme changes to Phosphor CRT, and the canvas and the library's
previews wear it.

### Guards for a page that scrolls

- **The script waits for the visitor**: while the editor is out of view, the pointer rests before
  heading for the next control, and its flight stops ([Resting out of view](landing-page.md#resting-out-of-view)).
- **The page stays where the visitor has it**: after each press, the page is held for a moment, as a
  select's list focuses and scrolls itself into view, and would pull the page back to the editor. Any
  scroll by the visitor lets go at once. The pointer never scrolls the page itself.
- **A visitor's own pointer never joins the pretend one's drags.**

### Try it yourself

When the script ends, a blurred backdrop fades in over the editor, with one button, Try it yourself, in
the accent of the theme shown. Nothing plays with reduced motion: the editor shows the finished page in
Phosphor CRT, under the same button. Where the editor would open sheets (phones, tablets without a
mouse, narrow windows), the canvas alone shows it, without panels.

### `/try/`

The editor full screen, on the hero's profile: both pages in their landscape layouts, and the shared
subgrid of keys, so editing the subgrid changes both. It wears Cherenkov until the visitor picks
another theme. Its header is the real one: page tabs, undo and redo, and copy, paste and zoom in ☰.
**Nothing is saved, so there's no Save.** The page keys follow pages renamed or added. The exit goes
back to the landing page, where the visitor left it.
