---
code:
  - apps/bridge/src/main.ts
  - apps/bridge/src/addresses.ts
decisions:
  - ADR-0036
---

# Running the bridge

The bridge is the program on the gaming PC that every device talks to. It holds the game's data, serves
the app to the local network, and keeps the player's profiles and themes. Developers start it with
`npm run dev` or `npm start`; players, from the [Windows download](windows-download.md). It starts in
`apps/bridge/src/main.ts`.

## How it works

### One address for the app and its data

The bridge serves the app and its WebSocket from one address, over plain HTTP
([ADR-0036](../../adrs/ADR-0036-serve-the-app-from-the-bridge-over-plain-http-on-the-local.md)). A page
from anywhere else, such as https://mfdiy.app, can't use it: a browser won't let an `https:` page open
a `ws:` connection, and the bridge takes connections only from its own pages
([Who can reach the bridge](security.md)). What travels over the WebSocket is [the protocol](protocol.md).

### An address worth typing

The bridge takes port 80 when it's free, so its address needs no port, and falls back to another when
it isn't, never refusing to start for want of one: a fixed second choice can fall in a range Windows
reserves for Hyper-V or WSL. On Windows, any program may use port 80 without being an administrator; it's
only taken when another program, such as a web server, has it.

### Its addresses, likeliest first

A gaming PC is often on several networks: the home network, and VPNs, WSL, Hyper-V or Docker. The
bridge offers every address another device could open the app at, **the likeliest first**: real
network adapters before virtual ones, and home networks' ranges before others. Addresses no other
device can use (the PC's own, self-assigned ones) are never offered. The first is the one in every QR
code; the Connect a device page (`ConnectDevice`) offers the others.

### The console is its window

Until the bridge has a window of its own, its console is it. A player learns there:

- whether the MFD shows **simulated** data or the game's;
- a **QR code** of its likeliest address, every address, and that `/connect` on the PC shows the same;
- on Windows, that a **firewall** prompt is coming and what to allow, and how to allow it after a Cancel;
- where profiles are saved, and on Windows, how to stop it.

### Its folder

Profiles and themes are kept in the operating system's folder for app data (`%APPDATA%\MFDIY` on
Windows), never beside the program, so a new version keeps them. `npm run dev` keeps its own, so
developing never touches a developer's real profiles. Why profiles are kept there, saved only when the player says, is [ADR-0041](../../adrs/ADR-0041-keep-profiles-in-one-library-on-the-bridge-saved-only-when.md).

## On trial

- The console's QR code, in a Windows console, and the address order on a PC with a VPN or WSL.

## Open

- **A name to type** in place of an address: agreed, not built (issue
  [#83](https://github.com/MFDIY/mfdiy/issues/83)).
- **A window of its own**, in place of the console.
