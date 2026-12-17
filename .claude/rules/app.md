---
paths:
  - 'apps/app/src/**'
  - 'packages/builder/src/connect/**'
  - 'packages/builder/src/header/**'
  - 'packages/instruments/src/screens/**'
---

# The app

The app around the MFD: the home page, showing a profile, keeping the screen on, connecting a device and
saving. A player sets up from the PC before flying, then reads the MFD mid-flight on a phone or tablet
beside them. What's particular to one part is in its doc comment, so read that before changing it; how the
app talks to the bridge is the `protocol` rule, which loads with its stores.

- Keep telemetry and the library in their stores outside React, subscribed per signal (ADR-0035).

## Showing a profile

- Give each profile one address, which names the page shown too, and make editing a mode of that address,
  never an address of its own, so a refresh or a bookmark shows the profile (ADR-0026). The address decides
  what a device shows: never add a way to switch profiles on the MFD.
- Add no chrome to the MFD beyond the header: no lock, no corner handle, no Edit or Fullscreen widget, no
  page tabs (ADR-0026). Each is a way to get stuck, or one more thing to learn. Fullscreen is the browser's
  own, left the way the device leaves it, which every device already knows; pages are switched by widgets
  the author places (ADR-0030).
- Keep a profile's header to the logomark, Edit, Fullscreen and whether the screen stays on. Connect a
  device is on the home page only, as devices are set up from the PC before flying (`AppHeader`).
- Enter the editor only by a deliberate control, never a gesture on the MFD, whose touches belong to its
  widgets. There's one editor and no lighter edit mode on the MFD, as the builder works on the device
  showing it (ADR-0021).
- Fit an MFD page to its screen: it never scrolls, pans or zooms (ADR-0022). It owns every touch gesture
  (`routes/profile.tsx`), so a press never competes with scrolling, pull-to-refresh or the browser's back
  swipe.

## Keeping the screen on

- A screen that turns off mid-flight is the worst thing an MFD can do. Keep it on through `KeepAwake`
  from the first tap or key press anywhere in the app (ADR-0038), and keep saying in a profile's header
  whether it stays on, so a player knows when to change the device's own settings.

## Saving

- Never save a profile without the player pressing Save, nor save by yourself on a timer or on leaving: a
  profile shown on one device could be changed by a slip on another (ADR-0041). The player's own themes
  are saved the same way.
- Send every change, a rename and a delete included, with the revision it was made to, so the bridge
  refuses one made to an older revision and newer work from another device is never overwritten or
  deleted unseen (ADR-0041). With explicit saving, a conflict costs work only if the player then discards
  their changes: keep unsaved changes through another device's save, and say so when Save is pressed.
