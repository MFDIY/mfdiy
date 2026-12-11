---
code:
  - apps/bridge/src/origin.ts
  - apps/bridge/src/hub.ts
  - apps/bridge/src/library.ts
decisions:
  - ADR-0036
  - ADR-0042
  - ADR-0004
---

# Who can reach the bridge

The bridge can press buttons in the game and change or delete the player's files, and it serves the
local network with no password. This page is what keeps that safe enough. The `bridge` rule holds the
musts.

## How it works

### Devices on the network are trusted; websites aren't

Any device on the local network can open the app, show and edit profiles and press buttons: that's what
it's for, so there's no login and no encryption
([ADR-0036](../../adrs/ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)). What
the bridge guards against is **websites**: a browser lets any page the player visits open a WebSocket
to any address, the bridge's included.

### Only its own pages, at a local address

The bridge takes a WebSocket only from a page it served itself, at an address only a local network can
have ([ADR-0042](../../adrs/ADR-0042-accept-websockets-only-from-the-bridge-s-own-pages-at-a.md),
`isAllowedOrigin`).

- **Its own page**, so a website can't connect from the player's browser.
- **A local address** (an IP address, a name without a dot, or a local network's name ending), so a
  website can't point a name of its own at the bridge (DNS rebinding) and pass as its page.
- **Programs that aren't browsers** are let through: they could reach the bridge anyway, and the check
  is only against websites.

### Nothing sent is trusted

- **Every message** is checked against the protocol's schema before anything happens
  ([The protocol](protocol.md)), and an oversized one closes the connection.
- **Actions** must be in the adapter's list, and a connection may send only a few a second, so a stuck
  or hostile page can't flood the game.
- **The bridge names its files.** Ids are made by the bridge and looked up in what it holds, so nothing
  a device sends becomes part of a path.
- **The library is bounded**, in profiles and themes, so a device can't fill the disk.
- **Themes are data.** Every value is checked against its type, so a shared theme can't load anything
  from elsewhere ([ADR-0004](../../adrs/ADR-0004-build-every-look-on-an-mfd-from-theme-tokens-and-keep-themes.md)).

### The game stays on the PC

The game's telemetry server has no authentication. It stays bound to the PC itself, and the bridge,
beside it, is the only thing that talks to it ([Signals and sources](signals-and-sources.md#the-game)).

## Open

- Whether a hold should be refused for an action the game doesn't hold: today it's passed on as sent.
