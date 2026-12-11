# ADR-0041: Keep profiles in one library on the bridge, saved only when the player says

Date: 2026-12-11
Knowledge: [Saving profiles](../knowledge/app/saving-profiles.md)

## Status

Accepted

## Context

A player builds a profile on one device, usually a PC or a tablet, and shows it on another, often a
phone or a tablet beside the game; several devices may show the same profile at once, and more than one
may edit. Where profiles are kept decides whether they reach every device, and how saving works decides
what happens when two devices change one profile, or one is changed by a slip.

### Approach 1: Each browser keeps its own

Save profiles in the browser's storage. No server work, but a profile built on the PC must be exported
and imported to reach the tablet, and is lost when the browser's data is cleared.

### Approach 2: On the bridge, saved as they change

Keep profiles on the bridge, which every device already talks to, and save every change at once.
Every device sees the same profiles, but a tap on the wrong device changes a profile another is flying
with, and every half-made change reaches every display.

### Approach 3: On the bridge, saved when the player says

Keep profiles on the bridge, one file each, sent over the same WebSocket as telemetry. Changes stay in
the editor until the player saves. Every saved profile has a revision, and a change made to an older
revision is refused.

## Decision

Approach 3. Every device shares one library, and nothing changes a profile until the player says so;
with explicit saving, refusing a stale change can only cost work if the player then discards it.

- Displays show the saved version, and follow every save at once. Save as new keeps the original.
- An editor with no unsaved changes follows other devices' saves; one with unsaved changes keeps them,
  and when Save meets a newer revision, offers to save them as new, discard them or keep editing.
- A profile never holds a theme; the player's choices of theme are kept beside it
  ([ADR-0012](ADR-0012-keep-players-theme-choices-in-their-library-on-the-bridge.md)). The player's
  own themes are kept and saved the same way.
- The address decides which profile a device shows; there's no switcher on the MFD.

**Exceptions:**

- Syncing between bridges, or to an online account: not now.

## Consequences

**Benefits**

- A profile built anywhere shows everywhere, and survives clearing a browser.
- A slip on one device never changes what another is flying with.
- Two devices editing one profile can't overwrite each other unseen.

**Disadvantages**

- Editing and saving need the bridge running. _Mitigation:_ a display that loses it keeps showing the
  last saved version, and reconnects by itself.
- The bridge now writes and deletes files on request. _Mitigation:_ it takes connections only from its
  own pages ([ADR-0042](ADR-0042-accept-websockets-only-from-the-bridge-s-own-pages-at-a.md)), names
  every file itself, and skips files it can't read, leaving them alone.
- Work can be lost if the player forgets to save. _Mitigation:_ leaving with unsaved changes asks
  first, and Save shows whether there's anything to save.
