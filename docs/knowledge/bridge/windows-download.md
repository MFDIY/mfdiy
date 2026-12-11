---
code:
  - apps/bridge/scripts/package-windows.ts
  - apps/bridge/windows/
  - .github/workflows/windows-download.yml
decisions:
  - ADR-0036
---

# The Windows download

How players on Windows get the bridge: **one zip, with Node in it**, so nothing needs installing first
(no Node, npm or Git). `npm run package:windows` builds it on any OS; behind a proxy, Node's `fetch`
needs `NODE_USE_ENV_PROXY=1`. The launcher and the player's README are in `apps/bridge/windows/`.

## How it works

### What a player gets

A folder, **always called `MFDIY`**, holding a launcher (`MFDIY.cmd`), a README, Node, the bridge in one
file, and the built app: not the repository or its dependencies. Extracting a new version over it keeps
the firewall rule Windows made for its Node, as the path stays the same, and keeps the player's
profiles, which live outside it ([Running the bridge](running-the-bridge.md#its-folder)).

### Built so it can be trusted

- **Node is the official build**, at a pinned version, checked against the release's published
  checksums, and never committed.
- **The licences** of Node and of everything bundled travel with it.
- **A workflow builds it only when run by hand** (Actions → Windows download), while there are no
  releases, and keeps the zip as the run's artifact.

### Starting it

The player extracts the zip and double-clicks `MFDIY.cmd`. Its window is the bridge's console
([Running the bridge](running-the-bridge.md#the-console-is-its-window)), and stays open when the bridge
stops, so an error can be read. Opened from inside the zip, where Explorer extracts only that one file,
it says to extract the zip first. Which data the bridge uses is the bridge's choice, not the
launcher's ([Signals and sources](signals-and-sources.md#sources)).

### Windows' prompts

- **SmartScreen** warns about the download, which isn't signed (issue
  [#84](https://github.com/MFDIY/mfdiy/issues/84)); the README says how to get past it.
- **The firewall** asks whether Node may use the network. The console says beforehand to allow private
  networks, and afterwards how to allow it after a Cancel; the README adds that a network Windows treats
  as public must be made private.

## On trial

- **Not yet tried on Windows**, only from the extracted zip on Linux: SmartScreen and the firewall
  prompt, whether it gets port 80, the console's QR code, connecting a phone and a tablet, and profiles
  surviving a newer zip.

## Open

- **The unsigned download's warning**: issue [#84](https://github.com/MFDIY/mfdiy/issues/84).
- **Updating by hand**: issue [#85](https://github.com/MFDIY/mfdiy/issues/85).
