---
paths:
  - 'apps/bridge/**'
  - 'packages/adapter-star-citizen/**'
  - '.github/workflows/windows-download.yml'
---

# The bridge and the game

The bridge is the program on the gaming PC that every device talks to. It serves the app to the local
network, holds the game's data, passes presses on to the game and keeps the player's profiles and themes.
It can press buttons in the game and change or delete the player's files, with no password. What's
particular to one part is in its doc comment, so read that before changing it; what the bridge and the app
say to each other is the `protocol` rule.

- A signal or action in the game's catalogue: the `add-signal` skill; a message between the bridge and the
  app: `change-bridge-protocol`.
- `npm start -- --port 1234 --data <folder> --source simulator|game` runs the bridge.

## Who can reach it

- Trust every device on the local network, and add no login and no encryption: opening the app, showing and
  editing profiles and pressing buttons from any of them is what the bridge is for (ADR-0036). Guard
  against websites instead: a browser lets any page the player visits open a WebSocket to any address, the
  bridge's included.
- Take a WebSocket only from a page the bridge served itself, at an IP address or a name only a local
  network can have (ADR-0042, `isAllowedOrigin`). Its own page, so a website can't connect from the
  player's browser; a local name, so a website can't point a name of its own at the bridge (DNS
  rebinding) and pass as its page. Programs that aren't browsers are let through: they could reach the
  bridge anyway, and the check is only against websites.
- Trust nothing a device sends:
  - check every message against the protocol's schema before anything happens, and cap its size;
  - trigger only actions the adapter lists, and limit how often each connection may, so a stuck or hostile
    page can't flood the game;
  - name every file after an id the bridge made, looked up in what it holds, so nothing a device sends
    becomes part of a path;
  - bound the library, in profiles and in themes, so a device can't fill the disk;
  - check every value of a theme against its type, so a shared theme can't load anything from elsewhere
    (ADR-0004).
- Send game data off the PC, to MFDIY's service (the co-pilot, a relay), only while the player has turned
  that feature on, and let them see what is sent; the service keeps nothing beyond what it needs to answer
  (ADR-0048). Never decide in the bridge or the app whether someone has paid: only MFDIY's service checks,
  as anyone can remove a check from MIT code (ADR-0046, ADR-0047).
- The game's telemetry server has **no authentication**: anything that reaches it can read everything and
  press its actions. Keep it bound to the PC itself, with the bridge beside it the only thing that talks to
  it. The bridge decides what reaches the network.

## Serving the app

- Serve the app and its WebSocket from one address, over plain HTTP (ADR-0036). Never have a page from
  anywhere else, such as https://mfdiy.app, connect to the bridge: a browser won't let an `https:` page open
  a `ws:` connection, and the bridge takes connections only from its own pages.
- Never refuse to start for want of a port (`DEFAULT_PORTS` in `apps/bridge/src/main.ts`).
- Keep profiles and themes in the operating system's folder for app data (`defaultDataDirectory`), never
  beside the program, so extracting a new version keeps them. `npm run dev` keeps its own folder
  (`--data .data`), so developing never touches a developer's real profiles.
- The console is the player's window onto the bridge. Keep it telling them whether the MFD shows simulated
  data or the game's; how to open the app on another device (a QR code of the likeliest address, every
  address, and that `/connect` on the PC shows the same); on Windows, that the firewall will ask and what to
  allow, and how to allow it after a Cancel; where profiles are saved; and on Windows, how to stop it. It's
  read by players (the `words-players-read` rule).

## The game and its sources

- Describe each game only as MFDIY's signals and actions (`packages/schema/src/signals.ts`), never by the
  game's own data, so widgets, profiles and the builder work alike for any game and survive a patch that
  renames the game's fields (ADR-0034). Signals the MFD provides start with `mfd.`, which no game may use
  (ADR-0017).
- Keep an adapter to its game's description: its signals, its actions and the starter profiles a new
  library begins with. It translates the game's data; connecting to the game is the bridge's job, in a
  source (`apps/bridge/src/sources.ts`).
- Say wherever the data is shown that the simulator's is made up (the console, the home page), so nobody
  takes it for the game's. Its actions answer, and its toggles change the signal they name, so a profile's
  buttons can be tried without the game (`createSimulator`).
- The game's gRPC schema is unofficial and reverse-engineered, and changes between patches. Generate it
  from the installed game, for each channel, and never copy the community's files, which are GPL or
  unlicensed, into the MIT core. Everything known about it is in `docs/research/star-citizen-telemetry.md`:
  the service `sc.game.telemetry.v1.GameTelemetryService`, with `TelemetryStream` (about 20 Hz),
  `TriggerGameAction` and `ListTriggerableActions`.

## The Windows download

- Ship the bridge to players on Windows as one zip with Node in it, so nothing needs installing first (no
  Node, npm or Git), and never the repository or its dependencies. It extracts to a folder always called
  `MFDIY`, so a new version extracted over the old keeps the firewall rule Windows made for its Node
  (`apps/bridge/scripts/package-windows.ts`).
- Ship Node's official build, at a pinned version checked against the release's published checksums, and
  the licences of Node and of everything bundled with it. Never commit Node.
- `npm run package:windows` builds `dist/MFDIY-windows-x64.zip` on any OS; behind a proxy, Node's `fetch`
  needs `NODE_USE_ENV_PROXY=1`. The Windows download workflow builds it only when run by hand, while there
  are no releases, and keeps the zip as the run's artifact.
- The launcher (`apps/bridge/windows/MFDIY.cmd`) never chooses a source, so the default can move to the game without a
  new launcher (`createSource`).
