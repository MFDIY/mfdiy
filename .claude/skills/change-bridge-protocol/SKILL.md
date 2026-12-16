---
name: change-bridge-protocol
description: Change the messages between the bridge and the app: the schema, the version, the bridge's hub, the app's stores, and what an older app or bridge does with it. Use for a new message or field over the WebSocket. A signal or action in the catalogue: `add-signal`.
argument-hint: '[<message type>]'
---

# Change the bridge protocol

The bridge and every device talk over one WebSocket in JSON. Both ends check every message against
one Valibot schema, and a change one end wouldn't understand bumps the protocol's version, which the
app checks on connecting. What's agreed about the protocol is on
[The protocol](../../../docs/knowledge/bridge/protocol.md), and the guards on the connection on
[Security](../../../docs/knowledge/bridge/security.md); the `bridge`, `schema` and `app` rules load
with the files.

## 1. What changes, and for whom

Decide which of these it is, as each needs different care:

- **An optional field on a message**: safe both ways. An older app ignores a field it doesn't know
  (Valibot's objects drop unknown keys), so no new version (`git show 3e5f050` added `addresses` to
  `hello` this way).
- **A new message from the bridge**: an older app drops it.
- **A new request from the app**: an older bridge never answers it, and the app gives up after a
  while, as with a refused press.
- **Anything one end would misread** (a field made required, a meaning changed, a message removed):
  bump `PROTOCOL_VERSION`. The app then stops and asks the player to update MFDIY rather than guess.

The bridge serves the app it was built with, so the two differ only when a device keeps a page open
across an update. Never let a change reach the game's side: actions stay input only, and the game's
telemetry server stays on localhost (the `bridge` rule).

## 2. The schema

In `packages/schema/src/protocol.ts`:

- A message from the bridge joins `ServerMessageSchema`; one from the app joins
  `ClientMessageSchema`. Export its inferred type beside it, as the others do.
- Bump `PROTOCOL_VERSION` if section 1 says so.
- **Parsing is all or nothing**: a message that fails the schema is dropped whole. A limit on `hello`
  that real data can exceed means a device that never connects (issue #90 is one). Keep new fields
  optional where the data may be missing, and limits generous.

## 3. The bridge

`apps/bridge/src/hub.ts`, in `createHub`:

- What a device gets on connecting is sent in `connect()`; something for every device is sent to each
  of `clients` in turn, as frames are.
- A request from the app gets its own `case` in `handleMessage`: the `default` sends everything else to
  the profile library, which would refuse it.
- Logic that isn't about messages lives in its own module (`library.ts`, `themeLibrary.ts`), wired in
  `main.ts`.
- Keep the guards: the origin check at the upgrade (ADR-0042), the action rate limit, a save carrying
  its revision (ADR-0041).

## 4. The app

- `apps/app/src/telemetry/TelemetryStore.ts` reads every message, checks the version on `hello`, and
  passes each to the stores that listen. Telemetry stays in this store, outside React (ADR-0035, the
  `app` rule).
- `apps/app/src/documents/DocumentStore.ts` handles profiles and themes, and sends requests.
- The app never imports a game's adapter (ADR-0034): it learns the game only from `hello`.

## 5. Check it

```sh
npm run typecheck -w @mfdiy/schema -w @mfdiy/bridge -w @mfdiy/app
npm test -w @mfdiy/schema -w @mfdiy/bridge -w @mfdiy/app
```

Give the change a test at each end it touches, and see it fail with the change taken out:

- `apps/bridge/src/hub.test.ts`: the hub, with fake devices and a fake game, for a message or a guard.
- `apps/bridge/src/main.test.ts`: the bridge as it runs, for who may connect, the size of a message and
  the `hello`.
- `apps/app/src/documents/DocumentStore.test.ts`: the app's store, with a fake connection, for timing
  and what's lost with the connection.
- `apps/app/src/bridge.test.ts`: the app's stores against a running bridge, for whether both ends agree.
  A new request or message always gets one here.

The two that start a bridge do it with `startBridge` (`apps/bridge/src/testing/startBridge.ts`), on a
free port with a scratch data folder, so they never meet someone's `npm run dev`. To try the change in the
app: `npm run dev`, then http://localhost:4000, which proxies its WebSocket to the bridge on 8420.

## 6. Record it

When what's agreed changes (a new kind of message, how versions are handled), invoke
`write-knowledge-page` with `update bridge/protocol`; if a guard changes, with `update bridge/security`.

## Before committing

- [ ] Section 1's case named in the pull request, with what an older app or bridge does.
- [ ] The schema changed in `packages/schema` only, with `PROTOCOL_VERSION` bumped if one end would
      misread it.
- [ ] The hub has a `case` for a new request; the stores handle a new message.
- [ ] The origin check, rate limit and revisions untouched, or the change agreed.
- [ ] A test fails without the change at each end it touches, and one in the app's `bridge.test.ts` covers a
      new request or message.
- [ ] Typecheck and tests pass in the schema, the bridge and the app.
- [ ] The protocol page says what's agreed.
