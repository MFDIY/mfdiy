---
paths:
  - 'packages/schema/src/protocol.ts'
  - 'apps/bridge/src/hub.ts'
  - 'apps/app/src/telemetry/**'
  - 'apps/app/src/documents/**'
---

# The protocol

What the bridge and the app say to each other over the WebSocket. The messages and their schemas are in
`packages/schema/src/protocol.ts`; changing one is the `change-bridge-protocol` skill.

- Check every message against its schema at both ends before acting on it (the `schema` rule). Drop or
  refuse what doesn't fit: never use half of a message.
- Bump `PROTOCOL_VERSION` for any change the other end wouldn't understand. The app checks it on
  connecting and stops, asking the player to update MFDIY on the home page, rather than guess at a bridge
  it doesn't understand.
- Send a device everything it needs once, on connecting: the game's signals and actions, every value, the
  list of profiles and the player's themes. Then send only what changed, and nothing while nothing
  changes. In the app, a change wakes only the widgets bound to it (ADR-0035).
- Keep actions to input. A press sends the action, and the bridge answers only whether the game took it,
  never what changed: that comes back through the signals, like any data. A device that hears nothing back
  gives up after a while and shows the press as refused.
- Send profiles and themes on the same connection: a device asks for the profiles it shows or edits, and
  gets each again on every change, from any device. Every save, rename or delete names the revision it was
  made to, and the bridge refuses one made to an older revision (ADR-0041, the `app` rule).
- Keep everything a device had when it loses the bridge: the last saved profile and the last values, with a
  gap in every history, so a bridge restart never blanks an MFD. Its buttons can't be pressed until the
  bridge is back, and it reconnects by itself and picks up where it was.
