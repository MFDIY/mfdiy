# ADR-0042: Accept WebSockets only from the bridge's own pages at a local address

Date: 2026-12-11
Knowledge: [Who can reach the bridge](../knowledge/bridge/security.md)

## Status

Accepted

## Context

The bridge serves the local network over plain HTTP with no login
([ADR-0036](ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)). Devices on that
network are the player's own, and are trusted to show profiles and press buttons. But a browser lets
any page it shows open a WebSocket to any address, and doesn't apply the same-origin policy to it, so
a website the player happens to visit on the PC or a tablet could connect to the bridge, press buttons
in the game, or delete every saved profile
([ADR-0041](ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md)). A website could
also point a name of its own at the bridge's private address (DNS rebinding), so that its page and
the bridge seem to share an origin.

### Approach 1: Accept every connection

Trust everything that reaches the port, as the game's own server does. Nothing to build, but every
website a player visits can reach the game and the library through their browser.

### Approach 2: Only the bridge's own pages, at a local address

Accept a WebSocket only when the browser says the page comes from the address it's connecting to, and
that address is one only a local network can have: an IP address, a name without a dot, or a local
network's name ending (`.local`, `.lan`, `.home.arpa`, `.internal`, `.localhost`). Browsers set the
`Origin` header themselves, so a website can't fake it.

## Decision

Approach 2. It shuts out websites, the one threat the player can't see, with no login and nothing to
set up, while every device on the network keeps working as before.

**Exceptions:**

- Programs that aren't browsers send no origin and are let through: they could reach the bridge anyway,
  and the check is only against websites.
- A login or pairing between the bridge and devices: not now. The network is the player's own; revisit
  if the bridge is ever reachable from outside it.

## Consequences

**Benefits**

- No website can press buttons in the game or change the library through the player's browser.
- Devices on the network connect as before, with nothing to set up.

**Disadvantages**

- Anything on the local network is still trusted. _Mitigation:_ the network is the player's own, and
  the bridge checks every message, allowlists actions and rate-limits them
  ([Who can reach the bridge](../knowledge/bridge/security.md)).
- A page served from anywhere else, such as a development server on another port, is refused.
  _Mitigation:_ in development, the app's server passes `/ws` on to the bridge, so the page and the
  socket share an origin.
