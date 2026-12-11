---
code:
  - packages/schema/src/signals.ts
  - packages/schema/src/adapter.ts
  - packages/adapter-star-citizen/src/
  - apps/bridge/src/sources.ts
  - apps/bridge/src/simulator.ts
decisions:
  - ADR-0034
  - ADR-0040
---

# Signals and sources

What an MFD can show and do: **signals** (the game's data, as MFDIY names it) and **actions** (what the
MFD can ask the game to do), described for each game by an **adapter**, and fed by a **source**: the
game, or the simulator. Only the simulator exists today; what's known of Star Citizen's own telemetry
is in [the research](../../research/star-citizen-telemetry.md).

## How it works

### Widgets never see a game's own data

Each game is described as signals and actions MFDIY defines (`packages/schema/src/signals.ts`), so
widgets, profiles and the builder work the same for any game, and survive a patch that renames the
game's fields ([ADR-0034](../../adrs/ADR-0034-describe-every-game-as-game-agnostic-signals-and-actions.md)).

- **A signal** has a kind, a label, and a group the builder's signal picker sorts by. A number signal
  carries its range, unit and the alerts it starts with ([Connecting data](../builder/connecting-data.md)).
- **An action** says whether the game needs its key held, which the bridge then does for a press
  ([ADR-0040](../../adrs/ADR-0040-give-a-widget-one-action-and-let-the-bridge-hold-the-game-s.md)).
- **Signals the MFD provides** start with `mfd.`, which no game may use
  ([Pressing a widget](../widgets/pressing.md#page-buttons)).

### An adapter per game

An adapter is a game's description: its signals, its actions and the **starter profiles** a new library
begins with. It translates the game's data; connecting to the game is the bridge's job. Only the bridge
and the landing page use an adapter: the app learns the game from the bridge, so it never depends on
one ([The packages](../development/packages.md)).

Star Citizen's (`packages/adapter-star-citizen`) is a first draft from what the community has
documented. Its signals' alerts and steady-number limits are drafts too, until real frames show what
players need.

### Sources

The bridge's hub talks only to a source, so nothing else in the bridge cares which one runs.

- **The simulator** is the default until the game's connection exists. Its values are made up, and
  everything a player sees says so: the console and the home page ("Simulating Star Citizen"). Its
  actions answer, and toggles change the signal they name, so a profile's buttons can be tried.
- **The game** isn't built: asking for it (`--source game`) stops the bridge with a message saying so.
- **The launcher in the Windows download passes no source**, so the default can move to the game
  without a new launcher.

### The game

Star Citizen's telemetry is a local gRPC server with **no authentication**, bound to the PC itself:
anything that reaches it can read everything and press its actions. The bridge is the only thing that
talks to it, and decides what reaches the network ([Who can reach the bridge](security.md)). Its schema
is unofficial and changes between patches: generate it from the installed game, for each channel, and
never copy the community's files, which are GPL or unlicensed, into the MIT core.

## Open

- **Connecting to the game**: blocked while the game's telemetry is switched off; mapping its data to
  the signals waits for a real frame ([the research](../../research/star-citizen-telemetry.md)).
- **Signals the game has and the catalogue lacks** ([the research](../../research/star-citizen-telemetry.md)).
- **Lights on on/off signals as warning or critical** (a missile lock): only numbers have alerts today
  ([the roadmap](../../roadmap.md)).
