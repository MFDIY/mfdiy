---
code:
  - apps/app/src/routes/profiles.tsx
  - apps/app/src/documents/
  - apps/app/src/editor/Editor.tsx
  - apps/bridge/src/library.ts
decisions:
  - ADR-0041
  - ADR-0012
---

# Saving profiles

Where a player's profiles are kept, how they're listed, and how saving works when several devices show
and edit them. Profiles live in **one library on the bridge**, shared by every device, and are saved
only when the player says
([ADR-0041](../../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md)). The
player's own themes are kept the same way ([The theme library](../themes/theme-library.md)). A saved MFD
is a "profile" in everything a player reads; code and files say "document".

## How it works

### The Profiles tab

The home page is the library, in two tabs, each an address of its own: **Profiles** (`/`) and
**Themes** (`/themes`). Profiles shows a card per profile, by name, with its number of pages, **Open**
and "…". Over them, a line says whether the bridge is connected, and whether it simulates the game.

- **Open** shows the profile, working ([Showing a profile](showing-a-profile.md)).
- **"…"** offers **Rename**, **Duplicate** and **Delete**. Duplicate asks nothing: the copy appears,
  named after the original. Delete asks first, saying it's gone for every device and can't be brought
  back, and deletes only the version the player saw, so newer work from another device is never
  deleted unseen.
- **New** asks only the screen's shape, then a theme, which can be skipped, and opens the new profile
  in the editor ([Shapes and grids](../builder/shapes-and-grids.md)). It waits for the bridge.

**The address decides** which profile a device shows (`/profile/<id>`, with the page in `?page=`), so
a bookmark or a refresh opens the same one. There's no switcher on the MFD.

### Saving

The editor never saves by itself: a profile shown on one device could be changed by a slip on another.
Changes stay in the editor until **Save** ([The profile editor](../builder/profile-editor.md#save)), and
every device showing the profile follows each save at once.

- **Save as new** continues in a copy, leaving the original as last saved.
- **Leaving with unsaved changes** (by the exit, the browser's back or another address) asks: **Save**,
  **Discard** or **Keep editing**. Closing the tab gets the browser's own warning.
- **Undoing every change** leaves nothing to save, and saving keeps the undo history.
- **A save that fails** for another reason (not connected, the library full) says why in a toast that
  stays until dismissed, and keeps the changes.

### Revisions and conflicts

Every save makes a new revision, and the bridge **refuses** a save, rename or delete made to an older
one. With explicit saving, that can only cost work if the player then throws their changes away.

- **An editor with nothing unsaved** follows what other devices save, without a word.
- **One with unsaved changes keeps them.** When Save is pressed and the profile has changed on another
  device, or been deleted, it says so, says the changes are still there, and offers **Save as new**,
  **Discard mine** (unless deleted) or **Keep editing**.

### On the bridge

Each profile is a file of its own in [the bridge's folder](../bridge/running-the-bridge.md#its-folder),
with the player's choice of themes for its pages; a profile never holds a theme itself
([ADR-0012](../../adrs/ADR-0012-keep-players-theme-choices-in-their-library-on-the-bridge.md)).

- **A save is whole or not at all**, even if the PC stops halfway.
- **A file the bridge can't read** (damaged, or not a profile) is skipped and left alone, never
  deleted or overwritten. One saved by an older version is brought up to date as it loads.
- **A new library starts with the game's starter profiles**, once: deleting them doesn't bring them
  back.

### When the bridge is gone

Saving needs the bridge. A device that loses it keeps showing the last saved profile, and picks up
again by itself ([The protocol](../bridge/protocol.md#losing-the-connection)).

## Open

- Nothing on a profile's MFD says the bridge is gone, beyond its buttons showing they can't be pressed
  (issue [#164](https://github.com/MFDIY/mfdiy/issues/164)).
