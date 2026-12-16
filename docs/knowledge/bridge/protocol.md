---
code:
  - packages/schema/src/protocol.ts
  - apps/bridge/src/hub.ts
  - apps/app/src/telemetry/
  - apps/app/src/documents/DocumentStore.ts
decisions:
  - ADR-0035
  - ADR-0036
---

# The protocol

What the bridge and the app say to each other over the WebSocket. The messages and their schemas are
in `packages/schema/src/protocol.ts`.

## How it works

### One schema, checked at both ends

Every message has a Valibot schema, and both ends check every message they receive against it before
acting on it (the `schema` rule). What doesn't fit is dropped or refused, never half-used.

### One version, refused when it differs

Any change one end wouldn't understand bumps `PROTOCOL_VERSION`. The app checks it on connecting, and
stops, asking the player to update MFDIY on the home page, rather than guess at a bridge it doesn't
understand. As the bridge serves the
app it was built with, the two differ only when a device keeps an old page open across an update.

### Only what changed

On connecting, a device gets everything it needs at once: the game's signals and actions, every value,
the list of profiles and the player's themes. After that, the bridge sends only what changed, and
nothing at all while nothing changes. In the app,
a change wakes only the widgets bound to it
([ADR-0035](../../adrs/ADR-0035-keep-telemetry-in-a-store-outside-react-subscribed-per.md)).

### Actions are only input

A press sends the action, and the bridge answers whether the game took it, never what changed; that
comes back through the signals, like any data ([Pressing a widget](../widgets/pressing.md)). A device
that hears nothing back gives up after a while and shows the press as refused.

### Profiles and themes travel on the same connection

A device asks for the profiles it shows or edits, and gets each again on every change, from any
device. Every save, rename or delete names the revision it was made to, and the bridge refuses one made
to an older revision ([Saving profiles](../app/saving-profiles.md)).

### Losing the connection

A device that loses the bridge keeps everything it had: the MFD shows the last saved profile and the
last values, with a gap in every history, and its buttons can't be pressed. It reconnects by itself,
and picks up where it was.

## Open

- A gaming PC with more than 16 network addresses would never connect, as the app refuses what the
  bridge sends first (issue [#90](https://github.com/MFDIY/mfdiy/issues/90)).
- A device that can't read what the bridge sends first stays on "Connecting", with nothing saying why
  (issue [#163](https://github.com/MFDIY/mfdiy/issues/163)).
- An MFD that has lost the bridge doesn't show that its values are old (issue [#164](https://github.com/MFDIY/mfdiy/issues/164)).
