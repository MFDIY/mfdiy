# ADR-0034: Describe every game as game-agnostic signals and actions, mapped by an adapter

Date: 2026-12-11
Knowledge: [Signals and sources](../knowledge/bridge/signals-and-sources.md), [The packages](../knowledge/development/packages.md)

## Status

Accepted

## Context

MFDIY shows live game data on MFDs that players build without code. The first game is Star Citizen,
whose telemetry is unofficial, reverse-engineered and changes between patches; other games are meant to
follow, crowd-sourced much later. If widgets, saved profiles and the builder read a game's own data
directly, a patch that renames a field breaks every profile bound to it, and a second game means
changing every widget.

The data itself is of a few kinds everywhere: numbers with a range and a unit, flags, choices between
named states, text. And what a player can ask of a game is a list of named actions. The builder offers a widget only the
signals it can show, and its pickers sort signals into groups, so whatever describes the data must say
its kind, range, unit and group. And the whole product (widgets, the builder, the simulator, the
landing page) has to be built and tried before the game's connection exists.

### Approach 1: Game-agnostic signals and actions, mapped by an adapter

MFDIY defines its own typed signals (number, on/off, choice, text) and actions, with stable ids. An
adapter per game describes that game as signals and actions, and translates its data to them;
everything downstream (widgets, bindings, profiles, the builder's pickers) knows only signals. A patch
changes one adapter, and a new game is a new adapter.

## Decision

Approach 1. It keeps profiles and widgets working across patches and across games, and confines
everything game-specific to one package per game.

- **Signals and actions** are defined in `@mfdiy/schema`, with ids in a namespace of their own. Signals
  the MFD itself provides start with `mfd.`, which no game may use
  ([ADR-0017](ADR-0017-provide-the-page-shown-as-signals-the-mfd-provides.md)).
- **An adapter** describes a game: its signals, actions and starter profiles. Connecting to the game is
  the bridge's job, not the adapter's.
- **The app never depends on an adapter.** It learns the game's signals and actions from the bridge.

**Exceptions:**

- A signal or action only one game has is fine: the catalogue is per game, and only the kinds and the
  model are shared.

## Consequences

**Benefits**

- A patch that renames the game's fields changes one adapter, not the player's profiles.
- Widgets and the builder are written once, for every game.
- The simulator can play any adapter's signals, so everything can be built before the game connects.

**Disadvantages**

- Every game value must be mapped, and something may be lost in translation (a game's own units or
  states). _Mitigation:_ the kinds carry ranges, units and named choices, and the mapping is checked
  against real frames ([the research](../research/star-citizen-telemetry.md)).
- Two games may name the same thing differently. _Mitigation:_ none yet; decided when a second game
  comes.
